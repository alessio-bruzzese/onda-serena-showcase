import Link from "next/link"
import Image from "next/image"
import { Star, Users, Home, AlertCircle, MapPin } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Footer } from "@/components/marketing/footer"
import { serializeFirestoreData } from "@/lib/utils"
import type { ListingRecord } from "@/types/firestore"

export const metadata = {
  title: "Nos Logements | ONDA SERENA",
  description: "Découvrez nos logements sur la Côte Bleue — notes, équipements et détails complets.",
}

// Revalidate every 5 minutes so new listings appear without a full redeploy
export const revalidate = 300

async function getListings(): Promise<ListingRecord[]> {
  const { db } = await import("@/lib/firebase-admin")
  const snapshot = await db
    .collection("listings")
    .orderBy("createdAt", "desc")
    .get()
  return snapshot.docs
    .map((doc) => ({ id: doc.id, ...serializeFirestoreData(doc.data()) }) as ListingRecord)
    .filter((l) => l.status === "ready")
}

export default async function AnnoncesPage() {
  let listings: ListingRecord[] = []
  let errorMessage: string | null = null

  try {
    listings = await getListings()
  } catch (err) {
    errorMessage = err instanceof Error ? err.message : "Erreur de chargement"
  }

  return (
    <>
      <div className="min-h-screen bg-transparent">
        <div className="mx-auto max-w-6xl px-6 py-16 md:px-12">

          {/* Header */}
          <div className="mb-12 text-center">
            <Badge className="bg-white/80 text-[#1a1a1a] border border-[#A8A8A8]/20 font-body tracking-wider uppercase text-xs px-4 py-1 mb-4">
              Exemples de logements gérés
            </Badge>
            <h1 className="text-4xl font-light md:text-5xl text-[#1a1a1a] mb-4 font-heading-alt">
              Nos Annonces
            </h1>
            <p className="text-lg text-[#1a1a1a]/60 font-body max-w-xl mx-auto">
              Découvrez un aperçu des logements que nous gérons sur la Côte Bleue. Notre portfolio s&apos;enrichit régulièrement.
            </p>
          </div>

          {/* Error state */}
          {errorMessage && (
            <div className="mx-auto max-w-xl rounded-[24px] border border-red-200 bg-red-50/60 p-8 text-center backdrop-blur-sm">
              <AlertCircle className="mx-auto mb-3 h-10 w-10 text-red-400" />
              <p className="font-heading-alt text-lg text-red-700 mb-2">Impossible de charger les annonces</p>
              <p className="font-body text-sm text-red-500">{errorMessage}</p>
            </div>
          )}

          {/* Empty state */}
          {!errorMessage && listings.length === 0 && (
            <div className="mx-auto max-w-md text-center py-20">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#A8A8A8]/20 bg-white/60">
                <Home className="h-7 w-7 text-[#A8A8A8]" />
              </div>
              <p className="font-heading-alt text-lg text-[#1a1a1a]/60 mb-2">Aucun logement pour le moment</p>
              <p className="font-body text-sm text-[#1a1a1a]/40">Les annonces seront affichées ici une fois ajoutées.</p>
            </div>
          )}

          {/* Listings grid */}
          {listings.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  )
}

function ListingCard({ listing }: { listing: ListingRecord }) {
  return (
    <Link href={`/annonces/${listing.id}`} className="group block">
      <Card className="overflow-hidden border-[#A8A8A8]/20 bg-white/60 backdrop-blur-sm shadow-sm hover:shadow-lg transition-all duration-300 hover:border-[#E9B676]/40 hover:-translate-y-0.5">
        {/* Cover image */}
        <div className="relative h-52 w-full overflow-hidden bg-[#F5E9D4]/40">
          {listing.coverImage ? (
            <Image
              src={listing.coverImage}
              alt={listing.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <Home className="h-12 w-12 text-[#A8A8A8]/40" />
            </div>
          )}
          {listing.rating !== null && (
            <div className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-sm px-2.5 py-1 shadow-sm">
              <Star className="h-3.5 w-3.5 fill-[#E9B676] text-[#E9B676]" />
              <span className="font-body text-xs font-semibold text-[#1a1a1a]">{listing.rating.toFixed(1)}</span>
              {listing.reviewsCount > 0 && (
                <span className="font-body text-xs text-[#1a1a1a]/50">({listing.reviewsCount})</span>
              )}
            </div>
          )}
        </div>

        <CardContent className="p-5">
          <h2 className="font-heading-alt text-base font-light text-[#1a1a1a] mb-1 line-clamp-2 group-hover:text-[#b8a388] transition-colors">
            {listing.title}
          </h2>

          {listing.city && (
            <div className="flex items-center gap-1 mb-3">
              <MapPin className="h-3 w-3 text-[#A8A8A8] shrink-0" />
              <span className="font-body text-xs text-[#1a1a1a]/50">{listing.city}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5">
            {listing.propertyType && (
              <Badge className="bg-[#F5E9D4] text-[#1a1a1a] border-0 font-body text-xs gap-1 px-2 py-0.5">
                <Home className="h-2.5 w-2.5" />
                {listing.propertyType}
              </Badge>
            )}
            {listing.personCapacity != null && (
              <Badge className="bg-[#A6CFE3]/20 text-[#1a1a1a] border-0 font-body text-xs gap-1 px-2 py-0.5">
                <Users className="h-2.5 w-2.5" />
                {listing.personCapacity} voyageurs
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
