"use client"

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/contexts/language-context"
import { projects, localizeProject, type Language } from "@/lib/projects"
import { stack, resolveItem } from "@/lib/stack"
import { sections, findSection } from "@/lib/sections"
import { siteConfig } from "@/lib/site"
import { useBooted } from "@/components/boot-screen"

type Line = { id: number; kind: "input" | "output" | "error"; content: ReactNode }

const copy = {
  fr: {
    title: "geovic@portfolio: ~",
    inputLabel: "Commande du terminal",
    hint: "tape help",
    whoami: "Géovic, développeur full-stack. Je construis du front au back, et je pense archi avant d'écrire.",
    help: [
      ["ls", "lister les sections"],
      ["cd <section>", "aller à une section"],
      ["projets", "voir mes projets"],
      ["stack", "ma pile technique"],
      ["contact", "m'écrire"],
      ["cv", "télécharger mon CV"],
      ["lang en", "switch to English"],
      ["clear", "vider le terminal"],
    ],
    notFound: (cmd: string) => `commande introuvable : ${cmd}. Tape help.`,
    noSection: (name: string) => `cd : ${name} : dossier introuvable. Tape ls.`,
    sudo: "Permission refusée. Bien essayé 😄",
    opening: (what: string) => `ouverture de ${what}…`,
    cvReady: "CV en cours de téléchargement.",
    langDone: "Langue : français.",
    projectsMore: "→ cd projets, ou /portfolio pour tout voir.",
  },
  en: {
    title: "geovic@portfolio: ~",
    inputLabel: "Terminal command",
    hint: "type help",
    whoami: "Géovic, full-stack developer. I build from front to back, and think architecture before writing code.",
    help: [
      ["ls", "list the sections"],
      ["cd <section>", "jump to a section"],
      ["projects", "see my projects"],
      ["stack", "my tech stack"],
      ["contact", "get in touch"],
      ["cv", "download my resume"],
      ["lang fr", "passer en français"],
      ["clear", "clear the terminal"],
    ],
    notFound: (cmd: string) => `command not found: ${cmd}. Type help.`,
    noSection: (name: string) => `cd: ${name}: no such directory. Type ls.`,
    sudo: "Permission denied. Nice try 😄",
    opening: (what: string) => `opening ${what}…`,
    cvReady: "Resume download started.",
    langDone: "Language: English.",
    projectsMore: "→ cd projects, or /portfolio to see everything.",
  },
} satisfies Record<Language, unknown>

// La séquence jouée à l'arrivée : on montre le terminal en action avant de
// laisser la main au visiteur.
const BOOT_COMMANDS = ["whoami", "ls"]

