"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createStay, updateStay, deleteStay } from "@/app/(dashboard)/admin/facturation/actions"
import { Trash2, Plus, Calculator, Edit2 } from "lucide-react"
import type { PropertyStay, PropertyOwner } from "@/types/firestore"

type Props = {
  initialStays: PropertyStay[]
  owners: PropertyOwner[]
}

export function StaysTab({ initialStays, owners }: Props) {
  const [stays, setStays] = useState(initialStays)
  const [isAdding, setIsAdding] = useState(false)
  const [editingStayId, setEditingStayId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // Form states for real-time calculation & editing
  const [ownerId, setOwnerId] = useState("")
  const [dateStart, setDateStart] = useState("")
  const [dateEnd, setDateEnd] = useState("")
  const [clientName, setClientName] = useState("")
  const [guestCount, setGuestCount] = useState(1)
  const [platform, setPlatform] = useState("Airbnb")
  const [rentAmount, setRentAmount] = useState(0)
  const [platformCommission, setPlatformCommission] = useState(0)
  const [priceAdjustment, setPriceAdjustment] = useState(0)
  const [touristTax, setTouristTax] = useState(0)
  const [cleaningFee, setCleaningFee] = useState(0)

  // Real-time calculation logic
  const netOwner = rentAmount - platformCommission - priceAdjustment - touristTax
  const ondaSerenaCommission = (netOwner - cleaningFee) * 0.20
  const totalToRemit = ondaSerenaCommission + cleaningFee

  const resetForm = () => {
    setIsAdding(false)
    setEditingStayId(null)
    setOwnerId("")
    setDateStart("")
    setDateEnd("")
    setClientName("")
    setGuestCount(1)
    setPlatform("Airbnb")
    setRentAmount(0)
    setPlatformCommission(0)
    setPriceAdjustment(0)
    setTouristTax(0)
    setCleaningFee(0)
  }

  const handleEditStay = (stay: PropertyStay) => {
    setEditingStayId(stay.id)
    setOwnerId(stay.ownerId)
    // Format dates to YYYY-MM-DD for the date inputs
    const start = new Date(stay.dateStart)
    const end = new Date(stay.dateEnd)
    setDateStart(start.toISOString().split('T')[0])
    setDateEnd(end.toISOString().split('T')[0])
    setClientName(stay.clientName)
    setGuestCount(stay.guestCount)
    setPlatform(stay.platform)
    setRentAmount(stay.rentAmount)
    setPlatformCommission(stay.platformCommission)
    setPriceAdjustment(stay.priceAdjustment)
    setTouristTax(stay.touristTax)
    setCleaningFee(stay.cleaningFee)
    setIsAdding(true)
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSave = async (formData: FormData) => {
    startTransition(async () => {
      const result = editingStayId 
        ? await updateStay(formData)
        : await createStay(formData)
      if (result.success) {
        window.location.reload()
      } else {
        alert(result.error)
      }
    })
  }

  const handleDelete = async (stayId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce séjour ?")) {
      return
    }
    startTransition(async () => {
      const result = await deleteStay({ stayId })
      if (result.success) {
        setStays(stays.filter((s) => s.id !== stayId))
      } else {
        alert(result.error)
      }
    })
  }

  const formatCurrency = (val: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(val)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-heading-alt text-xl text-[#1a1a1a]">Séjours</h3>
          <p className="font-body text-sm text-[#1a1a1a]/70">Enregistrez les réservations pour calculer les commissions</p>
        </div>
        <Button
          onClick={() => { resetForm(); setIsAdding(true); }}
          className="bg-[#E9B676] text-white hover:bg-[#d4a565] font-body"
        >
          <Plus className="mr-2 h-4 w-4" />
          Ajouter
        </Button>
      </div>

      {isAdding && (
        <Card className="border-[#A6CFE3]/50 bg-[#F5E9D4]/20 shadow-sm">
          <CardHeader className="pb-2 border-b border-[#A8A8A8]/10 mb-4">
            <CardTitle className="text-lg font-heading-alt text-[#1a1a1a] flex items-center">
              <Calculator className="mr-2 h-5 w-5 text-[#A6CFE3]" />
              {editingStayId ? "Modifier le Séjour & Calcul" : "Nouveau Séjour & Calcul"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form action={handleSave} className="space-y-6">
              {editingStayId && <input type="hidden" name="stayId" value={editingStayId} />}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                <div className="space-y-1 col-span-1 md:col-span-2">
                  <label className="text-sm font-medium font-body text-[#1a1a1a]">Propriétaire *</label>
                  <select name="ownerId" required value={ownerId} onChange={e => setOwnerId(e.target.value)} className="w-full h-9 rounded-md border border-[#A8A8A8]/20 bg-white px-3 text-sm font-body">
                    <option value="">Sélectionner un propriétaire...</option>
                    {owners.map(o => (
                      <option key={o.id} value={o.id}>{o.name}</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-1">
                  <label className="text-sm font-medium font-body text-[#1a1a1a]">Date de début *</label>
                  <Input type="date" name="dateStart" required value={dateStart} onChange={e => setDateStart(e.target.value)} className="bg-white border-[#A8A8A8]/20" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium font-body text-[#1a1a1a]">Date de fin *</label>
                  <Input type="date" name="dateEnd" required value={dateEnd} onChange={e => setDateEnd(e.target.value)} className="bg-white border-[#A8A8A8]/20" />
                </div>
                <div className="space-y-1 col-span-1 md:col-span-2">
                  <label className="text-sm font-medium font-body text-[#1a1a1a]">Nom du client voyageur *</label>
                  <Input name="clientName" required value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Ex: Marie Martin" className="bg-white border-[#A8A8A8]/20" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium font-body text-[#1a1a1a]">Voyageurs *</label>
                  <Input type="number" name="guestCount" min="1" required value={guestCount} onChange={e => setGuestCount(parseInt(e.target.value) || 1)} className="bg-white border-[#A8A8A8]/20" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium font-body text-[#1a1a1a]">Plateforme *</label>
                  <select name="platform" required value={platform} onChange={e => setPlatform(e.target.value)} className="w-full h-9 rounded-md border border-[#A8A8A8]/20 bg-white px-3 text-sm font-body">
                    <option value="Airbnb">Airbnb</option>
                    <option value="Booking">Booking.com</option>
                    <option value="Direct">Direct</option>
                    <option value="Autre">Autre</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 border-t border-b py-4 border-[#A8A8A8]/10 bg-white/50 px-4 rounded-xl">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1a1a1a]/70">Location brute (€)</label>
                  <Input type="number" name="rentAmount" step="0.01" required value={rentAmount || ''} onChange={e => setRentAmount(parseFloat(e.target.value) || 0)} className="bg-white" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1a1a1a]/70">Comm. Plateforme (€)</label>
                  <Input type="number" name="platformCommission" step="0.01" required value={platformCommission || ''} onChange={e => setPlatformCommission(parseFloat(e.target.value) || 0)} className="bg-white text-red-600" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1a1a1a]/70">Ajustement (Remb.) (€)</label>
                  <Input type="number" name="priceAdjustment" step="0.01" value={priceAdjustment || ''} onChange={e => setPriceAdjustment(parseFloat(e.target.value) || 0)} className="bg-white text-red-600" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1a1a1a]/70">Taxe de séjour (€)</label>
                  <Input type="number" name="touristTax" step="0.01" value={touristTax || ''} onChange={e => setTouristTax(parseFloat(e.target.value) || 0)} className="bg-white text-red-600" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#1a1a1a]/70">Frais de ménage (€)</label>
                  <Input type="number" name="cleaningFee" step="0.01" value={cleaningFee || ''} onChange={e => setCleaningFee(parseFloat(e.target.value) || 0)} className="bg-white text-blue-600" />
                </div>
              </div>

              <div className="bg-[#1a1a1a] text-white p-4 rounded-xl flex flex-wrap justify-between items-center gap-4">
                <div className="text-center">
                  <p className="text-xs uppercase tracking-wider text-white/50">Net Propriétaire</p>
                  <p className="text-2xl font-light">{formatCurrency(netOwner)}</p>
                </div>
                <div className="text-center">
                  <p className="text-xs uppercase tracking-wider text-[#A6CFE3]">Commission (20%)</p>
                  <p className="text-2xl font-light text-[#A6CFE3]">{formatCurrency(ondaSerenaCommission)}</p>
                </div>
                <div className="text-center bg-[#E9B676]/20 px-6 py-2 rounded-lg border border-[#E9B676]/30">
                  <p className="text-xs uppercase tracking-wider text-[#E9B676]">Total à reverser</p>
                  <p className="text-3xl font-heading text-[#E9B676]">{formatCurrency(totalToRemit)}</p>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={resetForm} className="font-body">
                  Annuler
                </Button>
                <Button type="submit" className="bg-[#A6CFE3] text-[#1a1a1a] hover:bg-[#8ab5c9] font-body" disabled={isPending}>
                  {editingStayId ? "Mettre à jour" : "Enregistrer ce séjour"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="rounded-3xl border border-[#A8A8A8]/20 bg-white/80 backdrop-blur shadow-sm">
        <CardContent className="pt-6">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-[#A8A8A8]/20 text-[#1a1a1a]/60">
                  <TableHead className="font-body">Période</TableHead>
                  <TableHead className="font-body">Client / Prop.</TableHead>
                  <TableHead className="font-body">Plateforme</TableHead>
                  <TableHead className="font-body text-right">Net Prop.</TableHead>
                  <TableHead className="font-body text-right">Comm. 20%</TableHead>
                  <TableHead className="font-body text-right">À reverser</TableHead>
                  <TableHead className="font-body text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stays.length === 0 && !isAdding ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-[#1a1a1a]/60 py-8 font-body">
                      Aucun séjour enregistré.
                    </TableCell>
                  </TableRow>
                ) : (
                  stays.map((stay) => {
                    const owner = owners.find(o => o.id === stay.ownerId)
                    return (
                      <TableRow key={stay.id} className="border-b border-[#A8A8A8]/10 text-[#1a1a1a]/80">
                        <TableCell className="font-body text-xs">
                          {new Date(stay.dateStart).toLocaleDateString("fr-FR")} au {new Date(stay.dateEnd).toLocaleDateString("fr-FR")}
                        </TableCell>
                        <TableCell className="font-body">
                          <p className="font-medium text-[#1a1a1a]">{stay.clientName}</p>
                          <p className="text-xs text-[#1a1a1a]/60">{owner?.name || 'Propriétaire inconnu'}</p>
                        </TableCell>
                        <TableCell className="font-body text-xs">{stay.platform}</TableCell>
                        <TableCell className="font-body text-right">{formatCurrency(stay.netOwner)}</TableCell>
                        <TableCell className="font-body text-right text-[#A6CFE3]">{formatCurrency(stay.ondaSerenaCommission)}</TableCell>
                        <TableCell className="font-body text-right font-medium text-[#E9B676]">{formatCurrency(stay.totalToRemit)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="ghost" onClick={() => handleEditStay(stay)} className="hover:bg-[#F5E9D4]/50">
                              <Edit2 className="size-4" />
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => handleDelete(stay.id)} disabled={isPending} className="text-red-600 hover:bg-red-50">
                              <Trash2 className="size-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
