import { notFound } from "next/navigation"
import { AlertCircle, Clock } from "lucide-react"
import { AnnonceListing } from "@/components/marketing/annonce-listing"
import { Footer } from "@/components/marketing/footer"
import { Badge } from "@/components/ui/badge"
import { serializeFirestoreData } from "@/lib/utils"
import type { ListingData } from "@/types/listing"

export const revalidate = 300

async function getListing(id: string) {
  const { db } = await import("@/lib/firebase-admin")
  const doc = await db.collection("listings").doc(id).get()
  if (!doc.exists) return null
  return { id: doc.id, ...serializeFirestoreData(doc.data()!) }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const record = await getListing(id)
  if (!record) return { title: "Annonce introuvable | ONDA SERENA" }
  return {
    title: `${record.title} | ONDA SERENA`,
    description: `Découvrez ce logement sur la Côte Bleue — détails, équipements et avis.`,
  }
}

export default async function AnnonceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const record = await getListing(id)
  if (!record) notFound()

  return (
    <>
      <div className="min-h-screen bg-transparent">

        {record.status === "pending" && (
          <div className="mx-auto max-w-xl px-6 py-20 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#E9B676]/30 bg-[#F5E9D4]/40">
              <Clock className="h-7 w-7 text-[#E9B676] animate-pulse" />
            </div>
            <Badge className="bg-[#F5E9D4] text-[#b8a388] border-0 font-body mb-4">En cours de chargement</Badge>
            <p className="font-heading-alt text-xl text-[#1a1a1a] mb-2">Scraping en cours…</p>
            <p className="font-body text-sm text-[#1a1a1a]/50">
              Les données Airbnb sont en cours de récupération. Revenez dans quelques instants.
            </p>
          </div>
        )}

        {record.status === "error" && (
          <div className="mx-auto max-w-xl px-6 py-20 text-center">
            <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-400" />
            <p className="font-heading-alt text-xl text-red-700 mb-2">Échec du scraping</p>
            <p className="font-body text-sm text-red-500">{(record.errorMessage as string) ?? "Erreur inconnue"}</p>
          </div>
        )}

        {record.status === "ready" && record.data && (
          <AnnonceListing
            listing={JSON.parse(record.data as string) as ListingData}
            sourceUrl={record.url as string}
          />
        )}
      </div>
      <Footer />
    </>
  )
}
