import { NextResponse } from "next/server"
import { getCurrentSession } from "@/lib/session"
import { scrapeListingFromUrl } from "@/lib/apify-listing"
import { serializeFirestoreData } from "@/lib/utils"
import type { ListingData } from "@/types/listing"

// ── Helpers ────────────────────────────────────────────────────────────────

function extractSummary(data: ListingData) {
  const images: string[] = data.imageUrls?.length
    ? data.imageUrls
    : data.photos?.length
    ? data.photos.map((p) => (p as Record<string, string>).imageUrl ?? p.url).filter(Boolean)
    : data.images?.length
    ? data.images.map((i) => (i as Record<string, string>).imageUrl ?? i.url).filter(Boolean)
    : []

  const rating =
    typeof data.rating === "number"
      ? data.rating
      : typeof data.guestSatisfactionOverall === "number"
      ? data.guestSatisfactionOverall
      : typeof data.rating === "object" && data.rating
      ? (data.rating.guestSatisfactionOverall ?? null)
      : null

  const reviewsCount =
    typeof data.reviewsCount === "number"
      ? data.reviewsCount
      : typeof data.rating === "object" && data.rating
      ? (data.rating.reviewsCount ?? 0)
      : 0

  return {
    title: data.sharingConfigTitle ?? data.name ?? data.title ?? "Logement",
    coverImage: images[0] ?? "",
    rating,
    reviewsCount,
    propertyType: data.propertyType ?? "",
    personCapacity: data.personCapacity ?? null,
    city: data.location?.city ?? data.city ?? "",
  }
}

function isValidAirbnbUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return (
      (parsed.hostname === "www.airbnb.fr" ||
        parsed.hostname === "www.airbnb.com" ||
        parsed.hostname === "airbnb.fr" ||
        parsed.hostname === "airbnb.com") &&
      parsed.pathname.includes("/rooms/")
    )
  } catch {
    return false
  }
}

// ── GET /api/annonces ──────────────────────────────────────────────────────

export async function GET() {
  try {
    const { db } = await import("@/lib/firebase-admin")
    const snapshot = await db
      .collection("listings")
      .orderBy("createdAt", "desc")
      .get()

    const listings = snapshot.docs
      .map((doc) => ({ id: doc.id, ...serializeFirestoreData(doc.data()), data: undefined }))
      .filter((l) => l.status === "ready")

    return NextResponse.json(listings)
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur inconnue"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// ── POST /api/annonces (admin only) ───────────────────────────────────────

export async function POST(request: Request) {
  const session = await getCurrentSession()
  if (session?.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  let body: { url?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Corps de requête invalide" }, { status: 400 })
  }

  const url = body.url?.trim()
  if (!url || !isValidAirbnbUrl(url)) {
    return NextResponse.json(
      { error: "URL Airbnb invalide. Format attendu : https://www.airbnb.fr/rooms/…" },
      { status: 400 }
    )
  }

  const { db } = await import("@/lib/firebase-admin")

  // Check for duplicates
  const existing = await db.collection("listings").where("url", "==", url).limit(1).get()
  if (!existing.empty) {
    return NextResponse.json({ error: "Cette annonce existe déjà." }, { status: 409 })
  }

  // Create a pending document immediately so the admin gets instant feedback
  const docRef = await db.collection("listings").add({
    url,
    title: "Chargement…",
    coverImage: "",
    rating: null,
    reviewsCount: 0,
    propertyType: "",
    personCapacity: null,
    city: "",
    data: "",
    status: "pending",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  })

  // Scrape asynchronously — we respond right away then update Firestore
  ;(async () => {
    try {
      const listingData = await scrapeListingFromUrl(url)
      const summary = extractSummary(listingData)
      await docRef.update({
        ...summary,
        data: JSON.stringify(listingData),
        status: "ready",
        updatedAt: new Date().toISOString(),
      })
    } catch (err) {
      await docRef.update({
        status: "error",
        errorMessage: err instanceof Error ? err.message : "Erreur inconnue",
        updatedAt: new Date().toISOString(),
      })
    }
  })()

  return NextResponse.json({ id: docRef.id, status: "pending" }, { status: 202 })
}
