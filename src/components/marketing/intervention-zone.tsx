import { MapPin } from "lucide-react"
import { Badge } from "@/components/ui/badge"

const zones = [
  {
    name: "Sausset-les-Pins",
    description: "Bord de mer & calanques",
  },
  {
    name: "Carry-le-Rouet",
    description: "Port & plages familiales",
  },
  {
    name: "Ensuès-la-Redonne",
    description: "Criques sauvages",
  },
  {
    name: "Martigues",
    description: "La Venise provençale",
  },
  {
    name: "Marignane",
    description: "Proximité aéroport",
  },
  {
    name: "Gignac-la-Nerthe",
    description: "Entre mer & collines",
  },
  {
    name: "Marseille",
    description: "Métropole méditerranéenne",
  },
  {
    name: "Vitrolles",
    description: "Porte de la Provence",
  },
]

export function InterventionZone() {
  return (
    <section className="bg-transparent py-24">
      <div className="mx-auto max-w-6xl px-6 md:px-12">
        <div className="rounded-[2rem] border border-[#E5E5E5] bg-white/80 backdrop-blur-sm p-8 md:p-16 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-80 h-80 bg-[#A6CFE3]/10 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2"></div>
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-[#F5E9D4]/20 rounded-full blur-3xl translate-y-1/2 translate-x-1/2"></div>

          <div className="relative z-10">
            <div className="text-center mb-12 space-y-4">
              <Badge className="bg-white/80 text-[#1a1a1a] border border-[#A8A8A8]/20 font-body tracking-wider uppercase text-xs px-4 py-1">
                Zone d&apos;intervention
              </Badge>
              <h2 className="text-3xl font-light md:text-5xl font-heading-alt text-[#1C1917]">
                Nous intervenons près de chez vous
              </h2>
              <p className="text-lg text-[#1C1917]/60 font-body max-w-2xl mx-auto leading-relaxed">
                De la Côte Bleue jusqu&apos;aux portes de Marseille, notre équipe locale
                se déplace pour prendre en charge votre bien où qu&apos;il soit.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {zones.map((zone) => (
                <div
                  key={zone.name}
                  className="group rounded-2xl border border-[#E5E5E5] bg-[#FAFAF9] p-5 transition-all hover:border-[#D4AF37]/40 hover:shadow-md hover:bg-white"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="h-4 w-4 text-[#D4AF37] shrink-0" />
                    <span className="font-heading-alt text-[#1C1917] text-sm font-medium">{zone.name}</span>
                  </div>
                  <p className="text-xs text-[#1C1917]/50 font-body pl-6">{zone.description}</p>
                </div>
              ))}
            </div>

            <div className="mt-10 pt-8 border-t border-[#1C1917]/10 text-center">
              <p className="text-sm text-[#1C1917]/50 font-body">
                Votre commune n&apos;est pas listée ? Contactez-nous — nous étudions chaque demande.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
