"use client"

import { useState, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Download as DownloadIcon } from "lucide-react"
import type { PropertyStay, PropertyOwner } from "@/types/firestore"
import { Document, Page, Text, View, StyleSheet, pdf, Image } from "@react-pdf/renderer"

type Props = {
  stays: PropertyStay[]
  owners: PropertyOwner[]
}

const styles = StyleSheet.create({
  page: { padding: 40, fontFamily: "Helvetica", color: "#1a1a1a" },
  header: { flexDirection: "row", justifyContent: "space-between", marginBottom: 50 },
  title: { fontSize: 28, color: "#E9B676", marginBottom: 5, fontFamily: "Helvetica-Bold" },
  text: { fontSize: 10, color: "#4b5563", marginBottom: 3 },
  invoiceTitle: { fontSize: 20, fontFamily: "Helvetica-Bold", marginBottom: 5 },
  box: { backgroundColor: "#f9fafb", padding: 15, borderRadius: 5, marginBottom: 40, width: "50%", alignSelf: "flex-end", border: "1pt solid #e5e7eb" },
  table: { width: "100%", marginBottom: 40 },
  tableHeaderRow: { flexDirection: "row", borderBottom: "2pt solid #d1d5db", paddingBottom: 8, marginBottom: 8 },
  tableRow: { flexDirection: "row", borderBottom: "1pt solid #f3f4f6", paddingVertical: 8 },
  col1: { width: "25%" },
  col2: { width: "25%" },
  col3: { width: "12%", textAlign: "right" },
  col4: { width: "13%", textAlign: "right" },
  col5: { width: "10%", textAlign: "right" },
  col6: { width: "15%", textAlign: "right", color: "#E9B676", fontFamily: "Helvetica-Bold" },
  boldText: { fontFamily: "Helvetica-Bold", fontSize: 10 },
  totalsContainer: { width: "50%", alignSelf: "flex-end", border: "1pt solid #e5e7eb", borderRadius: 5 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", padding: 10, borderBottom: "1pt solid #e5e7eb", backgroundColor: "#f9fafb" },
  finalRow: { flexDirection: "row", justifyContent: "space-between", padding: 15, backgroundColor: "#1a1a1a" },
  finalText: { fontSize: 14, fontFamily: "Helvetica-Bold", color: "#E9B676" },
  footer: { marginTop: 50, textAlign: "center", fontSize: 9, color: "#6b7280", borderTop: "1pt solid #e5e7eb", paddingTop: 15 }
});

const InvoiceDocument = ({ invoiceNumber, selectedMonth, selectedOwner, filteredStays, totals, formatCurrency, formatMonth }: any) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.header}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 15 }}>
          <Image src="/logo-v2.png" style={{ width: 50, height: 50 }} />
          <View>
            <Text style={styles.title}>Onda Serena</Text>
            <Text style={styles.text}>contact@example.com</Text>
            <Text style={styles.text}>www.onda-serena.com</Text>
          </View>
        </View>
        <View style={{ textAlign: "right" }}>
          <Text style={styles.invoiceTitle}>FACTURE</Text>
          <Text style={styles.text}>N° {invoiceNumber}</Text>
          <Text style={styles.text}>Date : {new Date().toLocaleDateString("fr-FR")}</Text>
          <Text style={styles.text}>Période : {selectedMonth ? formatMonth(selectedMonth) : ""}</Text>
        </View>
      </View>

      <View style={styles.box}>
        <Text style={{ fontSize: 8, color: "#6b7280", textTransform: "uppercase", marginBottom: 5 }}>Facturé à</Text>
        <Text style={{ fontSize: 12, fontFamily: "Helvetica-Bold", marginBottom: 4 }}>{selectedOwner?.name}</Text>
        <Text style={styles.text}>{selectedOwner?.address}</Text>
        <Text style={styles.text}>{selectedOwner?.email}</Text>
      </View>

      <View style={styles.table}>
        <View style={styles.tableHeaderRow}>
          <Text style={[styles.col1, styles.boldText]}>Séjour</Text>
          <Text style={[styles.col2, styles.boldText]}>Client / Plateforme</Text>
          <Text style={[styles.col3, styles.boldText]}>Net Prop.</Text>
          <Text style={[styles.col4, styles.boldText]}>Comm. 20%</Text>
          <Text style={[styles.col5, styles.boldText]}>Ménage</Text>
          <Text style={[styles.col6, styles.boldText]}>Reversé</Text>
        </View>
        
        {filteredStays.map((stay: PropertyStay) => (
          <View key={stay.id} style={styles.tableRow}>
            <View style={styles.col1}>
              <Text style={styles.text}>{new Date(stay.dateStart).toLocaleDateString("fr-FR")}</Text>
              <Text style={{ fontSize: 8, color: "#6b7280" }}>au {new Date(stay.dateEnd).toLocaleDateString("fr-FR")}</Text>
            </View>
            <View style={styles.col2}>
              <Text style={styles.text}>{stay.clientName}</Text>
              <Text style={{ fontSize: 8, color: "#6b7280" }}>{stay.platform}</Text>
            </View>
            <Text style={[styles.col3, styles.text]}>{formatCurrency(stay.netOwner)}</Text>
            <Text style={[styles.col4, styles.text]}>{formatCurrency(stay.ondaSerenaCommission)}</Text>
            <Text style={[styles.col5, styles.text]}>{formatCurrency(stay.cleaningFee)}</Text>
            <Text style={[styles.col6, styles.text]}>{formatCurrency(stay.totalToRemit)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.totalsContainer}>
        <View style={styles.totalRow}>
          <Text style={styles.text}>Total Net Propriétaire</Text>
          <Text style={styles.text}>{formatCurrency(totals.netOwner)}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.text}>Total Commissions</Text>
          <Text style={styles.text}>{formatCurrency(totals.ondaSerenaCommission)}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.text}>Total Frais de Ménage</Text>
          <Text style={styles.text}>{formatCurrency(totals.cleaningFee)}</Text>
        </View>
        <View style={styles.finalRow}>
          <Text style={styles.finalText}>TOTAL À REVERSER</Text>
          <Text style={styles.finalText}>{formatCurrency(totals.totalToRemit)}</Text>
        </View>
      </View>

      <Text style={styles.footer}>
        Merci de votre confiance. Pour toute question concernant cette facture, n'hésitez pas à nous contacter.
      </Text>
    </Page>
  </Document>
)

