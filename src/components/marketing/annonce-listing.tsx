"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { Star, Users, Home, ChevronLeft, ChevronRight, Award, CheckCircle, X, ArrowLeft, ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { ListingData, AmenityGroup, ListingHighlight } from "@/types/listing"
import { cn } from "@/lib/utils"

function getImages(listing: ListingData): string[] {
  if (listing.imageUrls?.length) return listing.imageUrls
  if (listing.photos?.length) {
    return listing.photos
      .map((p) => (p as Record<string, string>).imageUrl ?? p.url)
      .filter(Boolean) as string[]
  }
  if (listing.images?.length) {
    return listing.images
      .map((i) => (i as Record<string, string>).imageUrl ?? i.url)
      .filter(Boolean) as string[]
  }
  return []
}

function getRating(listing: ListingData): number | null {
  if (typeof listing.rating === "number") return listing.rating
  if (typeof listing.guestSatisfactionOverall === "number") return listing.guestSatisfactionOverall
  if (listing.rating && typeof listing.rating === "object") {
    return listing.rating.guestSatisfactionOverall ?? null
  }
  return null
}

function getReviewsCount(listing: ListingData): number {
  if (typeof listing.reviewsCount === "number") return listing.reviewsCount
  if (listing.rating && typeof listing.rating === "object") {
    return listing.rating.reviewsCount ?? 0
  }
  return 0
}

function getRatingDetails(listing: ListingData): Array<{ label: string; value: number }> {
  const r = typeof listing.rating === "object" ? listing.rating : null
  if (!r) return []
  const map: Array<[string, number | undefined]> = [
    ["Propreté", r.cleanliness],
    ["Précision", r.accuracy],
    ["Communication", r.communication],
    ["Arrivée", r.checkin],
    ["Emplacement", r.location],
    ["Rapport qualité/prix", r.value],
  ]
  return map.filter(([, v]) => v != null).map(([label, value]) => ({ label, value: value! }))
}

function toStr(v: unknown): string | null {
  if (typeof v === "string") return v || null
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>
    const s = o.title ?? o.name ?? o.label ?? o.value
    return typeof s === "string" ? s || null : null
  }
  return null
}

function getAmenityGroups(listing: ListingData): Array<{ title: string; items: string[] }> {
  if (!Array.isArray(listing.amenities) || listing.amenities.length === 0) return []

  if (typeof listing.amenities[0] === "string") {
    return [{ title: "Équipements", items: (listing.amenities as string[]).filter(Boolean) }]
  }

  return (listing.amenities as AmenityGroup[]).map((g) => ({
    title: g.title ?? g.category ?? "Équipements",
    items: [
      ...(g.values ?? []).map(toStr),
      ...(g.amenities ?? []).map(toStr),
      ...(g.items?.filter((i) => i.available !== false).map((i) => toStr(i)) ?? []),
    ].filter((s): s is string => s !== null),
  })).filter((g) => g.items.length > 0)
}

function getHighlights(listing: ListingData): string[] {
  if (!listing.highlights) {
    const h: string[] = []
    if (listing.isSuperhost || listing.host?.isSuperHost) h.push("Superhost")
    return h
  }
  if (Array.isArray(listing.highlights)) {
    if (typeof listing.highlights[0] === "string") return listing.highlights as string[]
    return (listing.highlights as ListingHighlight[])
      .map((h) => h.headline ?? h.title ?? h.message ?? "")
      .filter(Boolean)
  }
  return []
}

// ── Description renderer ───────────────────────────────────────────────────

function DescriptionBlock({ listing }: { listing: ListingData }) {
  const raw = typeof listing.htmlDescription === "object"
    ? listing.htmlDescription?.htmlText
    : listing.htmlDescription

  if (!raw) {
    return (
      <p className="text-[#1a1a1a]/70 font-body leading-relaxed whitespace-pre-line">
        {listing.description}
      </p>
    )
  }

  // Split on <br /> variants and render <b> as section headings
  const blocks = raw
    .split(/<br\s*\/?>/i)
    .map((s) => s.trim())
    .filter(Boolean)

  return (
    <div className="space-y-2 font-body text-[#1a1a1a]/70 leading-relaxed">
      {blocks.map((block, i) => {
        const boldMatch = block.match(/^<b>(.*?)<\/b>$/i)
        if (boldMatch) {
          return (
            <p key={i} className="font-semibold text-[#1a1a1a] mt-4 first:mt-0">
              {boldMatch[1]}
            </p>
          )
        }
        // Strip any remaining stray tags
        const text = block.replace(/<[^>]+>/g, "").trim()
        return text ? <p key={i}>{text}</p> : null
      })}
    </div>
  )
}

// ── Gallery ────────────────────────────────────────────────────────────────

