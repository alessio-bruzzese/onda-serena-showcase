import { NextResponse } from "next/server"
import { getCurrentSession } from "@/lib/session"
import { serializeFirestoreData } from "@/lib/utils"

// ── GET /api/annonces/[id] ─────────────────────────────────────────────────

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const { db } = await import("@/lib/firebase-admin")
    const doc = await db.collection("listings").doc(id).get()
    if (!doc.exists) {
      return NextResponse.json({ error: "Annonce introuvable" }, { status: 404 })
    }
    return NextResponse.json({ id: doc.id, ...serializeFirestoreData(doc.data()!) })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur inconnue"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// ── PATCH /api/annonces/[id] (admin only) — update editable fields ─────────

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession()
  if (session?.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { id } = await params
  let body: { title?: string }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Corps invalide" }, { status: 400 })
  }

  const title = body.title?.trim()
  if (!title) {
    return NextResponse.json({ error: "Le titre ne peut pas être vide" }, { status: 400 })
  }

  try {
    const { db } = await import("@/lib/firebase-admin")
    await db.collection("listings").doc(id).update({ title, updatedAt: new Date().toISOString() })
    return NextResponse.json({ success: true, title })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur inconnue"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

// ── DELETE /api/annonces/[id] (admin only) ─────────────────────────────────

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession()
  if (session?.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { id } = await params
  try {
    const { db } = await import("@/lib/firebase-admin")
    await db.collection("listings").doc(id).delete()
    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur inconnue"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