const InvoicePreviewHTML = ({ invoiceNumber, selectedMonth, selectedOwner, filteredStays, totals, formatCurrency, formatMonth }: any) => {
  return (
    <div className="bg-white p-8 max-w-[800px] mx-auto text-sm text-[#1a1a1a]">
      <div className="flex justify-between items-start mb-12">
        <div className="flex items-center gap-4">
          <img src="/logo-v2.png" alt="Onda Serena Logo" className="w-16 h-16 object-contain" />
          <div>
            <h1 className="text-3xl font-heading text-[#E9B676] mb-2">Onda Serena</h1>
            <p className="text-gray-600">contact@example.com</p>
            <p className="text-gray-600">www.onda-serena.com</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-bold mb-2">FACTURE</h2>
          <p className="text-gray-600">N° {invoiceNumber}</p>
          <p className="text-gray-600">Date : {new Date().toLocaleDateString("fr-FR")}</p>
          <p className="text-gray-600">Période : {selectedMonth ? formatMonth(selectedMonth) : ""}</p>
        </div>
      </div>

      <div className="flex justify-end mb-12">
        <div className="bg-gray-50 p-6 rounded-lg w-64 border border-gray-100">
          <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">Facturé à</p>
          <p className="font-bold text-lg">{selectedOwner?.name}</p>
          <p className="text-gray-600 mt-1 whitespace-pre-wrap">{selectedOwner?.address}</p>
          <p className="text-gray-600">{selectedOwner?.email}</p>
        </div>
      </div>

      <div className="mb-12">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Séjour</TableHead>
              <TableHead>Client / Plateforme</TableHead>
              <TableHead className="text-right">Net Prop.</TableHead>
              <TableHead className="text-right">Comm. 20%</TableHead>
              <TableHead className="text-right">Ménage</TableHead>
              <TableHead className="text-right text-[#E9B676]">Reversé</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStays.map((stay: PropertyStay) => (
              <TableRow key={stay.id}>
                <TableCell>
                  <div>{new Date(stay.dateStart).toLocaleDateString("fr-FR")}</div>
                  <div className="text-xs text-gray-500">au {new Date(stay.dateEnd).toLocaleDateString("fr-FR")}</div>
                </TableCell>
                <TableCell>
                  <div>{stay.clientName}</div>
                  <div className="text-xs text-gray-500">{stay.platform}</div>
                </TableCell>
                <TableCell className="text-right">{formatCurrency(stay.netOwner)}</TableCell>
                <TableCell className="text-right">{formatCurrency(stay.ondaSerenaCommission)}</TableCell>
                <TableCell className="text-right">{formatCurrency(stay.cleaningFee)}</TableCell>
                <TableCell className="text-right font-bold text-[#E9B676]">{formatCurrency(stay.totalToRemit)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex justify-end mb-12">
        <div className="w-80 space-y-3">
          <div className="flex justify-between text-gray-600">
            <span>Total Net Propriétaire</span>
            <span>{formatCurrency(totals.netOwner)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Total Commissions</span>
            <span>{formatCurrency(totals.ondaSerenaCommission)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Total Frais de Ménage</span>
            <span>{formatCurrency(totals.cleaningFee)}</span>
          </div>
          <div className="flex justify-between p-4 bg-[#1a1a1a] text-white rounded-lg mt-4">
            <span className="font-bold text-lg text-[#E9B676]">TOTAL À REVERSER</span>
            <span className="font-bold text-xl text-[#E9B676]">{formatCurrency(totals.totalToRemit)}</span>
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-gray-400 mt-16 pt-8 border-t border-gray-100">
        Merci de votre confiance. Pour toute question concernant cette facture, n'hésitez pas à nous contacter.
      </div>
    </div>
  )
}

export function InvoiceGeneratorTab({ stays, owners }: Props) {
  const [selectedOwnerId, setSelectedOwnerId] = useState<string>("")
  const [selectedMonth, setSelectedMonth] = useState<string>("")
  const [isGenerating, setIsGenerating] = useState(false)

  const availableMonths = useMemo(() => {
    const months = new Set<string>()
    stays.forEach(s => {
      const d = new Date(s.dateStart)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      months.add(key)
    })
    return Array.from(months).sort().reverse()
  }, [stays])

  const formatMonth = (val: string) => {
    const [year, month] = val.split('-')
    const date = new Date(parseInt(year), parseInt(month) - 1, 1)
    return date.toLocaleDateString("fr-FR", { month: 'long', year: 'numeric' })
  }

  const selectedOwner = owners.find(o => o.id === selectedOwnerId)
  
  const filteredStays = useMemo(() => {
    if (!selectedOwnerId || !selectedMonth) return []
    return stays.filter(s => {
      const d = new Date(s.dateStart)
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      return s.ownerId === selectedOwnerId && key === selectedMonth
    }).sort((a, b) => new Date(a.dateStart).getTime() - new Date(b.dateStart).getTime())
  }, [stays, selectedOwnerId, selectedMonth])

  const totals = useMemo(() => {
    return filteredStays.reduce((acc, stay) => {
      acc.netOwner += stay.netOwner
      acc.ondaSerenaCommission += stay.ondaSerenaCommission
      acc.cleaningFee += stay.cleaningFee
      acc.totalToRemit += stay.totalToRemit
      return acc
    }, { netOwner: 0, ondaSerenaCommission: 0, cleaningFee: 0, totalToRemit: 0 })
  }, [filteredStays])

  const formatCurrency = (val: number) => new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(val)
  const invoiceNumber = `FAC-${selectedMonth ? selectedMonth.replace('-', '') : ''}-${selectedOwnerId ? selectedOwnerId.substring(0, 4).toUpperCase() : ''}`

  const handleDownload = async () => {
    if (!selectedOwner || filteredStays.length === 0) return
    setIsGenerating(true)
    try {
      const blob = await pdf(
        <InvoiceDocument 
          invoiceNumber={invoiceNumber} 
          selectedMonth={selectedMonth} 
          selectedOwner={selectedOwner} 
          filteredStays={filteredStays} 
          totals={totals} 
          formatCurrency={formatCurrency} 
          formatMonth={formatMonth} 
        />
      ).toBlob()

      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `${invoiceNumber}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Erreur lors de la génération du PDF", error)
      alert("Erreur lors de la génération du PDF.")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-heading-alt text-xl text-[#1a1a1a]">Générateur de Factures</h3>
          <p className="font-body text-sm text-[#1a1a1a]/70">Sélectionnez un propriétaire et une période</p>
        </div>
      </div>

      <Card className="rounded-3xl border border-[#A8A8A8]/20 bg-white/80 backdrop-blur shadow-sm">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-1 flex-1 min-w-[250px]">
              <label className="text-sm font-medium font-body text-[#1a1a1a]">Propriétaire</label>
              <select 
                value={selectedOwnerId} 
                onChange={(e) => setSelectedOwnerId(e.target.value)}
                className="w-full h-10 rounded-md border border-[#A8A8A8]/20 bg-white px-3 font-body text-[#1a1a1a]"
              >
                <option value="">Sélectionner un propriétaire...</option>
                {owners.map(o => (
                  <option key={o.id} value={o.id}>{o.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1 flex-1 min-w-[250px]">
              <label className="text-sm font-medium font-body text-[#1a1a1a]">Période (Mois)</label>
              <select 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full h-10 rounded-md border border-[#A8A8A8]/20 bg-white px-3 font-body text-[#1a1a1a] capitalize"
              >
                <option value="">Sélectionner un mois...</option>
                {availableMonths.map(m => (
                  <option key={m} value={m}>{formatMonth(m)}</option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedOwnerId && selectedMonth && filteredStays.length > 0 && (
        <div className="space-y-6">
          <Card className="border border-[#A8A8A8]/20 bg-[#F5E9D4]/20 shadow-sm p-8 text-center space-y-6">
            <div>
              <h4 className="text-xl font-heading-alt text-[#1a1a1a] mb-2">Facture prête : {invoiceNumber}</h4>
              <p className="text-sm text-[#1a1a1a]/70">Total à reverser : <span className="font-bold text-[#E9B676] text-lg">{formatCurrency(totals.totalToRemit)}</span></p>
            </div>
            <Button onClick={handleDownload} disabled={isGenerating} className="bg-[#E9B676] text-white hover:bg-[#d4a565] font-body px-8 py-6 h-auto text-lg">
              <DownloadIcon className="mr-3 h-6 w-6" />
              {isGenerating ? "Génération..." : "Télécharger la Facture PDF"}
            </Button>
          </Card>

          <Card className="border border-[#A8A8A8]/20 bg-white overflow-hidden shadow-xl">
            <div className="bg-gray-100 p-2 text-center text-xs text-gray-500 uppercase tracking-widest border-b border-gray-200">
              Aperçu avant téléchargement
            </div>
            <div className="overflow-x-auto">
              <InvoicePreviewHTML 
                invoiceNumber={invoiceNumber} 
                selectedMonth={selectedMonth} 
                selectedOwner={selectedOwner} 
                filteredStays={filteredStays} 
                totals={totals} 
                formatCurrency={formatCurrency} 
                formatMonth={formatMonth} 
              />
            </div>
          </Card>
        </div>
      )}

      {selectedOwnerId && selectedMonth && filteredStays.length === 0 && (
        <Card>
          <CardContent className="pt-6 text-center text-gray-500 py-12">
            Aucun séjour trouvé pour ce propriétaire sur cette période.
          </CardContent>
        </Card>
      )}
    </div>
  )
}
