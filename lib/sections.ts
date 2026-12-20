import type { Language } from "@/lib/projects"

export type SectionId = "stack" | "services" | "about" | "projects" | "experience"

/**
 * Les sections de l'accueil, vues comme des dossiers : le chemin affiché au-dessus
 * de chaque titre (`~/projets`) est exactement ce qu'on tape dans le terminal du
 * hero (`cd projets`) pour y aller. `id` est l'ancre HTML, stable dans les deux langues.
 */
export const sections: { id: SectionId; fr: string; en: string }[] = [
  { id: "stack", fr: "stack", en: "stack" },
  { id: "services", fr: "services", en: "services" },
  { id: "about", fr: "a-propos", en: "about" },
  { id: "projects", fr: "projets", en: "projects" },
  { id: "experience", fr: "parcours", en: "experience" },
]

export function sectionPath(id: SectionId, language: Language) {
  const section = sections.find((s) => s.id === id)!
  return `~/${section[language]}`
}

/** Retrouve une section depuis son nom dans l'une ou l'autre langue. */
export function findSection(name: string) {
  const clean = name.replace(/^~?\/?/, "").replace(/\/$/, "").toLowerCase()
  return sections.find((s) => s.id === clean || s.fr === clean || s.en === clean)
}
