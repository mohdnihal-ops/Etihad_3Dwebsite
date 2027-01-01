import { Armchair, Check, Compass, Maximize2, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { SeatDetails } from '@/features/hero/data/seatHeroData'
import type { SeatPose } from '@/features/cabin3d/cabinLayout'
import { gsap, MOTION_EASE } from '@/lib/gsap'

interface FloatingSeatInfoCardProps {
  seat: SeatDetails
  isSelected: boolean
  isSeated: boolean
  onSelectSeat: (seatId: string) => void
  onToggleSit: (seatId: string) => void
  onClose: () => void
  /** Replaces the cabin fare, for example with the seat fee during a booking */
  priceLabel?: string
  /** Current seat position. Omit for seats that do not move. */
  seatPose?: SeatPose
  onChangeSeatPose?: (pose: SeatPose) => void
}

const SEAT_POSE_LABELS: Record<SeatPose, string> = {
  Upright: 'Upright',
  Recline: 'Recline',
  Bed: 'Flat Bed',
  Tray: 'Tray Table',
}

function getPoseOptions(seat: SeatDetails): SeatPose[] {
  if (seat.cabinClass === 'business') return ['Upright', 'Recline', 'Bed']
  // Trays fold out of the seat ahead, so the front row has none
  return seat.row === 1 ? ['Upright', 'Recline'] : ['Upright', 'Recline', 'Tray']
}

export function FloatingSeatInfoCard({
  seat,
  isSelected,
  isSeated,
  onSelectSeat,
  onToggleSit,
  onClose,
  priceLabel,
  seatPose,
  onChangeSeatPose,
}: FloatingSeatInfoCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!cardRef.current) return
    gsap.fromTo(
      cardRef.current,
      { y: 18, opacity: 0, scale: 0.97 },
      { y: 0, opacity: 1, scale: 1, duration: 0.45, ease: MOTION_EASE },
    )
  }, [seat.id])

  return (
    <div
      ref={cardRef}
      className="w-full sm:w-[340px] rounded-[20px] sm:rounded-[24px] p-3 sm:p-5 border border-white/75 shadow-[0_24px_60px_-16px_rgba(17,24,39,0.24),inset_0_1px_0_rgba(255,255,255,0.85)]"
      style={{
        background: 'rgba(255, 255, 255, 0.72)',
        backdropFilter: 'blur(26px) saturate(160%)',
        WebkitBackdropFilter: 'blur(26px) saturate(160%)',
      }}
      role="dialog"
      aria-label={`Seat ${seat.id} details`}
    >
      {/* Header: Seat Number + Class + Price + Dismiss */}
      <div className="flex items-start justify-between gap-2.5 sm:gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[22px] sm:text-[28px] font-semibold tracking-[-0.03em] leading-none text-[#181A1F] tabular-nums">
              {seat.id}
            </span>
            <span className="rounded-full bg-[#2A3945]/12 border border-[#2A3945]/25 px-2 sm:px-2.5 py-0.5 text-[10.5px] sm:text-[11px] font-semibold text-[#2A3945]">
              {seat.positionLabel}
            </span>
          </div>
          <p className="sm:hidden mt-1 text-[11.5px] font-medium text-[#434955] truncate">
            {seat.seatType} · Row {seat.row} · {seat.legroom}
          </p>
          <p className="hidden sm:block mt-1.5 text-[13.5px] font-medium text-[#434955]">
            {seat.seatType}
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div className="text-right">
            <span className="block text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.08em] text-[#6c7380]">
              {priceLabel ? 'Seat' : 'Fare'}
            </span>
            <span className="text-[15px] sm:text-[19px] font-semibold tracking-tight text-[#181A1F] tabular-nums">
              {priceLabel ?? `$${seat.priceUsd}`}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close seat details"
            className="h-6 w-6 sm:h-7 sm:w-7 rounded-full bg-white/70 hover:bg-white border border-white/80 flex items-center justify-center text-[#434955] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Desktop Specs Grid: hidden on narrow mobile to keep 3D cabin unobstructed */}
      <div className="hidden sm:grid sm:mt-4 sm:grid-cols-2 sm:gap-2.5">
        <div className="rounded-[14px] bg-white/60 border border-white/80 px-3 py-2.5">
          <span className="flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6c7380]">
            <Compass className="h-3 w-3 text-[#2A3945]" />
            Position
          </span>
          <span className="mt-0.5 block text-[13px] font-medium text-[#181A1F]">
            {seat.positionLabel} · Row {seat.row}
          </span>
        </div>

        <div className="rounded-[14px] bg-white/60 border border-white/80 px-3 py-2.5">
          <span className="flex items-center gap-1 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#6c7380]">
            <Maximize2 className="h-3 w-3 text-[#2A3945]" />
            Legroom
          </span>
          <span className="mt-0.5 block text-[13px] font-medium text-[#181A1F] truncate">
            {seat.legroom}
          </span>
        </div>
      </div>

      {seatPose ? (
        <div
          role="group"
          aria-label="Seat position"
          className="mt-2 sm:mt-3 grid grid-flow-col auto-cols-fr gap-1 rounded-full bg-white/50 border border-white/80 p-0.5 sm:p-1"
        >
          {getPoseOptions(seat).map((pose) => (
            <button
              key={pose}
              type="button"
              aria-pressed={seatPose === pose}
              onClick={() => onChangeSeatPose?.(pose)}
              className={`h-7 sm:h-8 rounded-full text-[11px] sm:text-[12px] font-medium transition-colors cursor-pointer ${
                seatPose === pose
                  ? 'bg-[#181A1F] text-white shadow-sm'
                  : 'text-[#434955] hover:bg-white/80 hover:text-[#181A1F]'
              }`}
            >
              {SEAT_POSE_LABELS[pose]}
            </button>
          ))}
        </div>
      ) : null}

      {/* Primary Actions: Select Seat + Compact Sit-in-Seat View Button */}
      <div className="mt-2 sm:mt-4 flex items-center gap-2">
        <button
          type="button"
          disabled={seat.isBooked}
          onClick={() => onSelectSeat(seat.id)}
          className={`flex-1 h-9 sm:h-11 px-3.5 sm:px-4 rounded-full text-[12.5px] sm:text-[13px] font-medium flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
            isSelected
              ? 'bg-[#141D24] text-white shadow-[0_10px_24px_-8px_rgba(20,29,36,0.45)] hover:bg-[#1F2B35]'
              : 'bg-[#2A3945] text-white shadow-[0_10px_24px_-8px_rgba(42,57,69,0.5)] hover:bg-[#1F2B35]'
          }`}
        >
          {isSelected ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Selected · Deselect</span>
            </>
          ) : (
            <span>Select Seat {seat.id}</span>
          )}
        </button>

        <button
          type="button"
          disabled={seat.isBooked}
          onClick={() => onToggleSit(seat.id)}
          title={isSeated ? 'Stand up into aisle' : `Sit in seat ${seat.id}`}
          aria-pressed={isSeated}
          className={`h-9 sm:h-11 px-3 sm:px-3.5 shrink-0 rounded-full text-[12px] sm:text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 border transition-all duration-200 cursor-pointer ${
            isSeated
              ? 'bg-[#2A3945] text-white border-[#3F5566] shadow-[0_8px_18px_-6px_rgba(42,57,69,0.5)] hover:bg-[#1F2B35]'
              : 'bg-white/75 hover:bg-white text-[#181A1F] border-white/90 shadow-sm'
          }`}
        >
          <Armchair className="h-3.5 w-3.5 shrink-0" />
          <span>{isSeated ? 'Stand' : 'Sit'}</span>
        </button>
      </div>
    </div>
  )
}