function isNearBlack(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return ((n >> 16) & 255) + ((n >> 8) & 255) + (n & 255) < 120
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/**
 * Un vrai petit terminal : il se présente tout seul (whoami, ls), puis le
 * visiteur peut taper des commandes ou cliquer sur les dossiers listés.
 */
export function HeroTerminal({ className = "" }: { className?: string }) {
  const { language, setLanguage } = useLanguage()
  const router = useRouter()
  const booted = useBooted()
  const t = copy[language]

  const [lines, setLines] = useState<Line[]>([])
  const [value, setValue] = useState("")
  const [booting, setBooting] = useState(true)
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)

  const nextId = useRef(0)
  const bodyRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const push = (kind: Line["kind"], content: ReactNode) =>
    setLines((prev) => [...prev, { id: nextId.current++, kind, content }])

  const goToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" })
  }

  const folderList = (lang: Language) => (
    <span className="flex flex-wrap gap-x-4 gap-y-1">
      {sections.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => run(`cd ${s[lang]}`)}
          className="text-[#8AB8FF] font-bold hover:underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-[#FFC224] rounded-sm cursor-pointer"
        >
          {s[lang]}/
        </button>
      ))}
    </span>
  )

  // `lang` permet à `lang en` de répondre directement dans la nouvelle langue.
  function execute(raw: string, lang: Language = language) {
    const c = copy[lang]
    const [cmd = "", ...args] = raw.trim().split(/\s+/)
    const arg = args.join(" ")

    switch (cmd.toLowerCase()) {
      case "":
        return
      case "help":
        push(
          "output",
          <span className="grid grid-cols-[auto_1fr] gap-x-4">
            {c.help.map(([name, desc]) => (
              <span key={name} className="contents">
                <span className="text-[#FFC224]">{name}</span>
                <span className="text-white/70">{desc}</span>
              </span>
            ))}
          </span>,
        )
        return
      case "whoami":
        push("output", c.whoami)
        return
      case "ls":
        push("output", folderList(lang))
        return
      case "cd": {
        if (!arg || arg === "~" || arg === "/") {
          window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" })
          return
        }
        const section = findSection(arg)
        if (!section) {
          push("error", c.noSection(arg))
          return
        }
        goToSection(section.id)
        return
      }
      case "projets":
      case "projects":
        push(
          "output",
          <span className="flex flex-col">
            {projects.map((p) => {
              const project = localizeProject(p, lang)
              return (
                <span key={p.slug}>
                  <span className="text-[#FFC224]">▸</span> {project.title}{" "}
                  <span className="text-white/50">[{p.technologies.slice(0, 3).join(", ")}]</span>
                </span>
              )
            })}
            <span className="text-white/50">{c.projectsMore}</span>
          </span>,
        )
        return
      case "stack":
        push(
          "output",
          <span className="grid grid-cols-[auto_1fr] gap-x-3">
            {stack.map((layer) => (
              <span key={layer.id} className="contents">
                {/* Une couche noire disparaîtrait sur le fond du terminal. */}
                <span className="font-bold" style={{ color: isNearBlack(layer.accent) ? "#FFFFFF" : layer.accent }}>
                  {lang === "fr" ? layer.labelFr : layer.labelEn}
                </span>
                <span className="text-white/80">{layer.items.map((i) => resolveItem(i, lang)).join(", ")}</span>
              </span>
            ))}
          </span>,
        )
        return
      case "contact":
        push("output", c.opening("/contact"))
        router.push("/contact")
        return
      case "portfolio":
        push("output", c.opening("/portfolio"))
        router.push("/portfolio")
        return
      case "cv": {
        const link = document.createElement("a")
        link.href = siteConfig.cv[lang]
        link.download = `CV-KPOSSILANDE-Geovic-${lang.toUpperCase()}.pdf`
        link.click()
        push("output", c.cvReady)
        return
      }
      case "lang": {
        const next = arg.toLowerCase()
        if (next !== "fr" && next !== "en") {
          push("error", "lang fr | lang en")
          return
        }
        setLanguage(next)
        push("output", copy[next].langDone)
        return
      }
      case "clear":
        setLines([])
        return
      case "sudo":
        push("error", c.sudo)
        return
      default:
        push("error", c.notFound(cmd))
    }
  }

  function run(raw: string) {
    push("input", raw)
    execute(raw)
    if (raw.trim()) setHistory((prev) => [...prev, raw])
    setHistoryIndex(-1)
  }

  // Démarrage : chaque commande est tapée lettre par lettre, puis exécutée.
  // Attend que l'écran de démarrage du site soit parti, pour être vu.
  useEffect(() => {
    if (!booted) return
    if (prefersReducedMotion()) {
      BOOT_COMMANDS.forEach((cmd) => {
        push("input", cmd)
        execute(cmd)
      })
      setBooting(false)
      return
    }

    const timers: ReturnType<typeof setTimeout>[] = []
    let at = 400
    BOOT_COMMANDS.forEach((cmd) => {
      for (let i = 1; i <= cmd.length; i++) {
        timers.push(setTimeout(() => setValue(cmd.slice(0, i)), at))
        at += 90
      }
      at += 250
      timers.push(
        setTimeout(() => {
          setValue("")
          push("input", cmd)
          execute(cmd)
        }, at),
      )
      at += 700
    })
    timers.push(setTimeout(() => setBooting(false), at))
    return () => timers.forEach(clearTimeout)
    // La séquence ne se joue qu'une fois, quand le site a fini de démarrer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booted])

  // Garde la dernière ligne visible, comme un vrai terminal.
  useEffect(() => {
    const body = bodyRef.current
    if (body) body.scrollTop = body.scrollHeight
  }, [lines])

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (booting) return
    run(value)
    setValue("")
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp" && history.length) {
      event.preventDefault()
      const index = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1)
      setHistoryIndex(index)
      setValue(history[index])
    } else if (event.key === "ArrowDown" && historyIndex !== -1) {
      event.preventDefault()
      const index = historyIndex + 1
      if (index >= history.length) {
        setHistoryIndex(-1)
        setValue("")
      } else {
        setHistoryIndex(index)
        setValue(history[index])
      }
    }
  }

  return (
    <div
      className={`w-full bg-[#0B0B0B] border-[3px] md:border-4 border-black rounded-2xl overflow-hidden shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] font-mono text-[12.5px] md:text-[13px] leading-relaxed ${className}`}
      onClick={() => {
        // Un clic n'importe où dans le terminal donne le focus à la saisie,
        // sauf si le visiteur est en train de sélectionner du texte.
        if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true })
      }}
    >
      <div className="flex items-center gap-2 px-3 py-2 bg-[#FFC224] border-b-[3px] border-black">
        <span className="w-3 h-3 rounded-full bg-[#FF4A60] border-2 border-black" />
        <span className="w-3 h-3 rounded-full bg-[#2F81F7] border-2 border-black" />
        <span className="w-3 h-3 rounded-full bg-white border-2 border-black" />
        <span className="ml-2 text-black font-bold text-xs truncate">{t.title}</span>
      </div>

      <div ref={bodyRef} className="h-52 md:h-56 overflow-y-auto px-4 py-3 text-white [scrollbar-width:thin] [scrollbar-color:#4a4a4a_transparent]" aria-live="polite">
        {lines.map((line) =>
          line.kind === "input" ? (
            <div key={line.id} className="whitespace-pre-wrap break-words">
              <span className="text-[#FFC224] font-bold select-none">❯ </span>
              {line.content}
            </div>
          ) : (
            <div
              key={line.id}
              className={`whitespace-pre-wrap break-words mb-1.5 ${line.kind === "error" ? "text-[#FF6B7A]" : "text-white/85"}`}
            >
              {line.content}
            </div>
          ),
        )}

        <form onSubmit={onSubmit} className="flex items-center">
          <label htmlFor="hero-terminal-input" className="sr-only">
            {t.inputLabel}
          </label>
          <span className="text-[#FFC224] font-bold select-none" aria-hidden="true">
            ❯&nbsp;
          </span>
          <input
            ref={inputRef}
            id="hero-terminal-input"
            value={value}
            onChange={(e) => !booting && setValue(e.target.value)}
            onKeyDown={onKeyDown}
            readOnly={booting}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="go"
            placeholder={booting ? "" : t.hint}
            className="flex-1 min-w-0 bg-transparent text-white text-base md:text-[13px] placeholder:text-white/35 outline-none caret-[#FFC224]"
          />
        </form>
      </div>
    </div>
  )
}
