import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { ArrowLeft, ChevronDown, ChevronUp, Compass } from 'lucide-react'
import * as THREE from 'three'
import { getCabinModelAsset } from '@/features/cabin3d/cabinModelAsset'
import { EconomyCabin } from '@/features/cabin3d/components/EconomyCabin'
import {
  BusinessStudioCabin,
  BusinessStudioLighting,
} from '@/features/cabin3d/components/BusinessStudioCabin'
import {
  PremiumEconomyCabin,
  PremiumEconomyLighting,
} from '@/features/cabin3d/components/PremiumEconomyCabin'
import { CabinCameraRig } from '@/features/cabin3d/components/CabinCameraRig'
import { FloatingSeatInfoCard } from '@/features/cabin3d/components/FloatingSeatInfoCard'
import { WindowLightGlow } from '@/features/cabin3d/components/WindowLightGlow'
import {
  BUSINESS_BED_FOCUS_VIEW,
  getCabinLayoutConfig,
  getSeatWorldPosition,
  getSeatYaw,
  getSeatedCameraPosition,
  getSeatedPitch,
  type SeatPose,
} from '@/features/cabin3d/cabinLayout'
import {
  CABIN_SECTIONS,
  getSeatMetadata,
  isSeatInSection,
  type SeatControl,
} from '@/features/hero/data/seatHeroData'
import { gsap, MOTION_EASE } from '@/lib/gsap'

interface ImmersiveCabinExperienceProps {
  activeSection: 1 | 2 | 3
  passengers: number
  selectedSeats: string[]
  onSelectSection: (section: 1 | 2 | 3) => void
  onToggleSeat: (seatId: string) => void
  onClose: () => void
  control?: SeatControl
}

