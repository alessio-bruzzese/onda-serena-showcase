import { redirect } from "next/navigation"
import { getCurrentSession } from "@/lib/session"
import { serializeFirestoreData } from "@/lib/utils"
import { AdminAnnoncesManager } from "@/components/dashboard/admin/annonces-management"
import type { ListingRecord } from "@/types/firestore"

export const metadata = { title: "Gestion des annonces | Admin ONDA SERENA" }

async function getListings(): Promise<ListingRecord[]> {
  const { db } = await import("@/lib/firebase-admin")
  const snapshot = await db
    .collection("listings")
    .orderBy("createdAt", "desc")
    .get()
  return snapshot.docs.map(
    (doc) => ({ id: doc.id, ...serializeFirestoreData(doc.data()) }) as ListingRecord
  )
}

export default async function AdminAnnoncesPage() {
  const session = await getCurrentSession()
  if (session?.user.role !== "ADMIN") redirect("/")

  const listings = await getListings()

  return <AdminAnnoncesManager listings={listings} />
}
