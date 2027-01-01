import { useEffect, useRef, useState } from 'react'
import { Check, Sparkles } from 'lucide-react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { CABIN_SPECS } from '@/features/home/data/homeData'
import { gsap, MOTION_EASE } from '@/lib/gsap'
import type { CabinClass } from '@/types/flight'

export function FleetExperienceSection() {
  const [selectedCabin, setSelectedCabin] = useState<CabinClass>('first')
  const sectionRef = useRef<HTMLElement>(null)
  const activeSpec =
    CABIN_SPECS.find((item) => item.id === selectedCabin) ?? CABIN_SPECS[0]

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('[data-cabin-reveal]', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: MOTION_EASE,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 78%',
          once: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      id="cabins"
      ref={sectionRef}
      className="relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <SectionHeader
            eyebrow="Onboard Architecture"
            title="Four cabins. One serene design language."
            description="Crafted with brushed anodized aluminum, acoustic textiles, and natural circadian illumination across every row."
          />

          {/* Glass Segmented Cabin Switcher */}
          <div
            role="tablist"
            aria-label="Cabin classes"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-full glass-surface p-1.5 self-start md:self-auto"
          >
            {CABIN_SPECS.map((spec) => {
              const isActive = spec.id === selectedCabin
              return (
                <button
                  key={spec.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCabin(spec.id)}
                  className={`px-4 py-2 rounded-full text-[13px] font-medium transition-all duration-300 cursor-pointer ${
                    isActive
                      ? 'bg-[#0071e3] text-white shadow-[0_6px_18px_-4px_rgba(0,113,227,0.45)]'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-white/60'
                  }`}
                >
                  {spec.title.replace('Meridian ', '')}
                </button>
              )
            })}
          </div>
        </div>

        {/* Showcase Panel */}
        <GlassCard
          data-cabin-reveal
          variant="strong"
          className="mt-10 overflow-hidden p-3 sm:p-4"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Photorealistic Cabin / Aircraft Visual */}
            <div className="lg:col-span-7 relative min-h-[320px] sm:min-h-[440px] rounded-[20px] overflow-hidden">
              <img
                key={activeSpec.imageUrl}
                src={activeSpec.imageUrl}
                alt={activeSpec.title}
                className="h-full w-full object-cover transition-opacity duration-500"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(15,23,42,0.02) 55%, rgba(15,23,42,0.52) 100%)',
                }}
              />
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-md px-3.5 py-1.5 text-[12px] font-medium text-slate-900">
                  <Sparkles className="h-3.5 w-3.5 text-[#0071e3]" />
                  {activeSpec.aircraft}
                </span>
                <span className="rounded-full bg-slate-900/65 backdrop-blur-md border border-white/20 px-3.5 py-1.5 text-[12px] font-medium text-white tabular-nums">
                  {activeSpec.configuration}
                </span>
              </div>
            </div>

            {/* Technical & Luxury Specifications */}
            <div className="lg:col-span-5 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0071e3]">
                  Cabin Specification
                </span>
                <h3 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-slate-900">
                  {activeSpec.title}
                </h3>
                <p className="mt-2 text-[15.5px] leading-relaxed text-slate-600">
                  {activeSpec.subtitle}
                </p>

                {/* Metrics Strip */}
                <div className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-[16px] bg-white/80 border border-slate-200/70 p-3.5">
                    <span className="block text-[11px] uppercase tracking-[0.1em] text-slate-400">
                      Seat Space
                    </span>
                    <span className="mt-1 block text-[17px] font-semibold text-slate-900 tabular-nums">
                      {activeSpec.pitch}
                    </span>
                  </div>
                  <div className="rounded-[16px] bg-white/80 border border-slate-200/70 p-3.5">
                    <span className="block text-[11px] uppercase tracking-[0.1em] text-slate-400">
                      Layout
                    </span>
                    <span className="mt-1 block text-[17px] font-semibold text-slate-900 tabular-nums">
                      {activeSpec.configuration.split(' ')[0]}
                    </span>
                  </div>
                </div>

                {/* Highlights */}
                <ul className="mt-6 space-y-3">
                  {activeSpec.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-[14.5px] text-slate-700"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-[#0071e3]">
                        <Check className="h-3 w-3" />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-5 border-t border-slate-200/75 flex items-center justify-between text-[13px] text-slate-500">
                <span>Available on all flagship routes</span>
                <a
                  href="#book"
                  className="font-semibold text-[#0071e3] hover:underline"
                >
                  Check Availability →
                </a>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  )
}
