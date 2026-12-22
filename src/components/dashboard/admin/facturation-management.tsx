"use client"

import { useState } from "react"
import { OwnersTab } from "./facturation/owners-tab"
import { StaysTab } from "./facturation/stays-tab"
import { InvoiceGeneratorTab } from "./facturation/invoice-generator-tab"
import type { PropertyOwner, PropertyStay } from "@/types/firestore"

type Props = {
  initialOwners: PropertyOwner[]
  initialStays: PropertyStay[]
}

export function FacturationManagement({ initialOwners, initialStays }: Props) {
  const [activeSubTab, setActiveSubTab] = useState<"owners" | "stays" | "invoices">("owners")

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading-alt text-2xl text-[#1a1a1a]">Facturation & Conciergerie</h2>
        <p className="font-body text-[#1a1a1a]/70 mt-1">Gérez les propriétaires, les séjours et générez vos factures.</p>
      </div>

      <div className="flex gap-4 border-b border-[#A8A8A8]/20 pb-1">
        <button
          onClick={() => setActiveSubTab("owners")}
          className={`px-4 py-2 text-sm font-medium transition-all font-body rounded-t-lg ${activeSubTab === "owners"
            ? "bg-[#E9B676]/10 text-[#E9B676] border-b-2 border-[#E9B676]"
            : "text-[#1a1a1a]/60 hover:text-[#E9B676]"
            }`}
        >
          Propriétaires
        </button>
        <button
          onClick={() => setActiveSubTab("stays")}
          className={`px-4 py-2 text-sm font-medium transition-all font-body rounded-t-lg ${activeSubTab === "stays"
            ? "bg-[#E9B676]/10 text-[#E9B676] border-b-2 border-[#E9B676]"
            : "text-[#1a1a1a]/60 hover:text-[#E9B676]"
            }`}
        >
          Séjours
        </button>
        <button
          onClick={() => setActiveSubTab("invoices")}
          className={`px-4 py-2 text-sm font-medium transition-all font-body rounded-t-lg ${activeSubTab === "invoices"
            ? "bg-[#E9B676]/10 text-[#E9B676] border-b-2 border-[#E9B676]"
            : "text-[#1a1a1a]/60 hover:text-[#E9B676]"
            }`}
        >
          Générateur de Factures
        </button>
      </div>

      <div className="mt-6">
        {activeSubTab === "owners" && <OwnersTab initialOwners={initialOwners} />}
        {activeSubTab === "stays" && <StaysTab initialStays={initialStays} owners={initialOwners} />}
        {activeSubTab === "invoices" && <InvoiceGeneratorTab stays={initialStays} owners={initialOwners} />}
      </div>
    </div>
  )
}
