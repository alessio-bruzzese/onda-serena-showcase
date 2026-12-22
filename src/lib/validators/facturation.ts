import { z } from "zod"

export const propertyOwnerSchema = z.object({
  name: z.string().min(1, "Le nom est requis"),
  address: z.string().min(1, "L'adresse est requise"),
  email: z.string().email("Email invalide"),
})

export const propertyOwnerUpdateSchema = propertyOwnerSchema.extend({
  ownerId: z.string().min(1, "L'ID est requis"),
})

export const propertyStaySchema = z.object({
  ownerId: z.string().min(1, "Le propriétaire est requis"),
  dateStart: z.string().min(1, "La date de début est requise"),
  dateEnd: z.string().min(1, "La date de fin est requise"),
  clientName: z.string().min(1, "Le nom du client est requis"),
  guestCount: z.coerce.number().min(1, "Il faut au moins 1 voyageur"),
  platform: z.string().min(1, "La plateforme est requise"),
  rentAmount: z.coerce.number().min(0, "Le montant doit être positif"),
  platformCommission: z.coerce.number().min(0, "Le montant doit être positif"),
  priceAdjustment: z.coerce.number(),
  touristTax: z.coerce.number().min(0, "Le montant doit être positif"),
  cleaningFee: z.coerce.number().min(0, "Le montant doit être positif"),
})

export const propertyStayUpdateSchema = propertyStaySchema.extend({
  stayId: z.string().min(1, "L'ID est requis"),
})
