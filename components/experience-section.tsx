"use client"

import { FileText } from "lucide-react"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { useLanguage } from "@/contexts/language-context"
import { SectionPath } from "@/components/section-path"
import { siteConfig } from "@/lib/site"

export function ExperienceSection() {
  const { t, language } = useLanguage()

  const experiences = [
    {
      period: t("experience.exp1Period"),
      title: t("experience.exp1Title"),
      description: t("experience.exp1Desc"),
      icon: "/images/agency.png",
    },
    {
      period: t("experience.exp2Period"),
      title: t("experience.exp2Title"),
      description: t("experience.exp2Desc"),
      icon: "/images/company.png",
    },
    {
      period: t("experience.exp3Period"),
      title: t("experience.exp3Title"),
      description: t("experience.exp3Desc"),
      icon: "/images/busines.png",
    },
    {
      period: t("experience.exp4Period"),
      title: t("experience.exp4Title"),
      description: t("experience.exp4Desc"),
      icon: "/images/startup.png",
    },
  ]

  return (
    <section id="experience" className="bg-black py-16 md:py-24 scroll-mt-28">
      <div className="container mx-auto px-4">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-start">
          <div className="text-white pt-0 md:pt-12 md:sticky md:top-12 self-start">
            <SectionPath id="experience" tone="light" />
            <h2 className="text-3xl md:text-4xl lg:text-6xl font-bold mb-6 md:mb-8 leading-[1.3]">
              {t("experience.title")}{" "}
              <span className="bg-[#6366F1] text-white px-3 py-1 inline-block">{t("experience.titleHighlight")}</span>
            </h2>
            <p className="text-gray-400 mb-8 md:mb-10 leading-relaxed text-base md:text-lg">
              {t("experience.description")}
            </p>
            {/* A real anchor rather than a scripted click: right-click "save as",
                middle-click and keyboard activation all work, and it survives a
                JavaScript failure. */}
            <Button
              asChild
              className="bg-white text-black hover:bg-gray-50 rounded-lg py-5 px-8 md:py-5.5 md:px-15.5 text-base md:text-lg font-semibold h-auto w-full sm:w-auto sm:min-w-60"
            >
              <a
                href={siteConfig.cv[language]}
                download={`CV-KPOSSILANDE-Geovic-${language.toUpperCase()}.pdf`}
              >
                <FileText className="w-5 h-5" />
                {t("experience.cta")}
              </a>
            </Button>
          </div>

          <div className="space-y-6">
            {experiences.map((exp, index) => (
              <div key={index} className="bg-white border-4 border-black rounded-3xl min-h-55 md:min-h-60">
                <div className="flex items-center justify-between mb-4 md:mb-6 pt-6 md:pt-8 px-6 md:px-8">
                  <div className="text-base md:text-[22px] leading-tight md:leading-8.5 font-bold text-[#0B0B0B]">
                    {exp.period}
                  </div>
                  <div className="rounded-full border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                    <Image
                      src={exp.icon || "/placeholder.svg"}
                      alt={exp.title}
                      width={48}
                      height={48}
                      className="w-10 h-10 md:w-12 md:h-12 shrink-0 rounded-full"
                    />
                  </div>
                </div>

                <div className="border-t-[3px] border-black mb-4 md:mb-6"></div>

                <div className="px-6 md:px-8 pb-6 md:pb-8">
                  <h3 className="text-xl md:text-[28px] leading-tight md:leading-10 font-bold text-[#0B0B0B] mb-2 md:mb-3">
                    {exp.title}
                  </h3>
                  <p className="text-[#393939] text-base md:text-[20px] leading-relaxed md:leading-8">
                    {exp.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
