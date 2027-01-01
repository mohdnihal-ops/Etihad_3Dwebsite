import { useEffect, useRef } from 'react'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { TERMINAL_METRICS } from '@/features/home/data/homeData'
import { gsap, MOTION_EASE } from '@/lib/gsap'

export function TerminalLoungeSection() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('[data-terminal-reveal]', {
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
      id="terminals"
      ref={sectionRef}
      className="relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Airport Architecture"
          title="Terminals built for stillness, not queues."
          description="Daylit limestone concourses, frictionless biometric transit, and quiet departure sanctuaries steps from your gate."
          align="center"
        />

        {/* Framed Architectural Terminal Image + Floating Frosted Metric Cards */}
        <div
          data-terminal-reveal
          className="mt-12 relative rounded-[32px] overflow-hidden shadow-[0_30px_80px_-20px_rgba(15,23,42,0.18)] border border-white/80"
        >
          <img
            src="/images/terminal-lounge.jpg"
            alt="Minimalist sunlit international airport departure terminal with floor-to-ceiling glass and parked aircraft"
            className="h-[440px] sm:h-[540px] w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(15,23,42,0.02) 35%, rgba(15,23,42,0.48) 100%)',
            }}
          />

          {/* Floating Glass Metrics Grid */}
          <div className="relative sm:absolute sm:bottom-6 sm:inset-x-6 p-4 sm:p-0 bg-slate-900/40 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {TERMINAL_METRICS.map((metric) => (
                <GlassCard
                  key={metric.label}
                  variant="strong"
                  className="p-4 sm:p-5"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0071e3]">
                    {metric.label}
                  </span>
                  <p className="mt-1.5 text-2xl sm:text-[28px] font-semibold tracking-tight text-slate-900 tabular-nums">
                    {metric.value}
                  </p>
                  <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600">
                    {metric.detail}
                  </p>
                </GlassCard>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
