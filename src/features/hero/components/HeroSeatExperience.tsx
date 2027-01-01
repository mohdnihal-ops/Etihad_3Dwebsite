import { useEffect, useRef, useState } from 'react'
import { Box, Video } from 'lucide-react'
import { preloadAeroplaneGLBCabin } from '@/features/cabin3d/cabinModelAsset'
import { EtihadStepLoader } from '@/features/booking/components/EtihadStepLoader'
import { ImmersiveCabinExperience } from '@/features/cabin3d/components/ImmersiveCabinExperience'
import { Experience3DCard } from '@/features/hero/components/Experience3DCard'
import { SeatMapPanel } from '@/features/hero/components/SeatMapPanel'
import { SectionSelectorBar } from '@/features/hero/components/SectionSelectorBar'
import {
  CABIN_SECTIONS,
  CLASS_TO_SECTION,
  isSeatInSection,
  type HeroCabinClass,
  type SeatControl,
} from '@/features/hero/data/seatHeroData'
import { gsap, MOTION_EASE } from '@/lib/gsap'

/** A new object each time, so asking for the same cabin twice still works. */
export interface CabinRequest {
  cabin: HeroCabinClass
}

interface HeroSeatExperienceProps {
  request?: CabinRequest | null
  control?: SeatControl
}

