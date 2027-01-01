import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { formatDay, toIso, todayIso } from '@/features/booking/engine'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const LAST_MONTH_OFFSET = 10
const NAV_CLASS =
  'h-9 w-9 rounded-full border border-slate-500/40 bg-white/60 hover:bg-white text-[#181A1F] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-default'

interface TravelCalendarProps {
  range: boolean
  start: string | null
  end: string | null
  onChange: (start: string | null, end: string | null) => void
  /** Lowest fare in INR for a day, or null when it is not known yet */
  getFare: (date: string, returning: boolean) => number | null
  canContinue: boolean
  summary: string
  onContinue: () => void
}

function monthCells(year: number, month: number): (string | null)[] {
  const blanks = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  return [
    ...Array<null>(blanks).fill(null),
    ...Array.from({ length: days }, (_, index) => toIso(year, month, index + 1)),
  ]
}

const shortFare = (inr: number) => `${Math.round(inr / 1000)}k`

export function TravelCalendar({
  range,
  start,
  end,
  onChange,
  getFare,
  canContinue,
  summary,
  onContinue,
}: TravelCalendarProps) {
  const ref = useRef<HTMLDivElement>(null)
  // Waits a moment, so it runs after any page change that opened the calendar
  useEffect(() => {
    const timer = window.setTimeout(
      () => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }),
      120,
    )
    return () => window.clearTimeout(timer)
  }, [])

  const today = todayIso()
  const [offset, setOffset] = useState(() => {
    if (!start) return 0
    const months =
      (Number(start.slice(0, 4)) - Number(today.slice(0, 4))) * 12 +
      Number(start.slice(5, 7)) -
      Number(today.slice(5, 7))
    return Math.min(LAST_MONTH_OFFSET, Math.max(0, months))
  })
  const [hovered, setHovered] = useState<string | null>(null)

  const pickingReturn = range && start !== null && end === null
  const months = useMemo(
    () =>
      [0, 1, 2].map((index) => {
        const first = toIso(
          Number(today.slice(0, 4)),
          Number(today.slice(5, 7)) - 1 + offset + index,
          1,
        )
        const cells = monthCells(Number(first.slice(0, 4)), Number(first.slice(5, 7)) - 1)
        const fares = new Map(
          cells.flatMap((date) => {
            const fare = date && date >= today ? getFare(date, pickingReturn) : null
            return date && fare !== null ? [[date, fare] as const] : []
          }),
        )
        return { first, cells, fares, lowest: Math.min(...fares.values()) }
      }),
    [getFare, offset, pickingReturn, today],
  )

  const handlePick = (date: string) => {
    if (!range) onChange(date, null)
    else if (pickingReturn && start && date >= start) onChange(start, date)
    else onChange(date, null)
  }

  const rangeEnd = end ?? (pickingReturn ? hovered : null)

  return (
    <div ref={ref} className="scroll-mb-4 p-4 sm:p-5 text-[#181A1F]">
      <div className="flex items-start gap-6">
        {months.map((month, index) => (
          <div
            key={month.first}
            className={`min-w-0 flex-1 ${index === 1 ? 'hidden md:block' : ''} ${
              index === 2 ? 'hidden xl:block' : ''
            }`}
          >
            <h3 className="flex h-9 items-center justify-center text-[15px] font-semibold tracking-[-0.01em]">
              {formatDay(month.first, { month: 'long', year: 'numeric' })}
            </h3>
            <div className="mt-2 grid grid-cols-7 text-center text-[11px] font-medium text-slate-600">
              {WEEKDAYS.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>
            <div className="mt-1.5 grid grid-cols-7 gap-y-1">
              {month.cells.map((date, cell) => {
                if (!date) return <span key={`blank-${cell}`} />
                const past = date < today
                const edge = date === start || date === end
                const inside =
                  start !== null && rangeEnd !== null && date > start && date < rangeEnd
                const fare = month.fares.get(date)
                return (
                  <button
                    key={date}
                    type="button"
                    disabled={past}
                    aria-pressed={edge}
                    aria-label={`${formatDay(date, { weekday: 'long', day: 'numeric', month: 'long' })}${
                      fare ? `, from INR ${fare.toLocaleString('en-US')}` : ''
                    }`}
                    onClick={() => handlePick(date)}
                    onMouseEnter={() => setHovered(date)}
                    onMouseLeave={() => setHovered(null)}
                    className={`flex h-11 flex-col items-center justify-center text-[13.5px] font-medium tabular-nums leading-none transition-colors ${
                      past
                        ? 'text-slate-400/70'
                        : edge
                          ? 'rounded-[12px] bg-[#181A1F] text-white cursor-pointer'
                          : inside
                            ? 'bg-[#B68B4E]/16 cursor-pointer'
                            : 'rounded-[12px] hover:bg-[#2A3945]/10 cursor-pointer'
                    } ${date === today && !edge ? 'shadow-[inset_0_0_0_1.5px_#B68B4E] rounded-[12px]' : ''}`}
                  >
                    {Number(date.slice(8))}
                    {fare !== undefined && (
                      <span
                        className={`mt-1 text-[10px] ${
                          edge
                            ? 'text-white/85'
                            : fare === month.lowest
                              ? 'font-semibold text-[#0B6E71]'
                              : 'font-normal text-slate-600'
                        }`}
                      >
                        {shortFare(fare)}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-500/20 pt-4">
        <button
          type="button"
          aria-label="Earlier months"
          disabled={offset === 0}
          onClick={() => setOffset(offset - 1)}
          className={NAV_CLASS}
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Later months"
          disabled={offset === LAST_MONTH_OFFSET}
          onClick={() => setOffset(offset + 1)}
          className={NAV_CLASS}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <p role="status" className="min-w-0 flex-1 basis-48 text-[13px] text-slate-700">
          {summary}
        </p>
        <button
          type="button"
          onClick={() => onChange(null, null)}
          className="rounded-full px-4 py-2.5 text-[13px] font-medium text-slate-700 hover:bg-[#2A3945]/10 transition-colors cursor-pointer"
        >
          Reset
        </button>
        <button
          type="button"
          disabled={!canContinue}
          onClick={onContinue}
          className="rounded-full bg-[#181A1F] hover:bg-[#2A3945] px-5 py-2.5 text-[13px] font-medium text-white transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default"
        >
          Show flights
        </button>
      </div>
    </div>
  )
}

