import { Navigation } from "@/components/navigation"
import { HeroSection } from "@/components/hero-section"
import { TechStackSection } from "@/components/tech-stack-section"
import { ServicesSection } from "@/components/services-section"
import { AboutSection } from "@/components/about-section"
import { PortfolioSection } from "@/components/portfolio-section"
import { ExperienceSection } from "@/components/experience-section"
import { Footer } from "@/components/footer"
import { BootScreen } from "@/components/boot-screen"

// Le démarrage façon terminal ne se joue que sur l'accueil, à chaque affichage
// (chargement direct ou retour depuis une autre page). Les autres pages s'ouvrent
// sans écran intermédiaire.
export default function Home() {
  return (
    <BootScreen>
      <main className="min-h-screen bg-[#FFFFFF]">
        <Navigation />
        <HeroSection />
        <TechStackSection />
        <ServicesSection />
        <AboutSection />
        <PortfolioSection />
        <ExperienceSection />
        <Footer />
      </main>
    </BootScreen>
  )
}