export function ImmersiveCabinExperience({
  activeSection,
  passengers,
  selectedSeats,
  onSelectSection,
  onToggleSeat,
  onClose,
  control,
}: ImmersiveCabinExperienceProps) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const activeSectionConfig =
    CABIN_SECTIONS.find((s) => s.sectionNumber === activeSection) ??
    CABIN_SECTIONS[0]
  const cabinClass = activeSectionConfig.cabinClass
  const isEconomy = cabinClass === 'economy'
  const cabinModelAsset = getCabinModelAsset(cabinClass)
  const layoutConfig = getCabinLayoutConfig(cabinClass)

  const businessBookedSet = useMemo(
    () => new Set(CABIN_SECTIONS[0].bookedIds),
    [],
  )
  const premiumBookedSet = useMemo(
    () => new Set(CABIN_SECTIONS[1].bookedIds),
    [],
  )
  const economyBookedSet = useMemo(
    () => new Set(CABIN_SECTIONS[2].bookedIds),
    [],
  )

  const initialValidSeat = selectedSeats.find((id) =>
    isSeatInSection(id, activeSection),
  )
  const [inspectedSeatId, setInspectedSeatId] = useState<string | null>(
    () => initialValidSeat ?? (cabinClass === 'business' ? '4D' : null),
  )
  const [focusTarget, setFocusTarget] = useState<[number, number, number] | null>(
    () =>
      initialValidSeat
        ? getSeatWorldPosition(initialValidSeat, cabinClass)
        : null,
  )
  const [seatedSeatId, setSeatedSeatId] = useState<string | null>(null)
  // Position of the inspected seat; every other seat stays upright
  const [seatPose, setSeatPose] = useState<SeatPose>('Upright')
  const [walkState, setWalkState] = useState<{
    signal: number
    direction: -1 | 0 | 1
  }>({ signal: 0, direction: 0 })

  const seatedPosition = useMemo(
    () =>
      seatedSeatId
        ? getSeatedCameraPosition(seatedSeatId, cabinClass, seatPose)
        : null,
    [seatedSeatId, cabinClass, seatPose],
  )

  const inspectedDetails = useMemo(
    () =>
      inspectedSeatId ? getSeatMetadata(inspectedSeatId, activeSection) : null,
    [inspectedSeatId, activeSection],
  )

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        overlayRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.45, ease: MOTION_EASE },
      )
      gsap.from('[data-cabin-hud]', {
        y: 16,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        delay: 0.1,
        ease: MOTION_EASE,
        clearProps: 'transform',
      })
    }, overlayRef)

    return () => {
      ctx.revert()
      document.body.style.cursor = 'auto'
    }
  }, [])

  const handleCloseWithTransition = () => {
    if (!overlayRef.current) {
      onClose()
      return
    }
    gsap.to(overlayRef.current, {
      opacity: 0,
      duration: 0.3,
      ease: 'power2.in',
      onComplete: onClose,
    })
  }

  const handleInspectSeat = (seatId: string, targetSection?: 1 | 2 | 3) => {
    setSeatedSeatId(null)
    setInspectedSeatId(seatId)
    if (seatId !== inspectedSeatId) setSeatPose('Upright')
    const nextSection = targetSection ?? activeSection
    const targetConfig =
      CABIN_SECTIONS.find((s) => s.sectionNumber === nextSection) ??
      activeSectionConfig
    setFocusTarget(getSeatWorldPosition(seatId, targetConfig.cabinClass))

    if (targetSection && targetSection !== activeSection) {
      onSelectSection(targetSection)
    } else if (!targetSection && !cabinModelAsset.isDedicatedModel) {
      const meta = getSeatMetadata(seatId)
      if (meta.sectionNumber !== activeSection) {
        onSelectSection(meta.sectionNumber)
      }
    }
  }

  const handleToggleSit = (seatId: string) => {
    setSeatedSeatId((prev) => (prev === seatId ? null : seatId))
  }

  const handleChangeSeatPose = (pose: SeatPose) => {
    setSeatPose(pose)
    // Bring the seat into view so the movement is visible from the aisle
    if (inspectedSeatId && !seatedSeatId) {
      setFocusTarget(getSeatWorldPosition(inspectedSeatId, cabinClass))
    }
  }

  const handleStepWalk = (direction: -1 | 1) => {
    setSeatedSeatId(null)
    setFocusTarget(null)
    setWalkState((prev) => ({ signal: prev.signal + 1, direction }))
  }

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-[#c5ccd6]/85 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label="Immersive 3D Aircraft Cabin Experience"
    >
      {/* Full-Viewport First-Person 3D GLB Cabin Canvas */}
      <div className="absolute inset-0 z-0">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ fov: 56, near: 0.08, far: 60 }}
          gl={{
            antialias: true,
            alpha: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.74,
          }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0)
            gl.toneMappingExposure = 0.74
          }}
        >
          {cabinClass === 'business' ? (
            <BusinessStudioLighting />
          ) : (
            <PremiumEconomyLighting />
          )}

          <WindowLightGlow cabinClass={cabinClass} />

          <Suspense fallback={null}>
            {isEconomy ? (
              <EconomyCabin
                modelUrl={cabinModelAsset.url}
                rotationY={cabinModelAsset.rotationY}
                bookedSeatIds={economyBookedSet}
                selectedSeats={selectedSeats}
                inspectedSeatId={inspectedSeatId}
                seatPose={seatPose === 'Bed' ? 'Upright' : seatPose}
                onInspectSeat={(seatId) => handleInspectSeat(seatId)}
              />
            ) : cabinClass === 'premium' ? (
              <PremiumEconomyCabin
                modelUrl={cabinModelAsset.url}
                rotationY={cabinModelAsset.rotationY}
                bookedSeatIds={premiumBookedSet}
                selectedSeats={selectedSeats}
                inspectedSeatId={inspectedSeatId}
                seatPose={seatPose === 'Bed' ? 'Upright' : seatPose}
                onInspectSeat={(seatId) => handleInspectSeat(seatId)}
              />
            ) : (
              <BusinessStudioCabin
                modelUrl={cabinModelAsset.url}
                rotationY={cabinModelAsset.rotationY}
                bookedSeatIds={businessBookedSet}
                selectedSeats={selectedSeats}
                inspectedSeatId={inspectedSeatId}
                seatPoses={
                  inspectedSeatId && seatPose !== 'Tray'
                    ? { [inspectedSeatId]: seatPose }
                    : undefined
                }
                onInspectSeat={(seatId) => handleInspectSeat(seatId)}
              />
            )}
          </Suspense>

          <CabinCameraRig
            activeSection={activeSection}
            snapKey={cabinClass}
            layoutConfig={layoutConfig}
            walkSignal={walkState.signal}
            walkDirection={walkState.direction}
            focusTarget={focusTarget}
            seatedPosition={seatedPosition}
            seatYaw={getSeatYaw(inspectedSeatId, cabinClass)}
            focusView={
              cabinClass === 'business' && seatPose === 'Bed'
                ? BUSINESS_BED_FOCUS_VIEW
                : undefined
            }
            seatedPitch={getSeatedPitch(cabinClass, seatPose)}
          />
        </Canvas>
      </div>

      {/* Top Frosted-Glass HUD Bar */}
      <div
        data-cabin-hud
        className="relative z-10 px-3 sm:px-8 pt-3 sm:pt-5 flex flex-wrap items-center justify-between gap-2 sm:gap-3 pointer-events-none"
      >
        <div className="flex w-full sm:w-auto items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCloseWithTransition}
            className="pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2 rounded-full studio-glass-pill px-3 sm:px-4 py-1.5 sm:py-2 text-[12px] sm:text-[13px] font-medium text-[#181A1F] hover:bg-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            <span>Back to Seat Map</span>
          </button>

          {/* Compact mobile aisle walk controls tucked into top-right so 3D view stays clear */}
          <div className="pointer-events-auto sm:hidden inline-flex items-center gap-0.5 rounded-full studio-glass-pill p-0.5">
            <button
              type="button"
              onClick={() => handleStepWalk(-1)}
              aria-label="Walk forward along cabin aisle"
              className="h-7 px-2.5 rounded-full hover:bg-white/80 text-[11px] font-medium text-[#181A1F] inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronUp className="h-3 w-3" />
              <span>Forward</span>
            </button>
            <button
              type="button"
              onClick={() => handleStepWalk(1)}
              aria-label="Walk back along cabin aisle"
              className="h-7 px-2.5 rounded-full hover:bg-white/80 text-[11px] font-medium text-[#181A1F] inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronDown className="h-3 w-3" />
              <span>Back</span>
            </button>
          </div>
        </div>

        {/* Section Jump Tabs */}
        <div
          role="tablist"
          aria-label="3D Cabin Sections"
          className="pointer-events-auto inline-flex items-center gap-1 rounded-full studio-glass-pill p-0.5 sm:p-1"
        >
          {(control ? [activeSectionConfig] : CABIN_SECTIONS).map((sec) => {
            const active = sec.sectionNumber === activeSection
            return (
              <button
                key={sec.sectionNumber}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSeatedSeatId(null)
                  setFocusTarget(null)
                  setSeatPose('Upright')
                  if (inspectedSeatId && !isSeatInSection(inspectedSeatId, sec.sectionNumber)) {
                    setInspectedSeatId(null)
                  }
                  onSelectSection(sec.sectionNumber)
                }}
                className={`px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11.5px] sm:text-[12px] font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#181A1F] text-white shadow-sm'
                    : 'text-[#434955] hover:text-[#181A1F]'
                }`}
              >
                {sec.sectionNumber} · {sec.label.split(' ')[0]}
              </button>
            )
          })}
        </div>

        {/* Selected Seat Status Pill */}
        <div className="pointer-events-auto hidden sm:inline-flex items-center gap-2 rounded-full studio-glass-pill px-4 py-2 text-[12.5px] font-medium text-[#181A1F] tabular-nums">
          <span className="h-2 w-2 rounded-full bg-[#2A3945]" />
          <span>
            {selectedSeats.length > 0
              ? `Selected: ${selectedSeats.join(', ')} (${selectedSeats.length}/${passengers})`
              : `Select up to ${passengers} ${passengers === 1 ? 'seat' : 'seats'}`}
          </span>
        </div>
      </div>

      {/* Bottom HUD: Desktop Walk Controls + Compact Floating Glass Seat Details Card */}
      <div
        data-cabin-hud
        className="relative z-10 px-3 sm:px-8 pb-3 sm:pb-7 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-2.5 sm:gap-4 pointer-events-none"
      >
        {/* Desktop Aisle Walk & Look Guidance (mobile uses top-right pill to maximize 3D space) */}
        <div className="pointer-events-auto hidden sm:flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full studio-glass-pill p-1">
            <button
              type="button"
              onClick={() => handleStepWalk(-1)}
              aria-label="Walk forward along cabin aisle"
              className="h-8 px-3 rounded-full hover:bg-white/80 text-[12px] font-medium text-[#181A1F] inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Forward</span>
            </button>
            <button
              type="button"
              onClick={() => handleStepWalk(1)}
              aria-label="Walk back along cabin aisle"
              className="h-8 px-3 rounded-full hover:bg-white/80 text-[12px] font-medium text-[#181A1F] inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Back</span>
            </button>
          </div>

          <span className="hidden md:inline-flex items-center gap-1.5 rounded-full studio-glass-pill px-3.5 py-2 text-[11.5px] font-medium text-[#434955]">
            <Compass className="h-3.5 w-3.5 text-[#2A3945]" />
            {seatedSeatId
              ? `Seated in ${seatedSeatId} · Move mouse or drag to look around · Click Stand to exit`
              : 'Drag to look · Scroll or WASD to walk aisle · Click any available seat'}
          </span>
        </div>

        {/* Floating Frosted-Glass Seat Information Card */}
        {inspectedDetails ? (
          <div className="pointer-events-auto w-full sm:w-auto">
            <FloatingSeatInfoCard
              seat={inspectedDetails}
              isSelected={selectedSeats.includes(inspectedDetails.id)}
              isSeated={seatedSeatId === inspectedDetails.id}
              onSelectSeat={onToggleSeat}
              priceLabel={control?.getPrice(inspectedDetails.id)}
              onToggleSit={handleToggleSit}
              seatPose={seatPose}
              onChangeSeatPose={handleChangeSeatPose}
              onClose={() => {
                setSeatedSeatId(null)
                setInspectedSeatId(null)
                setSeatPose('Upright')
              }}
            />
          </div>
        ) : null}
      </div>
    </div>
  )
}
