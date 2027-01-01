import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Clock, Plane } from 'lucide-react'
import { MeridianGlobeCanvas } from '@/components/three/MeridianGlobeCanvas'
import { GlassCard } from '@/components/ui/GlassCard'
import { SectionHeader } from '@/components/ui/SectionHeader'
import { FEATURED_ROUTES } from '@/features/home/data/homeData'
import { gsap, MOTION_EASE } from '@/lib/gsap'

export function DestinationsSection() {
  const [activeIndex, setActiveIndex] = useState(0)
  const sectionRef = useRef<HTMLElement>(null)
  const activeRoute = FEATURED_ROUTES[activeIndex]

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('[data-dest-reveal]', {
        y: 30,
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
      id="destinations"
      ref={sectionRef}
      className="relative py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <SectionHeader
            eyebrow="Global Network"
            title="Precision corridors across four continents."
            description="Select any flagship route below to inspect its geodesic flight corridor and current seasonal fares."
          />
          <p className="text-[13px] font-medium text-slate-500">
            Drag globe to inspect hubs · Live geodesic arcs
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Interactive 3D Globe + Active Route Preview */}
          <GlassCard
            data-dest-reveal
            variant="medium"
            className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between overflow-hidden relative"
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Selected Corridor
                </span>
                <div className="mt-1 flex items-center gap-2 text-[22px] font-semibold tracking-tight text-slate-900">
                  <span>{activeRoute.originCode}</span>
                  <span className="text-[#0071e3]">→</span>
                  <span>{activeRoute.destinationCode}</span>
                  <span className="ml-2 text-[14px] font-normal text-slate-500">
                    {activeRoute.destinationCity}
                  </span>
                </div>
              </div>
              <span className="rounded-full bg-white/85 border border-white px-3 py-1 text-[12px] font-medium text-slate-700 tabular-nums">
                {activeRoute.frequency}
              </span>
            </div>

            <MeridianGlobeCanvas activeRouteIndex={activeIndex} />

            {/* Photorealistic Destination Thumbnail Overlay */}
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-4 items-center rounded-[18px] bg-white/75 border border-white/90 p-3">
              <img
                src={activeRoute.imageUrl}
                alt={`${activeRoute.destinationCity} aerial view`}
                className="h-24 w-full rounded-[12px] object-cover"
              />
              <div className="flex items-center justify-between gap-4 pr-2">
                <div>
                  <p className="text-[15px] font-semibold text-slate-900">
                    {activeRoute.originCity} to {activeRoute.destinationCity}
                  </p>
                  <p className="mt-0.5 text-[13px] text-slate-500">
                    {activeRoute.aircraft} · {activeRoute.cabinHighlight}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="block text-[11px] uppercase tracking-[0.08em] text-slate-400">
                    From
                  </span>
                  <span className="text-[20px] font-semibold tracking-tight text-slate-900 tabular-nums">
                    ${activeRoute.startingFareUsd}
                  </span>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Right: Curated Route Cards */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FEATURED_ROUTES.map((route, idx) => {
              const isActive = idx === activeIndex
              return (
                <button
                  key={route.id}
                  type="button"
                  data-dest-reveal
                  onClick={() => setActiveIndex(idx)}
                  className={`group text-left rounded-[24px] overflow-hidden transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer border ${
                    isActive
                      ? 'glass-surface-strong ring-2 ring-[#0071e3]/35 border-white shadow-[0_24px_54px_-14px_rgba(0,113,227,0.2)] -translate-y-0.5'
                      : 'glass-surface hover:bg-white/85 border-white/75 hover:-translate-y-0.5'
                  }`}
                >
                  <div className="relative h-44 w-full overflow-hidden">
                    <img
                      src={route.imageUrl}
                      alt={`${route.destinationCity}, ${route.country}`}
                      className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(15,23,42,0.05) 35%, rgba(15,23,42,0.58) 100%)',
                      }}
                    />
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                      <span className="rounded-full bg-white/80 backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold tracking-[0.08em] text-slate-900 uppercase">
                        {route.originCode} → {route.destinationCode}
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/80 backdrop-blur-md text-slate-900 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                      <p className="text-[19px] font-semibold tracking-tight leading-tight">
                        {route.destinationCity}
                      </p>
                      <p className="text-[12.5px] text-white/85">
                        {route.country}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 flex items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[12.5px] text-slate-600">
                        <Clock className="h-3.5 w-3.5 text-[#0071e3]" />
                        <span className="tabular-nums">{route.duration}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[12px] text-slate-500">
                        <Plane className="h-3 w-3 text-slate-400" />
                        <span>{route.aircraft}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10.5px] uppercase tracking-[0.08em] text-slate-400">
                        Round-trip
                      </span>
                      <span className="text-[18px] font-semibold text-slate-900 tabular-nums">
                        ${route.startingFareUsd}
                      </span>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
