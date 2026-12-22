"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updateSettings } from "@/app/(dashboard)/admin/actions"
import { toast } from "sonner"

export function SettingsManagement({
  initialSettings,
}: {
  initialSettings: { starterPackEndDate: string }
}) {
  const [loading, setLoading] = useState(false)
  const [starterPackEndDate, setStarterPackEndDate] = useState(initialSettings.starterPackEndDate)

  const handleSave = async () => {
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append("starterPackEndDate", starterPackEndDate)
      const result = await updateSettings(formData)
      
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success(result.success)
      }
    } catch (error) {
      toast.error("Erreur lors de l'enregistrement.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="rounded-3xl border border-[#A8A8A8]/20 bg-white/80 backdrop-blur shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading-alt text-2xl font-light text-[#1a1a1a]">Paramètres du Site</CardTitle>
          <CardDescription className="font-body">Gérez les paramètres globaux de votre site vitrine.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="starterPackEndDate" className="font-body text-[#1a1a1a]">Date de fin de l'offre Pack Starter</Label>
            <Input
              id="starterPackEndDate"
              value={starterPackEndDate}
              onChange={(e) => setStarterPackEndDate(e.target.value)}
              placeholder="ex: 1er juin, 15 juillet..."
              className="font-body border-[#A8A8A8]/30 focus-visible:ring-[#E9B676]"
            />
            <p className="text-xs text-[#1a1a1a]/60 font-body">Cette date sera affichée sur la page des services pour le Pack Starter.</p>
          </div>
          <Button 
            onClick={handleSave} 
            disabled={loading}
            className="bg-[#E9B676] text-white hover:bg-[#d4a565] font-body"
          >
            {loading ? "Enregistrement..." : "Enregistrer les paramètres"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
