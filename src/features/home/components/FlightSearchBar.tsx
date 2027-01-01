import { useState, type FormEvent } from 'react'
import {
  ArrowLeftRight,
  Calendar,
  CheckCircle2,
  MapPin,
  Search,
  Users,
} from 'lucide-react'
import { GlassButton } from '@/components/ui/GlassButton'
import { AIRPORTS } from '@/features/home/data/homeData'
import type { CabinClass, FlightSearchParams, TripType } from '@/types/flight'

const CABIN_LABELS: Record<CabinClass, string> = {
  economy: 'Economy',
  premium: 'Premium',
  business: 'Business',
  first: 'First Suite',
}

export function FlightSearchBar() {
  const [params, setParams] = useState<FlightSearchParams>({
    tripType: 'round-trip',
    origin: AIRPORTS[0],
    destination: AIRPORTS[1],
    departureDate: '2026-12-18',
    returnDate: '2026-12-26',
    passengers: 1,
    cabin: 'business',
  })

  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null)

  const handleSwapAirports = () => {
    setParams((prev) => ({
      ...prev,
      origin: prev.destination,
      destination: prev.origin,
    }))
  }

  const handleTripType = (tripType: TripType) => {
    setParams((prev) => ({ ...prev, tripType }))
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const tripNote =
      params.tripType === 'round-trip'
        ? `${params.departureDate} → ${params.returnDate}`
        : params.departureDate
    setSubmittedSummary(
      `${params.origin.code} → ${params.destination.code} · ${tripNote} · ${params.passengers} ${
        params.passengers === 1 ? 'Guest' : 'Guests'
      } · ${CABIN_LABELS[params.cabin]}`,
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-surface-strong rounded-[28px] p-4 sm:p-6 transition-all duration-500"
      aria-label="Flight Search Console"
    >
      {/* Top Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/70">
        {/* Trip Type Segmented Pill */}
        <div
          role="group"
          aria-label="Trip type"
          className="inline-flex items-center rounded-full bg-slate-900/[0.05] p-1 border border-white/70"
        >
          {(['round-trip', 'one-way'] as const).map((type) => {
            const active = params.tripType === type
            return (
              <button
                key={type}
                type="button"
                onClick={() => handleTripType(type)}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-[0_2px_8px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {type === 'round-trip' ? 'Round-trip' : 'One-way'}
              </button>
            )
          })}
        </div>

        {/* Cabin Class Pills + Passenger Count */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Cabin class"
            className="hidden sm:inline-flex items-center rounded-full bg-slate-900/[0.04] p-1 border border-white/70"
          >
            {(['economy', 'premium', 'business', 'first'] as const).map((cabin) => {
              const active = params.cabin === cabin
              return (
                <button
                  key={cabin}
                  type="button"
                  onClick={() => setParams((prev) => ({ ...prev, cabin }))}
                  className={`px-3 py-1 rounded-full text-[12px] font-medium transition-all duration-200 cursor-pointer ${
                    active
                      ? 'bg-[#0071e3] text-white shadow-[0_3px_10px_rgba(0,113,227,0.3)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {CABIN_LABELS[cabin]}
                </button>
              )
            })}
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-white/75 border border-white/85 px-3 py-1 text-[12.5px] font-medium text-slate-700">
            <Users className="h-3.5 w-3.5 text-[#0071e3]" />
            <button
              type="button"
              aria-label="Decrease passengers"
              onClick={() =>
                setParams((prev) => ({
                  ...prev,
                  passengers: Math.max(1, prev.passengers - 1),
                }))
              }
              className="h-5 w-5 rounded-full hover:bg-slate-200/70 flex items-center justify-center cursor-pointer"
            >
              -
            </button>
            <span className="tabular-nums min-w-[3.5rem] text-center">
              {params.passengers} {params.passengers === 1 ? 'Guest' : 'Guests'}
            </span>
            <button
              type="button"
              aria-label="Increase passengers"
              onClick={() =>
                setParams((prev) => ({
                  ...prev,
                  passengers: Math.min(8, prev.passengers + 1),
                }))
              }
              className="h-5 w-5 rounded-full hover:bg-slate-200/70 flex items-center justify-center cursor-pointer"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Main Search Inputs Grid */}
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* Origin & Destination Pair */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2 items-center">
          <label className="flex flex-col rounded-[16px] bg-white/75 border border-white/90 px-4 py-2.5 focus-within:ring-2 focus-within:ring-[#0071e3]/30 transition-shadow">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">
              <MapPin className="h-3 w-3 text-[#0071e3]" />
              From
            </span>
            <select
              aria-label="Departure airport"
              value={params.origin.code}
              onChange={(e) => {
                const selected = AIRPORTS.find((a) => a.code === e.target.value)
                if (selected) {
                  setParams((prev) => ({ ...prev, origin: selected }))
                }
              }}
              className="mt-0.5 bg-transparent text-[15px] font-semibold text-slate-900 focus:outline-none cursor-pointer"
            >
              {AIRPORTS.map((airport) => (
                <option key={airport.code} value={airport.code}>
                  {airport.city} ({airport.code})
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={handleSwapAirports}
            aria-label="Swap origin and destination"
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-white/90 border border-slate-200/80 text-slate-600 shadow-sm hover:text-[#0071e3] hover:rotate-180 transition-all duration-300 cursor-pointer"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>

          <label className="flex flex-col rounded-[16px] bg-white/75 border border-white/90 px-4 py-2.5 focus-within:ring-2 focus-within:ring-[#0071e3]/30 transition-shadow">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">
              <MapPin className="h-3 w-3 text-[#0071e3]" />
              To
            </span>
            <select
              aria-label="Destination airport"
              value={params.destination.code}
              onChange={(e) => {
                const selected = AIRPORTS.find((a) => a.code === e.target.value)
                if (selected) {
                  setParams((prev) => ({ ...prev, destination: selected }))
                }
              }}
              className="mt-0.5 bg-transparent text-[15px] font-semibold text-slate-900 focus:outline-none cursor-pointer"
            >
              {AIRPORTS.map((airport) => (
                <option key={airport.code} value={airport.code}>
                  {airport.city} ({airport.code})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Dates */}
        <div
          className={`lg:col-span-4 grid gap-2 ${
            params.tripType === 'round-trip' ? 'grid-cols-2' : 'grid-cols-1'
          }`}
        >
          <label className="flex flex-col rounded-[16px] bg-white/75 border border-white/90 px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-[#0071e3]/30">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">
              <Calendar className="h-3 w-3 text-[#0071e3]" />
              Departure
            </span>
            <input
              type="date"
              value={params.departureDate}
              onChange={(e) =>
                setParams((prev) => ({ ...prev, departureDate: e.target.value }))
              }
              className="mt-0.5 bg-transparent text-[14px] font-medium text-slate-900 tabular-nums focus:outline-none"
            />
          </label>

          {params.tripType === 'round-trip' ? (
            <label className="flex flex-col rounded-[16px] bg-white/75 border border-white/90 px-3.5 py-2.5 focus-within:ring-2 focus-within:ring-[#0071e3]/30">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400">
                <Calendar className="h-3 w-3 text-[#0071e3]" />
                Return
              </span>
              <input
                type="date"
                value={params.returnDate}
                onChange={(e) =>
                  setParams((prev) => ({ ...prev, returnDate: e.target.value }))
                }
                className="mt-0.5 bg-transparent text-[14px] font-medium text-slate-900 tabular-nums focus:outline-none"
              />
            </label>
          ) : null}
        </div>

        {/* Submit CTA */}
        <div className="lg:col-span-2 flex">
          <GlassButton
            type="submit"
            variant="primary"
            size="lg"
            className="w-full h-full min-h-[54px] rounded-[16px]"
          >
            <Search className="h-4 w-4" />
            <span>Search</span>
          </GlassButton>
        </div>
      </div>

      {/* Preview Feedback Strip */}
      {submittedSummary ? (
        <div className="mt-3.5 flex items-center justify-between gap-3 rounded-2xl bg-[#dbeafe]/75 border border-white/90 px-4 py-2.5 text-[13px] text-slate-800">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#0071e3] shrink-0" />
            <span>
              <strong className="font-semibold">Schedule query ready:</strong>{' '}
              <span className="tabular-nums">{submittedSummary}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSubmittedSummary(null)}
            className="text-[12px] font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            Clear
          </button>
        </div>
      ) : null}
    </form>
  )
}