export function HeroSeatExperience({ request = null, control }: HeroSeatExperienceProps) {
  const [chosenSection, setActiveSection] = useState<1 | 2 | 3>(
    request ? CLASS_TO_SECTION[request.cabin] : 1,
  )
  const [isCabin3DOpen, setIsCabin3DOpen] = useState(false)
  const [isOpening3D, setIsOpening3D] = useState(false)
  const [localPassengers, setPassengers] = useState(1)
  const [localSeats, setSelectedSeats] = useState<string[]>(['4D'])
  const activeSection = control ? CLASS_TO_SECTION[control.cabin] : chosenSection
  const passengers = control?.seatLimit ?? localPassengers
  const selectedSeats = control?.seats ?? localSeats

  const containerRef = useRef<HTMLElement>(null)
  const aircraftParallaxRef = useRef<HTMLDivElement>(null)

  const activeConfig =
    CABIN_SECTIONS.find((s) => s.sectionNumber === activeSection) ??
    CABIN_SECTIONS[0]

  useEffect(() => {
    const timer = window.setTimeout(() => {
      preloadAeroplaneGLBCabin()
    }, 600)

    const ctx = gsap.context(() => {
      gsap.from('[data-hero-title]', {
        y: 18,
        opacity: 0,
        duration: 0.8,
        ease: MOTION_EASE,
      })

      gsap.from('[data-hero-aircraft]', {
        x: 42,
        scale: 0.97,
        opacity: 0,
        duration: 1.15,
        delay: 0.12,
        ease: MOTION_EASE,
        clearProps: 'transform',
      })

      gsap.from('[data-hero-dock]', {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        delay: 0.25,
        ease: MOTION_EASE,
        clearProps: 'transform',
      })
    }, containerRef)

    return () => {
      window.clearTimeout(timer)
      ctx.revert()
    }
  }, [])

  useEffect(() => {
    const target = aircraftParallaxRef.current
    if (!target || isCabin3DOpen) return

    const xTo = gsap.quickTo(target, 'x', { duration: 0.7, ease: 'power3.out' })
    const yTo = gsap.quickTo(target, 'y', { duration: 0.7, ease: 'power3.out' })

    const handlePointerMove = (e: MouseEvent) => {
      const xNorm = e.clientX / window.innerWidth - 0.5
      const yNorm = e.clientY / window.innerHeight - 0.5
      xTo(xNorm * -14)
      yTo(yNorm * -8)
    }

    window.addEventListener('mousemove', handlePointerMove, { passive: true })
    return () => window.removeEventListener('mousemove', handlePointerMove)
  }, [isCabin3DOpen])

  useEffect(() => {
    if (!isOpening3D) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => setIsOpening3D(false), reduced ? 140 : 520)
    return () => window.clearTimeout(timer)
  }, [isOpening3D])

  const handleOpen3D = () => {
    preloadAeroplaneGLBCabin()
    setIsCabin3DOpen(true)
    setIsOpening3D(true)
  }

  const handleClose3D = () => {
    setIsOpening3D(false)
    setIsCabin3DOpen(false)
  }

  const handleSelectClass = (cabinClass: HeroCabinClass) => {
    handleSelectSection(CLASS_TO_SECTION[cabinClass])
  }

  const handleSelectSection = (section: 1 | 2 | 3) => {
    setActiveSection(section)
    // Seat letters differ per cabin, so drop seats that do not exist in the new one
    setSelectedSeats((prev) => prev.filter((id) => isSeatInSection(id, section)))
  }

  // Show the cabin asked for by a search or a cabin card
  const [handledRequest, setHandledRequest] = useState(request)
  if (request !== handledRequest) {
    setHandledRequest(request)
    if (request) handleSelectClass(request.cabin)
  }

  const handleChangePassengers = (nextCount: number) => {
    setPassengers(nextCount)
    setSelectedSeats((prev) => prev.slice(0, nextCount))
  }

  const handleToggleSeat = (seatId: string) => {
    if (control) {
      control.onToggleSeat(seatId)
      return
    }
    setSelectedSeats((prev) => {
      if (prev.includes(seatId)) {
        return prev.filter((id) => id !== seatId)
      }
      if (prev.length >= passengers) {
        return [...prev.slice(1), seatId]
      }
      return [...prev, seatId]
    })
  }

  return (
    <section
      ref={containerRef}
      className="relative flex-1 flex flex-col justify-between px-4 sm:px-6 lg:px-8 pt-2 pb-4 sm:pb-5"
    >
      <div className="mx-auto w-full max-w-[1620px] flex-1 flex flex-col justify-between gap-2.5">
        {/* Top Title + Left Floating Mode Controls + Aircraft Stage */}
        <div
          className={`relative flex-1 flex flex-col justify-end ${control ? '' : 'min-h-[300px]'} sm:min-h-[360px] lg:min-h-[410px]`}
        >
          {/* Minimal Page Title (floating cleanly at top-left so aircraft spans full stage) */}
          <div data-hero-title className="relative sm:absolute sm:top-0 sm:left-0 z-20 pt-1">
            <h1 className="text-[30px] sm:text-[38px] lg:text-[42px] font-normal tracking-[-0.03em] leading-[1.1] text-[#181A1F]">
              Choose Seats
            </h1>
            <p className="mt-1 text-[13.5px] text-[#434955]">
              Select your preferred cabin section and seat position
            </p>
          </div>

          {/* Left Floating Circular Frosted Controls (matching reference) */}
          <div
            data-hero-dock
            className="hidden sm:flex flex-col gap-2.5 absolute left-0 top-[54%] -translate-y-1/2 z-20"
          >
            <button
              type="button"
              onClick={handleOpen3D}
              title="Enter 3D Cabin"
              aria-label="Enter 3D cabin experience"
              className={`h-10 w-10 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer ${
                isCabin3DOpen
                  ? 'bg-[#181A1F] text-white shadow-lg'
                  : 'studio-glass-pill text-[#181A1F] hover:bg-white'
              }`}
            >
              <Box className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsCabin3DOpen(false)}
              title="Studio Side View"
              aria-label="Studio side profile view"
              className={`h-10 w-10 rounded-full flex items-center justify-center transition-all duration-300 cursor-pointer ${
                !isCabin3DOpen
                  ? 'bg-[#181A1F] text-white shadow-lg'
                  : 'studio-glass-pill text-[#181A1F] hover:bg-white'
              }`}
            >
              <Video className="h-4 w-4" />
            </button>
          </div>

          {/* Centerpiece Aircraft Stage — Dominant 92–95% Hero Width, Grounded on Studio Floor */}
          <div
            data-hero-aircraft
            className="relative w-full flex items-end justify-center sm:justify-end pt-2 sm:pt-4 pb-1 sm:pb-2 overflow-visible"
          >
            <div
              ref={aircraftParallaxRef}
              className="relative w-[97%] sm:w-[93%] lg:w-[94%] aspect-[1265/399] mx-auto sm:ml-auto sm:mr-0 select-none"
            >
              {/* Subtle Studio Floor Reflection directly beneath aircraft */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[99.5%] h-[34%] overflow-hidden opacity-[0.18]"
                style={{
                  maskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.14) 35%, transparent 72%)',
                  WebkitMaskImage:
                    'linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.14) 35%, transparent 72%)',
                }}
              >
                <img
                  src="/images/studio-aircraft-side.png"
                  alt=""
                  className="w-full aspect-[1265/399] -scale-y-100 object-contain blur-[3px]"
                />
              </div>

              {/* Single subtle, light-grey diffused studio contact shadow beneath the parked aircraft */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-[10px] left-[8%] right-[12%] h-[26px] rounded-full"
                style={{
                  background:
                    'radial-gradient(ellipse at 44% 50%, rgba(74,82,96,0.24) 0%, rgba(74,82,96,0.11) 48%, rgba(74,82,96,0) 78%)',
                  filter: 'blur(14px)',
                }}
              />

              {/* Photorealistic Side-Profile Etihad Aircraft (landing gears touch floor at bottom: 0) */}
              <img
                src="/images/studio-aircraft-side.png"
                alt="Side profile of an Etihad Airbus A321neo passenger aircraft parked on a studio floor"
                className="relative z-10 w-full h-full object-contain pointer-events-none"
              />

              {/* Interactive Fuselage Section Beacon */}
              <button
                type="button"
                disabled={control !== undefined}
                onClick={() =>
                  handleSelectSection(
                    activeSection === 3
                      ? 1
                      : ((activeSection + 1) as 1 | 2 | 3),
                  )
                }
                style={{ left: activeConfig.fuselageAnchorX }}
                aria-label={`Active section ${activeConfig.sectionNumber}: ${activeConfig.label}`}
                className="hidden sm:flex z-20 absolute top-[62.5%] -translate-x-1/2 -translate-y-1/2 h-11 w-11 rounded-full studio-glass-dark items-center justify-center text-white shadow-[0_12px_28px_rgba(24,26,31,0.38)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] enabled:hover:scale-110 enabled:cursor-pointer"
              >
                <span className="grid grid-cols-2 gap-1">
                  <span className="h-1 w-1 rounded-full bg-white" />
                  <span className="h-1 w-1 rounded-full bg-white/75" />
                  <span className="h-1 w-1 rounded-full bg-white/75" />
                  <span className="h-1 w-1 rounded-full bg-[#9CB6C9]" />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Lower Section Selector & Seat Booking Dock */}
        <div className="space-y-4 relative z-20">
          <div data-hero-dock>
            <SectionSelectorBar
              activeSection={activeSection}
              onSelectSection={handleSelectSection}
              locked={control !== undefined}
              routeLabel={control?.routeLabel ?? 'Abu Dhabi AUH → LHR · A321neo'}
            />
          </div>

          <div
            data-hero-dock
            className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch"
          >
            {/* Left Dark 3D Experience Card */}
            <div className="lg:col-span-3">
              <Experience3DCard
                is3DActive={isCabin3DOpen}
                onToggle3D={handleOpen3D}
              />
            </div>

            {/* Right Frosted-Glass Seat Selection Matrix */}
            <div className="lg:col-span-9">
              <SeatMapPanel
                activeSection={activeSection}
                passengers={passengers}
                selectedSeats={selectedSeats}
                onSelectClass={handleSelectClass}
                onChangePassengers={handleChangePassengers}
                onToggleSeat={handleToggleSeat}
                control={control}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Immersive First-Person 3D Cabin Experience */}
      {isCabin3DOpen ? (
        <ImmersiveCabinExperience
          activeSection={activeSection}
          passengers={passengers}
          selectedSeats={selectedSeats}
          control={control}
          onSelectSection={handleSelectSection}
          onToggleSeat={handleToggleSeat}
          onClose={handleClose3D}
        />
      ) : null}

      <EtihadStepLoader visible={isOpening3D} label="Loading 3D cabin" />
    </section>
  )
}
