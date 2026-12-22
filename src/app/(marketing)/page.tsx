import { CTASection } from "@/components/marketing/cta"
import { ExperienceSection } from "@/components/marketing/experience"
import { Footer } from "@/components/marketing/footer"
import { HeroSection } from "@/components/marketing/hero"
import { InterventionZone } from "@/components/marketing/intervention-zone"
import { ServicesShowcase } from "@/components/marketing/services-showcase"
import { TestimonialsSection } from "@/components/marketing/testimonials"
import { LeadMagnetForm } from "@/components/marketing/lead-magnet"

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <HeroSection />
      <ServicesShowcase />
      <InterventionZone />
      <TestimonialsSection />
      <ExperienceSection />
      <CTASection />
      <LeadMagnetForm />
      <Footer />
    </div>
  )
}



