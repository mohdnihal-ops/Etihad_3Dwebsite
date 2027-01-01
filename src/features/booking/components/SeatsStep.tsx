import { Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { HeroSeatExperience } from '@/features/hero/components/HeroSeatExperience'
import type { HeroCabinClass } from '@/features/hero/data/seatHeroData'
import type { Segment } from '@/features/booking/engine'
import { isExitRow, seatFee, type FareBrand } from '@/features/booking/options'
import type { GuestDetails } from './GuestsStep'
import { LINK_CLASS } from './ui'

export interface BookedSegment {
  /** Also names the cabin, so changing cabin starts with an empty seat map */
  key: string
  segment: Segment
  cabin: HeroCabinClass
  brand: FareBrand
}

export type SeatChoices = Record<string, (string | null)[]>

interface SeatsStepProps {
  segments: BookedSegment[]
  /** Guests with their own seat; infants sit on an adult's lap */
  guests: GuestDetails[]
  infants: number
  seats: SeatChoices
  cityName: (code: string) => string
  formatPrice: (inr: number) => string
  onChangeSeats: (seats: SeatChoices) => void
}

export function SeatsStep({
  segments,
  guests,
  infants,
  seats,
  cityName,
  formatPrice,
  onChangeSeats,
}: SeatsStepProps) {
  const [segmentIndex, setSegmentIndex] = useState(0)
  const [guestIndex, setGuestIndex] = useState(0)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 6000)
    return () => window.clearTimeout(timer)
  }, [notice])

  const current = segments[segmentIndex]
  const empty = guests.map(() => null)
  const row: (string | null)[] = seats[current.key] ?? empty
  const complete = (item: BookedSegment) =>
    (seats[item.key] ?? empty).every((seat) => seat !== null)
  const sameCabin = segments.filter(
    (item) => item.cabin === current.cabin && item.key !== current.key,
  )

  const handleToggleSeat = (seatId: string) => {
    const owner = row.indexOf(seatId)
    const next = [...row]
    setNotice('')
    if (owner >= 0) {
      next[owner] = null
      setGuestIndex(owner)
    } else {
      if (
        isExitRow(seatId, current.cabin) &&
        (guests[guestIndex].type !== 'adult' || guestIndex < infants)
      ) {
        setNotice('Row 14 is an exit row. Children and adults with an infant cannot sit there.')
        return
      }
      next[guestIndex] = seatId
      const waiting = next.indexOf(null)
      if (waiting >= 0) setGuestIndex(waiting)
    }
    onChangeSeats({ ...seats, [current.key]: next })
  }

  const copyToAll = () => {
    onChangeSeats({ ...seats, ...Object.fromEntries(sameCabin.map((item) => [item.key, row])) })
    setNotice('Same seats set on your other flights in this cabin.')
  }

  return (
    <div className="page-enter">
      <div className="studio-glass-panel z-30 rounded-[22px] p-3 sm:p-4 space-y-3 lg:sticky lg:top-3">
        <div role="group" aria-label="Flight" className="no-scrollbar flex gap-2 overflow-x-auto">
          {segments.map((item, index) => (
            <button
              key={item.key}
              type="button"
              aria-pressed={index === segmentIndex}
              onClick={() => {
                setSegmentIndex(index)
                setGuestIndex(0)
                setNotice('')
              }}
              className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                index === segmentIndex ? 'bg-[#181A1F] text-white' : 'bg-white/55 hover:bg-white'
              }`}
            >
              {cityName(item.segment.from)} to {cityName(item.segment.to)}
              {complete(item) && <Check className="h-3.5 w-3.5" aria-label="Seats chosen" />}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Guest" className="flex flex-wrap gap-2">
            {guests.map((guest, index) => (
              <button
                key={index}
                type="button"
                aria-pressed={index === guestIndex}
                onClick={() => setGuestIndex(index)}
                className={`rounded-[14px] px-4 py-2 text-left text-[13px] transition-colors cursor-pointer ${
                  index === guestIndex
                    ? 'bg-white shadow-[0_0_0_1.5px_#B68B4E]'
                    : 'bg-white/45 hover:bg-white/80'
                }`}
              >
                <span className="font-medium">{guest.first || `Guest ${index + 1}`}</span>{' '}
                <span className="text-slate-600 tabular-nums">{row[index] ?? 'No seat yet'}</span>
              </button>
            ))}
          </div>
          {sameCabin.length > 0 && complete(current) && (
            <button type="button" onClick={copyToAll} className={`${LINK_CLASS} ml-auto`}>
              Use these seats on every flight
            </button>
          )}
        </div>
        <p className="text-[12.5px] text-slate-600">
          Tap a free seat for each highlighted guest, or open the 3D cabin and sit in it to
          continue to Bags.
        </p>
      </div>

      <div className="mt-4 -mx-3 sm:-mx-5 lg:-mx-6">
        <HeroSeatExperience
          control={{
            cabin: current.cabin,
            seats: row.filter((seat): seat is string => seat !== null),
            seatLimit: guests.length,
            focusSeat: row[guestIndex] ?? row.findLast((seat) => seat !== null) ?? null,
            routeLabel: `${current.segment.from} → ${current.segment.to} · ${current.segment.flightNo} · A321neo`,
            onToggleSeat: handleToggleSeat,
            getPrice: (seatId) => {
              const fee = seatFee(seatId, current.cabin, current.brand)
              return fee ? formatPrice(fee) : 'Free'
            },
          }}
        />
      </div>

      {/* Above the 3D cabin too, where the rest of this step is covered */}
      <div role="status" className="pointer-events-none fixed inset-x-4 bottom-28 z-[120] text-center">
        {notice && (
          <span className="inline-block rounded-[18px] bg-[#181A1F] px-5 py-3 text-[13.5px] font-medium text-white shadow-[0_18px_40px_-12px_rgba(15,23,42,0.6)]">
            {notice}
          </span>
        )}
      </div>
    </div>
  )
}
