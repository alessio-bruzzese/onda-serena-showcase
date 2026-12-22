"use client"

import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { createOwner, updateOwner, deleteOwner } from "@/app/(dashboard)/admin/facturation/actions"
import { Edit2, Trash2, X, Check, Plus } from "lucide-react"
import type { PropertyOwner } from "@/types/firestore"

type Props = {
  initialOwners: PropertyOwner[]
}

export function OwnersTab({ initialOwners }: Props) {
  const [owners, setOwners] = useState(initialOwners)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [isPending, startTransition] = useTransition()

  const handleEdit = (owner: PropertyOwner) => {
    setEditingId(owner.id)
    setIsAdding(false)
  }

  const handleCancel = () => {
    setEditingId(null)
    setIsAdding(false)
  }

  const handleSaveEdit = async (ownerId: string, formData: FormData) => {
    startTransition(async () => {
      const result = await updateOwner(formData)
      if (result.success) {
        window.location.reload()
      } else {
        alert(result.error)
      }
    })
  }

  const handleSaveNew = async (formData: FormData) => {
    startTransition(async () => {
      const result = await createOwner(formData)
      if (result.success) {
        window.location.reload()
      } else {
        alert(result.error)
      }
    })
  }

  const handleDelete = async (ownerId: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce propriétaire ?")) {
      return
    }
    startTransition(async () => {
      const result = await deleteOwner({ ownerId })
      if (result.success) {
        setOwners(owners.filter((o) => o.id !== ownerId))
      } else {
        alert(result.error)
      }
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-heading-alt text-xl text-[#1a1a1a]">Propriétaires</h3>
          <p className="font-body text-sm text-[#1a1a1a]/70">Gérez les informations de vos propriétaires</p>
        </div>
        <Button
          onClick={() => { setIsAdding(true); setEditingId(null); }}
          className="bg-[#E9B676] text-white hover:bg-[#d4a565] font-body"
        >
          <Plus className="mr-2 h-4 w-4" />
          Ajouter
        </Button>
      </div>

      {isAdding && (
        <Card className="border-[#E9B676]/30 bg-[#F5E9D4]/20 shadow-sm">
          <CardContent className="pt-6">
            <form action={handleSaveNew} className="flex flex-wrap items-end gap-4">
              <div className="space-y-1">
                <label className="text-sm font-medium font-body text-[#1a1a1a]">Nom / Société</label>
                <Input name="name" required placeholder="Ex: Jean Dupont" className="w-64 bg-white border-[#A8A8A8]/20" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium font-body text-[#1a1a1a]">Email</label>
                <Input name="email" type="email" required placeholder="jean@example.com" className="w-64 bg-white border-[#A8A8A8]/20" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium font-body text-[#1a1a1a]">Adresse Postale</label>
                <Input name="address" required placeholder="123 rue de la Paix, 75000 Paris" className="w-80 bg-white border-[#A8A8A8]/20" />
              </div>
              <div className="flex gap-2 pb-0.5">
                <Button type="submit" className="bg-[#A6CFE3] text-[#1a1a1a] hover:bg-[#8ab5c9] font-body" disabled={isPending}>
                  Enregistrer
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel} className="font-body">
                  Annuler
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
                  <TableHead className="font-body">Nom / Société</TableHead>
                  <TableHead className="font-body">Email</TableHead>
                  <TableHead className="font-body">Adresse Postale</TableHead>
                  <TableHead className="font-body text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {owners.length === 0 && !isAdding ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-[#1a1a1a]/60 py-8 font-body">
                      Aucun propriétaire enregistré.
                    </TableCell>
                  </TableRow>
                ) : (
                  owners.map((owner) => (
                    <TableRow key={owner.id} className="border-b border-[#A8A8A8]/10 text-[#1a1a1a]/80">
                      {editingId === owner.id ? (
                        <TableCell colSpan={4}>
                          <form action={(formData) => handleSaveEdit(owner.id, formData)} className="flex flex-wrap items-center gap-4">
                            <input type="hidden" name="ownerId" value={owner.id} />
                            <Input name="name" defaultValue={owner.name} required className="w-48 bg-white" />
                            <Input name="email" type="email" defaultValue={owner.email} required className="w-48 bg-white" />
                            <Input name="address" defaultValue={owner.address} required className="w-80 bg-white" />
                            <div className="flex gap-2 ml-auto">
                              <Button type="submit" size="sm" variant="outline" disabled={isPending}>
                                <Check className="size-4 text-green-600" />
                              </Button>
                              <Button type="button" size="sm" variant="outline" onClick={handleCancel}>
                                <X className="size-4 text-red-600" />
                              </Button>
                            </div>
                          </form>
                        </TableCell>
                      ) : (
                        <>
                          <TableCell className="font-body font-medium text-[#1a1a1a]">{owner.name}</TableCell>
                          <TableCell className="font-body">{owner.email}</TableCell>
                          <TableCell className="font-body">{owner.address}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button size="sm" variant="ghost" onClick={() => handleEdit(owner)} className="hover:bg-[#F5E9D4]/50">
                                <Edit2 className="size-4" />
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => handleDelete(owner.id)} disabled={isPending} className="text-red-600 hover:bg-red-50">
                                <Trash2 className="size-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
