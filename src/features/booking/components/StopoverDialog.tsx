import { Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  addDays,
  formatDay,
  type Stopover,
  type TripSearch,
} from '@/features/booking/engine'
import { STOPOVER_PLACES } from '@/features/site/data/content'

const MAX_NIGHTS = 2
/** Which places fit each day, by position in STOPOVER_PLACES */
const DAY_PLANS = [
  [1, 0],
  [4, 3],
]

interface StopoverDialogProps {
  trip: TripSearch
  onSkip: () => void
  onAdd: (stopover: Stopover) => void
  onClose: () => void
}

export function StopoverDialog({ trip, onSkip, onAdd, onClose }: StopoverDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const [nights, setNights] = useState(MAX_NIGHTS)
  const [legIndex, setLegIndex] = useState(0)

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  const back = trip.legs[1]?.date
  const earliestReturn = addDays(trip.legs[0].date, nights + 1)
  const movesReturn = legIndex === 0 && back !== undefined && back < earliestReturn

  return (
    <dialog
      ref={ref}
      aria-labelledby="stopover-title"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto w-[min(860px,calc(100vw-24px))] max-h-[calc(100dvh-24px)] overflow-y-auto rounded-[28px] border border-white bg-[#EEF1F5]/92 p-4 sm:p-6 text-[#181A1F] shadow-[0_40px_90px_-24px_rgba(15,23,42,0.5)] backdrop-blur-[28px] backdrop:bg-[#10161D]/45 backdrop:backdrop-blur-[6px]"
    >
      <div className="relative overflow-hidden rounded-[20px]">
        <img
          src="/images/hero-abudhabi-skyline.jpg"
          alt="Abu Dhabi skyline beside the water at twilight"
          className="h-48 sm:h-60 w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C1118]/80 to-transparent" />
        <div className="absolute inset-x-5 bottom-5 text-white">
          <h2
            id="stopover-title"
            className="text-[24px] sm:text-[30px] font-medium tracking-[-0.025em] leading-tight"
          >
            Break the journey in Abu Dhabi?
          </h2>
          <p className="mt-1 text-[13.5px] text-white/90">
            Add a complimentary one or two night Abu Dhabi stay — or skip to fly direct.
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-[18px] bg-white/75 border border-white px-4 py-3">
            <span className="text-[14px] font-medium">Nights in Abu Dhabi</span>
            <span className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Fewer nights"
                disabled={nights === 1}
                onClick={() => setNights(nights - 1)}
                className="h-9 w-9 rounded-full bg-[#2A3945] text-white flex items-center justify-center cursor-pointer disabled:opacity-30 disabled:cursor-default"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span role="status" className="w-4 text-center text-[16px] font-semibold tabular-nums">
                {nights}
              </span>
              <button
                type="button"
                aria-label="More nights"
                disabled={nights === MAX_NIGHTS}
                onClick={() => setNights(nights + 1)}
                className="h-9 w-9 rounded-full bg-[#2A3945] text-white flex items-center justify-center cursor-pointer disabled:opacity-30 disabled:cursor-default"
              >
                <Plus className="h-4 w-4" />
              </button>
            </span>
          </div>

          {trip.legs.length > 1 && (
            <fieldset className="grid grid-cols-2 gap-2">
              <legend className="mb-2 text-[13px] text-slate-700">When would you like to stop?</legend>
              {trip.legs.map((leg, index) => (
                <label
                  key={leg.date + index}
                  className="cursor-pointer rounded-[18px] border border-white bg-white/50 px-4 py-3 transition-colors has-checked:bg-[#181A1F] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-[#2A3945]"
                >
                  <input
                    type="radio"
                    name="stopover-leg"
                    checked={legIndex === index}
                    onChange={() => setLegIndex(index)}
                    className="sr-only"
                  />
                  <span className="block text-[14px] font-medium">
                    {index === 0 ? 'On the way there' : 'On the way back'}
                  </span>
                  <span className="text-[12px] opacity-75">{formatDay(leg.date)}</span>
                </label>
              ))}
            </fieldset>
          )}
          {movesReturn && (
            <p role="status" className="text-[12.5px] text-[#7A5627]">
              Your return moves to {formatDay(earliestReturn)} to make room.
            </p>
          )}
        </div>

        <div>
          <h3 className="text-[13px] text-slate-700">A plan to start from</h3>
          <ul className="mt-2 divide-y divide-slate-500/20">
            {DAY_PLANS.slice(0, nights).flatMap((plan, day) =>
              plan.map((place, slot) => (
                <li key={place} className="flex gap-4 py-2.5">
                  <span className="w-24 shrink-0 text-[12.5px] font-medium text-[#7A5627]">
                    Day {day + 1}, {slot === 0 ? 'morning' : 'evening'}
                  </span>
                  <span className="text-[13px] font-medium">{STOPOVER_PLACES[place].title}</span>
                </li>
              )),
            )}
          </ul>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
        <p className="mr-auto text-[12px] text-slate-600">
          Offer depends on route and hotel availability.
        </p>
        <button
          type="button"
          onClick={onSkip}
          className="rounded-full border border-slate-500/40 bg-white/60 hover:bg-white px-6 py-3 text-[13.5px] font-medium transition-colors cursor-pointer"
        >
          Skip
        </button>
        <button
          type="button"
          onClick={() => onAdd({ nights, legIndex })}
          className="rounded-full bg-[#181A1F] hover:bg-[#2A3945] px-6 py-3 text-[13.5px] font-medium text-white transition-colors cursor-pointer"
        >
          Add {nights} {nights === 1 ? 'night' : 'nights'}
        </button>
      </div>
    </dialog>
  )
}