function Gallery({ images }: { images: string[] }) {
  const [current, setCurrent] = useState(0)
  const [lightbox, setLightbox] = useState<number | null>(null)

  if (images.length === 0) return null

  const prev = () => setCurrent((c) => (c - 1 + images.length) % images.length)
  const next = () => setCurrent((c) => (c + 1) % images.length)

  return (
    <>
      {/* Grid */}
      <div className="relative mb-2 overflow-hidden rounded-[24px]">
        <div className="grid grid-cols-4 grid-rows-2 gap-2 h-[480px] max-md:h-[280px]">
          <div
            className="col-span-2 row-span-2 relative cursor-pointer"
            onClick={() => setLightbox(0)}
          >
            <Image
              src={images[0]}
              alt="Photo principale"
              fill
              className="object-cover rounded-l-[24px]"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          </div>
          {images.slice(1, 5).map((src, i) => (
            <div
              key={i}
              className={cn(
                "relative cursor-pointer overflow-hidden",
                i === 1 && "rounded-tr-[24px]",
                i === 3 && "rounded-br-[24px]"
              )}
              onClick={() => setLightbox(i + 1)}
            >
              <Image src={src} alt={`Photo ${i + 2}`} fill className="object-cover hover:scale-105 transition-transform duration-300" sizes="25vw" />
              {i === 3 && images.length > 5 && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <span className="text-white font-body font-semibold text-sm">+{images.length - 5} photos</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Mobile carousel */}
      <div className="md:hidden relative overflow-hidden rounded-[16px] mb-4">
        <div className="relative h-64">
          <Image src={images[current]} alt="Photo" fill className="object-cover" sizes="100vw" />
        </div>
        <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-1 shadow">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 rounded-full p-1 shadow">
          <ChevronRight className="h-5 w-5" />
        </button>
        <span className="absolute bottom-2 right-3 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full font-body">
          {current + 1} / {images.length}
        </span>
      </div>

      {/* Lightbox */}
      {lightbox !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
          onClick={() => setLightbox(null)}
        >
          <button className="absolute top-4 right-4 text-white" onClick={() => setLightbox(null)}>
            <X className="h-8 w-8" />
          </button>
          <button
            className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-white/20 rounded-full p-2"
            onClick={(e) => { e.stopPropagation(); setLightbox((l) => (l! - 1 + images.length) % images.length) }}
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div className="relative w-[90vw] h-[80vh]" onClick={(e) => e.stopPropagation()}>
            <Image src={images[lightbox]} alt="Photo" fill className="object-contain" sizes="90vw" />
          </div>
          <button
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-white/20 rounded-full p-2"
            onClick={(e) => { e.stopPropagation(); setLightbox((l) => (l! + 1) % images.length) }}
          >
            <ChevronRight className="h-6 w-6" />
          </button>
          <span className="absolute bottom-4 text-white/70 font-body text-sm">
            {lightbox + 1} / {images.length}
          </span>
        </div>
      )}
    </>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────

export function AnnonceListing({ listing, sourceUrl }: { listing: ListingData; sourceUrl?: string }) {
  const images = getImages(listing)
  const rating = getRating(listing)
  const reviewsCount = getReviewsCount(listing)
  const ratingDetails = getRatingDetails(listing)
  const amenityGroups = getAmenityGroups(listing)
  const highlights = getHighlights(listing)
  const title = listing.sharingConfigTitle ?? listing.name ?? listing.title ?? "Logement"
  const location = listing.location?.city ?? listing.city ?? ""
  const airbnbUrl = sourceUrl ?? listing.url

  return (
    <div className="mx-auto max-w-5xl px-4 md:px-8 pt-12 pb-10">

      {/* Breadcrumb + CTA Airbnb */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <Link
          href="/annonces"
          className="flex items-center gap-1.5 text-sm font-body text-[#1a1a1a]/50 hover:text-[#1a1a1a] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux annonces
        </Link>

        {airbnbUrl && (
          <a href={airbnbUrl} target="_blank" rel="noopener noreferrer">
            <Button className="bg-[#E9B676] hover:bg-[#d4a565] text-white font-body gap-2 shadow-sm">
              <ExternalLink className="h-4 w-4" />
              Voir sur Airbnb
            </Button>
          </a>
        )}
      </div>

      {/* Title */}
      <div className="mb-5">
        <h1 className="text-3xl md:text-4xl font-light font-heading-alt text-[#1a1a1a] mb-1">{title}</h1>
        {location && (
          <p className="text-[#1a1a1a]/60 font-body text-sm">{location}</p>
        )}
        <div className="flex flex-wrap items-center gap-3 mt-3">
          {rating !== null && (
            <div className="flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-[#E9B676] text-[#E9B676]" />
              <span className="font-body font-semibold text-[#1a1a1a]">{rating.toFixed(1)}</span>
              {reviewsCount > 0 && (
                <span className="text-[#1a1a1a]/50 font-body text-sm">({reviewsCount} avis)</span>
              )}
            </div>
          )}
          {listing.propertyType && (
            <Badge className="bg-[#F5E9D4] text-[#1a1a1a] border-0 font-body gap-1">
              <Home className="h-3 w-3" />
              {listing.propertyType}
            </Badge>
          )}
          {listing.personCapacity != null && (
            <Badge className="bg-[#A6CFE3]/20 text-[#1a1a1a] border-0 font-body gap-1">
              <Users className="h-3 w-3" />
              {listing.personCapacity} voyageurs
            </Badge>
          )}
        </div>
      </div>

      {/* Gallery */}
      <Gallery images={images} />

      <div className="mt-8 grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">

          {/* Highlights */}
          {highlights.length > 0 && (
            <section>
              <h2 className="text-xl font-light font-heading-alt text-[#1a1a1a] mb-4">Points forts</h2>
              <div className="flex flex-wrap gap-2">
                {highlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-2 rounded-full border border-[#E9B676]/40 bg-[#F5E9D4]/60 px-4 py-2">
                    <Award className="h-4 w-4 text-[#E9B676] shrink-0" />
                    <span className="font-body text-sm text-[#1a1a1a]">{h}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Description */}
          {(listing.htmlDescription || listing.description) && (
            <section>
              <h2 className="text-xl font-light font-heading-alt text-[#1a1a1a] mb-3">Description</h2>
              <DescriptionBlock listing={listing} />
            </section>
          )}

          {/* Amenities */}
          {amenityGroups.length > 0 && (
            <section>
              <h2 className="text-xl font-light font-heading-alt text-[#1a1a1a] mb-4">Équipements</h2>
              <div className="grid sm:grid-cols-2 gap-6">
                {amenityGroups.map((group, gi) => (
                  <Card key={gi} className="border-[#A8A8A8]/20 bg-white/60 backdrop-blur-sm shadow-sm">
                    <CardContent className="p-5">
                      {group.title !== "Équipements" && (
                        <p className="font-heading-alt text-sm font-medium text-[#1a1a1a] mb-3 uppercase tracking-wide">
                          {group.title}
                        </p>
                      )}
                      <ul className="space-y-2">
                        {group.items.slice(0, 10).map((item, ii) => (
                          <li key={ii} className="flex items-center gap-2 text-sm text-[#1a1a1a]/80 font-body">
                            <CheckCircle className="h-3.5 w-3.5 text-[#A6CFE3] shrink-0" />
                            {item}
                          </li>
                        ))}
                        {group.items.length > 10 && (
                          <li className="text-xs text-[#1a1a1a]/40 font-body pl-5">
                            +{group.items.length - 10} autres
                          </li>
                        )}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Sidebar: Ratings + CTA */}
        <aside className="space-y-4">
          <Card className="border-[#A8A8A8]/20 bg-white/60 backdrop-blur-sm shadow-sm sticky top-28">
            <CardContent className="p-6 space-y-4">

              {/* Rating summary */}
              {(rating !== null || ratingDetails.length > 0) && (
                <div>
                  <div className="text-center mb-4">
                    {rating !== null && (
                      <div className="flex items-center justify-center gap-2 mb-1">
                        <Star className="h-5 w-5 fill-[#E9B676] text-[#E9B676]" />
                        <span className="text-3xl font-light font-heading-alt text-[#1a1a1a]">{rating.toFixed(2)}</span>
                      </div>
                    )}
                    {reviewsCount > 0 && (
                      <p className="text-xs text-[#1a1a1a]/50 font-body">{reviewsCount} avis</p>
                    )}
                  </div>
                  {ratingDetails.length > 0 && (
                    <div className="space-y-3">
                      <Separator className="bg-[#A8A8A8]/20" />
                      {ratingDetails.map(({ label, value }) => (
                        <div key={label} className="flex items-center justify-between text-sm font-body">
                          <span className="text-[#1a1a1a]/70">{label}</span>
                          <div className="flex items-center gap-1.5">
                            <div className="w-20 h-1.5 rounded-full bg-[#A8A8A8]/20 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#E9B676]"
                                style={{ width: `${(value / 5) * 100}%` }}
                              />
                            </div>
                            <span className="text-[#1a1a1a] font-medium w-6 text-right">{value.toFixed(1)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* CTA Airbnb */}
              {airbnbUrl && (
                <>
                  <Separator className="bg-[#A8A8A8]/20" />
                  <a href={airbnbUrl} target="_blank" rel="noopener noreferrer" className="block">
                    <Button className="w-full bg-[#E9B676] hover:bg-[#d4a565] text-white font-body gap-2">
                      <ExternalLink className="h-4 w-4" />
                      Voir sur Airbnb
                    </Button>
                  </a>
                </>
              )}

            </CardContent>
          </Card>
        </aside>
      </div>

      {/* Liquid glass FAB — fixed bottom CTA */}
      {airbnbUrl && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
          <a
            href={airbnbUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto flex items-center gap-2.5 rounded-full px-6 py-3 text-sm font-body font-semibold text-[#1a1a1a] shadow-xl transition-all duration-300 hover:scale-105 hover:shadow-2xl"
            style={{
              background: "rgba(255, 255, 255, 0.25)",
              backdropFilter: "blur(20px) saturate(180%)",
              WebkitBackdropFilter: "blur(20px) saturate(180%)",
              border: "1px solid rgba(255, 255, 255, 0.45)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.6)",
            }}
          >
            <ExternalLink className="h-4 w-4 text-[#b8a388]" />
            Voir sur Airbnb
          </a>
        </div>
      )}
    </div>
  )
}
