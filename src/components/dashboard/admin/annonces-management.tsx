"use client"

import { useState, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import {
  Plus, Trash2, ExternalLink, Star, Users, Home,
  MapPin, Clock, AlertCircle, CheckCircle, Loader2, Pencil, Check, X
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import type { ListingRecord } from "@/types/firestore"

// ── Status badge ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  if (status === "ready")
    return (
      <Badge className="bg-green-50 text-green-700 border-green-200 font-body gap-1">
        <CheckCircle className="h-3 w-3" /> Actif
      </Badge>
    )
  if (status === "pending")
    return (
      <Badge className="bg-[#F5E9D4] text-[#b8a388] border-0 font-body gap-1">
        <Clock className="h-3 w-3 animate-pulse" /> En attente
      </Badge>
    )
  return (
    <Badge className="bg-red-50 text-red-600 border-red-200 font-body gap-1">
      <AlertCircle className="h-3 w-3" /> Erreur
    </Badge>
  )
}

// ── Add form ───────────────────────────────────────────────────────────────

function AddListingForm({ onAdded }: { onAdded: (listing: ListingRecord) => void }) {
  const [url, setUrl] = useState("")
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    startTransition(async () => {
      try {
        const res = await fetch("/api/annonces", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: url.trim() }),
        })

        const data = await res.json()
        if (!res.ok) {
          setError(data.error ?? "Erreur inconnue")
          return
        }

        // Optimistic entry shown immediately while Apify scrapes in background
        onAdded({
          id: data.id,
          url: url.trim(),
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

        setUrl("")
        toast.success("Annonce ajoutée — scraping en cours (1-2 min)")
      } catch {
        setError("Impossible de contacter le serveur")
      }
    })
  }

  return (
    <Card className="border-[#A8A8A8]/20 bg-white/60 backdrop-blur-sm shadow-sm mb-8">
      <CardContent className="p-6">
        <p className="font-heading-alt text-lg text-[#1a1a1a] mb-1">Ajouter une annonce</p>
        <p className="font-body text-sm text-[#1a1a1a]/50 mb-4">
          Colle le lien Airbnb — les données seront automatiquement récupérées via Apify.
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <Input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://www.airbnb.fr/rooms/…"
            required
            disabled={isPending}
            className="flex-1 font-body border-[#A8A8A8]/30 focus-visible:ring-[#E9B676]/50"
          />
          <Button
            type="submit"
            disabled={isPending || !url.trim()}
            className="bg-[#E9B676] hover:bg-[#d4a565] text-white font-body gap-2 shrink-0"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            {isPending ? "Ajout en cours…" : "Ajouter"}
          </Button>
        </form>

        {error && (
          <p className="mt-3 flex items-center gap-1.5 text-sm font-body text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            {error}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

// ── Listing row ────────────────────────────────────────────────────────────

function ListingRow({
  listing,
  onDelete,
  onRename,
}: {
  listing: ListingRecord
  onDelete: (id: string) => void
  onRename: (id: string, title: string) => void
}) {
  const [isDeleting, startDelete] = useTransition()
  const [isRenaming, startRename] = useTransition()
  const [editMode, setEditMode] = useState(false)
  const [editTitle, setEditTitle] = useState(listing.title)

  function handleDelete() {
    if (!confirm(`Supprimer « ${listing.title} » ?`)) return
    startDelete(async () => {
      const res = await fetch(`/api/annonces/${listing.id}`, { method: "DELETE" })
      if (res.ok) {
        onDelete(listing.id)
        toast.success("Annonce supprimée")
      } else {
        toast.error("Impossible de supprimer l'annonce")
      }
    })
  }

  function handleRename() {
    if (!editTitle.trim() || editTitle === listing.title) { setEditMode(false); return }
    startRename(async () => {
      const res = await fetch(`/api/annonces/${listing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle.trim() }),
      })
      if (res.ok) {
        onRename(listing.id, editTitle.trim())
        setEditMode(false)
        toast.success("Titre mis à jour")
      } else {
        toast.error("Impossible de modifier le titre")
      }
    })
  }

  return (
    <div className="flex items-center gap-4 py-4">
      {/* Thumbnail */}
      <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-[10px] bg-[#F5E9D4]/40">
        {listing.coverImage ? (
          <Image src={listing.coverImage} alt={listing.title} fill className="object-cover" sizes="96px" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Home className="h-6 w-6 text-[#A8A8A8]/40" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          {editMode ? (
            <div className="flex items-center gap-1.5">
              <input
                autoFocus
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleRename(); if (e.key === "Escape") setEditMode(false) }}
                className="font-body text-sm border border-[#E9B676]/60 rounded px-2 py-0.5 outline-none focus:ring-1 focus:ring-[#E9B676]/40 w-52"
              />
              <button onClick={handleRename} disabled={isRenaming} className="text-green-600 hover:text-green-700">
                {isRenaming ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              </button>
              <button onClick={() => { setEditMode(false); setEditTitle(listing.title) }} className="text-[#A8A8A8] hover:text-[#1a1a1a]">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 group/title">
              <span className="font-body text-sm font-medium text-[#1a1a1a] truncate max-w-[200px]">
                {listing.title}
              </span>
              <button
                onClick={() => { setEditTitle(listing.title); setEditMode(true) }}
                className="opacity-0 group-hover/title:opacity-100 transition-opacity text-[#A8A8A8] hover:text-[#1a1a1a]"
              >
                <Pencil className="h-3 w-3" />
              </button>
            </div>
          )}
          <StatusBadge status={listing.status} />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {listing.city && (
            <span className="flex items-center gap-0.5 text-xs font-body text-[#1a1a1a]/40">
              <MapPin className="h-3 w-3" /> {listing.city}
            </span>
          )}
          {listing.rating !== null && (
            <span className="flex items-center gap-0.5 text-xs font-body text-[#1a1a1a]/40">
              <Star className="h-3 w-3 fill-[#E9B676] text-[#E9B676]" />
              {listing.rating.toFixed(1)} ({listing.reviewsCount})
            </span>
          )}
          {listing.personCapacity != null && (
            <span className="flex items-center gap-0.5 text-xs font-body text-[#1a1a1a]/40">
              <Users className="h-3 w-3" /> {listing.personCapacity}
            </span>
          )}
          {listing.status === "error" && listing.errorMessage && (
            <span className="text-xs font-body text-red-400 truncate max-w-[180px]">
              {listing.errorMessage}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {listing.status === "ready" && (
          <Link href={`/annonces/${listing.id}`} target="_blank">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-[#1a1a1a]/40 hover:text-[#1a1a1a] hover:bg-[#F5E9D4]/50"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          disabled={isDeleting}
          onClick={handleDelete}
          className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50"
        >
          {isDeleting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Trash2 className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────

export function AdminAnnoncesManager({ listings: initial }: { listings: ListingRecord[] }) {
  const [listings, setListings] = useState<ListingRecord[]>(initial)

  function addListing(listing: ListingRecord) {
    setListings((prev) => [listing, ...prev])
  }

  function removeListing(id: string) {
    setListings((prev) => prev.filter((l) => l.id !== id))
  }

  function renameListing(id: string, title: string) {
    setListings((prev) => prev.map((l) => l.id === id ? { ...l, title } : l))
  }

  const ready = listings.filter((l) => l.status === "ready").length
  const pending = listings.filter((l) => l.status === "pending").length
  const errors = listings.filter((l) => l.status === "error").length

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 md:px-12">
      {/* Page header */}
      <div className="mb-8 flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-light font-heading-alt text-[#1a1a1a] mb-1">
            Gestion des annonces
          </h1>
          <div className="flex items-center gap-3 text-sm font-body text-[#1a1a1a]/50">
            <span>{ready} active{ready !== 1 ? "s" : ""}</span>
            {pending > 0 && <span className="text-[#b8a388]">{pending} en attente</span>}
            {errors > 0 && <span className="text-red-400">{errors} en erreur</span>}
          </div>
        </div>
        <Link href="/annonces" target="_blank">
          <Button variant="outline" size="sm" className="border-[#A8A8A8]/30 font-body gap-1.5 text-[#1a1a1a]">
            <ExternalLink className="h-3.5 w-3.5" />
            Voir la page publique
          </Button>
        </Link>
      </div>

      {/* Add form */}
      <AddListingForm onAdded={addListing} />

      {/* Listings table */}
      <Card className="border-[#A8A8A8]/20 bg-white/60 backdrop-blur-sm shadow-sm">
        <CardContent className="p-6">
          <p className="font-heading-alt text-base text-[#1a1a1a] mb-4">
            {listings.length === 0 ? "Aucune annonce" : `${listings.length} annonce${listings.length !== 1 ? "s" : ""}`}
          </p>

          {listings.length === 0 ? (
            <div className="py-12 text-center">
              <Home className="mx-auto mb-3 h-10 w-10 text-[#A8A8A8]/30" />
              <p className="font-body text-sm text-[#1a1a1a]/40">
                Aucune annonce — utilise le formulaire ci-dessus pour en ajouter une.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#A8A8A8]/10">
              {listings.map((listing, i) => (
                <div key={listing.id}>
                  <ListingRow listing={listing} onDelete={removeListing} onRename={renameListing} />
                  {i < listings.length - 1 && <Separator className="bg-[#A8A8A8]/10" />}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
