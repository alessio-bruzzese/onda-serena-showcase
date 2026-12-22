"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { getCurrentSession } from "@/lib/session"
import {
  propertyOwnerSchema,
  propertyOwnerUpdateSchema,
  propertyStaySchema,
  propertyStayUpdateSchema
} from "@/lib/validators/facturation"

async function assertAdmin() {
  const session = await getCurrentSession()
  if (!session?.user?.id) {
    redirect("/sign-in")
  }
  if (session.user.role !== "ADMIN") {
    redirect("/")
  }
  return session
}

// Owners actions
export async function createOwner(formData: FormData | Record<string, unknown>) {
  await assertAdmin()

  const data = formData instanceof FormData
    ? {
      name: formData.get("name"),
      address: formData.get("address"),
      email: formData.get("email"),
    }
    : formData

  const parsed = propertyOwnerSchema.safeParse(data)

  if (!parsed.success) {
    return { error: "Données invalides." }
  }

  const { db } = await import("@/lib/firebase-admin");

  await db.collection("owners").add({
    ...parsed.data,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  revalidatePath("/admin")
  return { success: "Propriétaire créé." }
}

export async function updateOwner(formData: FormData | Record<string, unknown>) {
  await assertAdmin()

  const data = formData instanceof FormData
    ? {
      ownerId: formData.get("ownerId"),
      name: formData.get("name"),
      address: formData.get("address"),
      email: formData.get("email"),
    }
    : formData

  const parsed = propertyOwnerUpdateSchema.safeParse(data)

  if (!parsed.success) {
    return { error: "Données invalides." }
  }

  const { ownerId, ...updateData } = parsed.data

  const { db } = await import("@/lib/firebase-admin");

  await db.collection("owners").doc(ownerId).update({
    ...updateData,
    updatedAt: new Date().toISOString(),
  });

  revalidatePath("/admin")
  return { success: "Propriétaire mis à jour." }
}

export async function deleteOwner(formData: FormData | Record<string, unknown>) {
  await assertAdmin()

  const ownerId = formData instanceof FormData
    ? formData.get("ownerId")
    : (formData as { ownerId: string }).ownerId

  if (typeof ownerId !== "string") {
    return { error: "ID de propriétaire invalide." }
  }

  const { db } = await import("@/lib/firebase-admin");

  // Check if owner has stays
  const staysSnapshot = await db.collection("stays")
    .where("ownerId", "==", ownerId)
    .limit(1)
    .get();

  if (!staysSnapshot.empty) {
    return { error: "Impossible de supprimer un propriétaire avec des séjours enregistrés." }
  }

  await db.collection("owners").doc(ownerId).delete();

  revalidatePath("/admin")
  return { success: "Propriétaire supprimé." }
}

// Stays actions
export async function createStay(formData: FormData | Record<string, unknown>) {
  await assertAdmin()

  const data = formData instanceof FormData
    ? {
      ownerId: formData.get("ownerId"),
      dateStart: formData.get("dateStart"),
      dateEnd: formData.get("dateEnd"),
      clientName: formData.get("clientName"),
      guestCount: formData.get("guestCount"),
      platform: formData.get("platform"),
      rentAmount: formData.get("rentAmount"),
      platformCommission: formData.get("platformCommission"),
      priceAdjustment: formData.get("priceAdjustment") || 0,
      touristTax: formData.get("touristTax") || 0,
      cleaningFee: formData.get("cleaningFee") || 0,
    }
    : formData

  const parsed = propertyStaySchema.safeParse(data)

  if (!parsed.success) {
    return { error: "Données invalides." }
  }

  const { db } = await import("@/lib/firebase-admin");

  // Real-time calculation logic is usually on the frontend for preview, but we MUST re-calculate on the backend for integrity
  const rent = parsed.data.rentAmount;
  const platComm = parsed.data.platformCommission;
  const adj = parsed.data.priceAdjustment;
  const tax = parsed.data.touristTax;
  const cleaning = parsed.data.cleaningFee;

  const netOwner = rent - platComm - adj - tax;
  const ondaSerenaCommission = (netOwner - cleaning) * 0.20;
  const totalToRemit = ondaSerenaCommission + cleaning;

  await db.collection("stays").add({
    ...parsed.data,
    netOwner,
    ondaSerenaCommission,
    totalToRemit,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  revalidatePath("/admin")
  return { success: "Séjour enregistré." }
}

export async function updateStay(formData: FormData | Record<string, unknown>) {
  await assertAdmin()

  const data = formData instanceof FormData
    ? {
      stayId: formData.get("stayId"),
      ownerId: formData.get("ownerId"),
      dateStart: formData.get("dateStart"),
      dateEnd: formData.get("dateEnd"),
      clientName: formData.get("clientName"),
      guestCount: formData.get("guestCount"),
      platform: formData.get("platform"),
      rentAmount: formData.get("rentAmount"),
      platformCommission: formData.get("platformCommission"),
      priceAdjustment: formData.get("priceAdjustment") || 0,
      touristTax: formData.get("touristTax") || 0,
      cleaningFee: formData.get("cleaningFee") || 0,
    }
    : formData

  const parsed = propertyStayUpdateSchema.safeParse(data)

  if (!parsed.success) {
    return { error: "Données invalides." }
  }

  const { stayId, ...updateData } = parsed.data

  const { db } = await import("@/lib/firebase-admin");

  const rent = updateData.rentAmount;
  const platComm = updateData.platformCommission;
  const adj = updateData.priceAdjustment;
  const tax = updateData.touristTax;
  const cleaning = updateData.cleaningFee;

  const netOwner = rent - platComm - adj - tax;
  const ondaSerenaCommission = (netOwner - cleaning) * 0.20;
  const totalToRemit = ondaSerenaCommission + cleaning;

  await db.collection("stays").doc(stayId).update({
    ...updateData,
    netOwner,
    ondaSerenaCommission,
    totalToRemit,
    updatedAt: new Date().toISOString(),
  });

  revalidatePath("/admin")
  return { success: "Séjour mis à jour." }
}

export async function deleteStay(formData: FormData | Record<string, unknown>) {
  await assertAdmin()

  const stayId = formData instanceof FormData
    ? formData.get("stayId")
    : (formData as { stayId: string }).stayId

  if (typeof stayId !== "string") {
    return { error: "ID de séjour invalide." }
  }

  const { db } = await import("@/lib/firebase-admin");

  await db.collection("stays").doc(stayId).delete();

  revalidatePath("/admin")
  return { success: "Séjour supprimé." }
}
