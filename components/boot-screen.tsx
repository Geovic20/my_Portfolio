"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useLanguage } from "@/contexts/language-context"
import { projects, type Language } from "@/lib/projects"
import { stack } from "@/lib/stack"

/**
 * Vrai une fois l'écran de démarrage parti : les animations de la page attendent ce signal.
 * Hors de l'accueil il n'y a pas d'écran de démarrage, d'où la valeur par défaut à true.
 */
const BootContext = createContext(true)
export const useBooted = () => useContext(BootContext)

const techCount = stack.reduce((sum, layer) => sum + layer.items.length, 0)

// Le journal de démarrage, construit sur les vraies données du site.
const steps: Record<Language, { label: string; detail: string }[]> = {
  fr: [
    { label: "compilation des composants", detail: "ok" },
    { label: "chargement de la stack", detail: `${techCount} technos` },
    { label: "assemblage des projets", detail: `${projects.length} projets` },
    { label: "démarrage du serveur", detail: "ok" },
  ],
  en: [
    { label: "compiling components", detail: "ok" },
    { label: "loading the stack", detail: `${techCount} techs` },
    { label: "building projects", detail: `${projects.length} projects` },
    { label: "starting the server", detail: "ok" },
  ],
}

const COMMAND = "pnpm run portfolio"
const TYPE_MS = 35
const STEP_MS = 230
const HOLD_MS = 450
const FADE_MS = 350

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/**
 * Écran de démarrage façon terminal : la commande se tape, le journal défile,
 * puis le site apparaît. Un clic ou une touche le passe.
 */
export function BootScreen({ children }: { children: ReactNode }) {
  const { language } = useLanguage()

  const [typed, setTyped] = useState(0)
  const [stepCount, setStepCount] = useState(0)
  const [done, setDone] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [gone, setGone] = useState(false)

  const lines = steps[language]

  // Déroulé complet : frappe de la commande, puis une ligne de journal à la fois.
  useEffect(() => {
    if (prefersReducedMotion()) {
      setGone(true)
      return
    }
    const timers: ReturnType<typeof setTimeout>[] = []
    let at = 250
    for (let i = 1; i <= COMMAND.length; i++) {
      timers.push(setTimeout(() => setTyped(i), at))
      at += TYPE_MS
    }
    at += 150
    for (let i = 1; i <= lines.length; i++) {
      timers.push(setTimeout(() => setStepCount(i), at))
      at += STEP_MS
    }
    timers.push(setTimeout(() => setDone(true), at))
    timers.push(setTimeout(() => setLeaving(true), at + HOLD_MS))
    return () => timers.forEach(clearTimeout)
    // Le démarrage ne se joue qu'une fois, au chargement complet du site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Retire l'écran après le fondu.
  useEffect(() => {
    if (!leaving) return
    const timer = setTimeout(() => setGone(true), FADE_MS)
    return () => clearTimeout(timer)
  }, [leaving])

  // Passer le démarrage : n'importe quelle touche ou un clic.
  useEffect(() => {
    if (gone) return
    const skip = () => setLeaving(true)
    window.addEventListener("keydown", skip)
    return () => window.removeEventListener("keydown", skip)
  }, [gone])

  const t =
    language === "fr"
      ? { ready: "prêt — bienvenue sur", skip: "clique ou appuie sur une touche pour passer", label: "Démarrage du site" }
      : { ready: "ready — welcome to", skip: "click or press any key to skip", label: "Site starting" }

  return (
    <BootContext.Provider value={gone}>
      {!gone && (
        <div
          role="status"
          aria-label={t.label}
          onClick={() => setLeaving(true)}
          className={`fixed inset-0 z-50 flex items-center justify-center bg-white px-4 transition-opacity ease-out ${
            leaving ? "opacity-0 pointer-events-none" : "opacity-100"
          }`}
          style={{ transitionDuration: `${FADE_MS}ms` }}
        >
          <div
            className={`w-full max-w-lg bg-[#0B0B0B] border-4 border-black rounded-2xl overflow-hidden shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] font-mono text-[13px] md:text-sm leading-relaxed transition-transform ease-in ${
              leaving ? "translate-y-4" : ""
            }`}
            style={{ transitionDuration: `${FADE_MS}ms` }}
          >
            <div className="flex items-center gap-2 px-3 py-2 bg-[#FFC224] border-b-[3px] border-black">
              <span className="w-3 h-3 rounded-full bg-[#FF4A60] border-2 border-black" />
              <span className="w-3 h-3 rounded-full bg-[#2F81F7] border-2 border-black" />
              <span className="w-3 h-3 rounded-full bg-white border-2 border-black" />
              <span className="ml-2 text-black font-bold text-xs">geovic@portfolio: ~</span>
            </div>

            <div className="px-4 py-4 md:px-5 md:py-5 text-white min-h-56">
              <div>
                <span className="text-[#FFC224] font-bold">❯ </span>
                {COMMAND.slice(0, typed)}
                {stepCount === 0 && <span className="caret caret-blink text-[#FFC224]" />}
              </div>

              <ul className="mt-2 space-y-0.5">
                {lines.slice(0, stepCount).map((step) => (
                  <li key={step.label} className="flex gap-2">
                    <span className="text-[#10B981] font-bold">✓</span>
                    <span className="text-white/85 truncate">{step.label}</span>
                    {/* Points de conduite jusqu'au détail, comme un journal de build. */}
                    <span className="flex-1 border-b border-dotted border-white/25 mb-1.5 min-w-4" />
                    <span className="text-[#8AB8FF]">{step.detail}</span>
                  </li>
                ))}
              </ul>

              {done && (
                <p className="mt-3 text-[#FFC224] font-bold">
                  {t.ready} ~
                  <span className="caret caret-blink" />
                </p>
              )}
            </div>
          </div>

          <p className="absolute bottom-6 inset-x-0 text-center font-mono text-xs text-black/45">{t.skip}</p>
        </div>
      )}

      {/* Le site se charge derrière l'écran de démarrage ; on bloque juste le défilement. */}
      <div className={gone ? "" : "h-screen overflow-hidden"}>{children}</div>
    </BootContext.Provider>
  )
}
