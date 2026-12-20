"use client"

import { useEffect, useRef, useState } from "react"
import { useLanguage } from "@/contexts/language-context"
import { useBooted } from "@/components/boot-screen"
import { sectionPath, type SectionId } from "@/lib/sections"
import type { Language } from "@/lib/projects"

/** Passe à true la première fois que l'élément entre dans l'écran, puis ne bouge plus. */
export function useInViewOnce<T extends Element>(threshold = 0.3) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node || inView) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [inView, threshold])

  return [ref, inView] as const
}

/**
 * Fait apparaître un groupe d'éléments l'un après l'autre à son entrée à l'écran.
 * Poser `data-reveal` sur le conteneur, puis `reveal-item` et `--i` (l'ordre) sur
 * chaque élément. Rien n'est masqué tant que le JS n'a pas pris la main.
 */
export function useReveal<T extends Element>(threshold = 0.2) {
  const [ref, inView] = useInViewOnce<T>(threshold)
  const [armed, setArmed] = useState(false)
  useEffect(() => setArmed(true), [])
  const state = armed ? (inView ? "shown" : "armed") : undefined
  return [ref, state] as const
}

/** Style d'un élément révélé : sa position dans la séquence. */
export const revealIndex = (i: number) => ({ ["--i" as string]: i })

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

type SectionPathProps = {
  tone?: "dark" | "light"
  className?: string
} & (
  /** Une section de l'accueil : son chemin est aussi une commande du terminal. */
  | { id: SectionId; path?: never }
  /** N'importe quel autre emplacement du site, sans le `~/` initial. */
  | { id?: never; path: string | Record<Language, string> }
)

/**
 * Le chemin de la section (`~/projets`), tapé caractère par caractère quand il
 * arrive à l'écran. Sur l'accueil, c'est aussi la commande que le terminal comprend.
 */
export function SectionPath({ id, path, tone = "dark", className = "" }: SectionPathProps) {
  const { language } = useLanguage()
  const full = id ? sectionPath(id, language) : `~/${typeof path === "string" ? path : path![language]}`
  const [ref, inView] = useInViewOnce<HTMLParagraphElement>(0.6)
  const [count, setCount] = useState(0)
  // Ne pas taper derrière l'écran de démarrage : personne ne le verrait.
  const booted = useBooted()

  useEffect(() => {
    if (!inView || !booted) return
    if (prefersReducedMotion()) {
      setCount(full.length)
      return
    }
    setCount(0)
    const timer = setInterval(() => {
      setCount((n) => {
        if (n >= full.length) {
          clearInterval(timer)
          return n
        }
        return n + 1
      })
    }, 55)
    return () => clearInterval(timer)
  }, [inView, booted, full])

  const typing = count < full.length

  return (
    <p
      ref={ref}
      aria-hidden="true"
      className={`font-mono text-sm md:text-base font-bold mb-3 md:mb-4 ${tone === "light" ? "text-[#FFC224]" : "text-[#2F81F7]"} ${className}`}
    >
      {/* Réserve la place du texte complet : rien ne saute pendant la frappe. */}
      <span className="relative inline-block">
        <span className="invisible">{full}</span>
        <span className="absolute inset-0 whitespace-nowrap">
          {full.slice(0, count)}
          <span className={`caret ${typing ? "" : "caret-blink"}`} />
        </span>
      </span>
    </p>
  )
}
