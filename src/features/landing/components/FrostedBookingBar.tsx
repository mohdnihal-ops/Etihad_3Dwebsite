import {
  ArrowLeftRight,
  Calendar,
  ChevronRight,
  History,
  MapPin,
  Minus,
  PlaneTakeoff,
  Plus,
  Search,
  Users,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { TravelCalendar } from '@/features/booking/components/TravelCalendar'
import {
  addDays,
  formatRange,
  guestLabel,
  lowestFare,
  todayIso,
  type GuestCounts,
  type Leg,
  type TripType,
} from '@/features/booking/engine'
import {
  LANDING_AIRPORTS,
  RECENT_SEARCHES,
  type LandingAirportOption,
  type RecentSearchPreset,
} from '@/features/landing/data/landingData'
import type { CabinClass } from '@/types/flight'

const TRIP_TABS = [
  { id: 'round-trip', label: 'Round trip' },
  { id: 'one-way', label: 'One way' },
  { id: 'multi-city', label: 'Multi-city' },
] as const

const CABIN_OPTIONS: { id: CabinClass; label: string }[] = [
  { id: 'economy', label: 'Economy' },
  { id: 'premium', label: 'Premium' },
  { id: 'business', label: 'Business' },
]

const GUEST_ROWS: { id: keyof GuestCounts; label: string; age: string }[] = [
  { id: 'adults', label: 'Adults', age: 'Age 12 and over' },
  { id: 'children', label: 'Children', age: 'Age 2 to 11' },
  { id: 'infants', label: 'Infants', age: 'Under 2, on a lap' },
]
const MAX_SEATED = 9
const MAX_LEGS = 4

export type BookingMenu = null | 'from' | 'to' | 'guests' | 'dates'

function toTitleCity(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function resolveAirportFromInput(
  rawText: string,
  excludeCode?: string,
): LandingAirportOption | null {
  const cleaned = rawText.trim()
  if (!cleaned) return null

  const lower = cleaned.toLowerCase()
  const exactMatch = LANDING_AIRPORTS.find(
    (airport) =>
      airport.code !== excludeCode &&
      (airport.city.toLowerCase() === lower ||
        airport.code.toLowerCase() === lower ||
        `${airport.city}, ${airport.code}`.toLowerCase() === lower),
  )
  if (exactMatch) return exactMatch

  const cityPart = cleaned.split(',')[0].trim()
  const cityMatch = LANDING_AIRPORTS.find(
    (airport) =>
      airport.code !== excludeCode &&
      airport.city.toLowerCase() === cityPart.toLowerCase(),
  )
  if (cityMatch) return cityMatch

  const displayCity = toTitleCity(cityPart)
  const lettersOnly = displayCity.replace(/[^a-zA-Z]/g, '').toUpperCase()
  const derivedCode = (lettersOnly.slice(0, 3) || 'AIR').padEnd(3, 'X')

  return {
    code: derivedCode,
    city: displayCity,
    country: 'Custom Departure',
    airportName: `${displayCity} Airport`,
  }
}

interface FrostedBookingBarProps {
  destinationButtonRef?: RefObject<HTMLButtonElement | null>
  origin: LandingAirportOption
  destination: LandingAirportOption | null
  tripType: TripType
  guests: GuestCounts
  cabin: CabinClass
  departDate: string | null
  returnDate: string | null
  extraLegs: Leg[]
  useMiles: boolean
  openMenu: BookingMenu
  onChangeOpenMenu: (menu: BookingMenu) => void
  onChangeTripType: (tripType: TripType) => void
  onChangeOrigin: (airport: LandingAirportOption) => void
  onChangeDestination: (airport: LandingAirportOption) => void
  onChangeGuests: (guests: GuestCounts) => void
  onChangeCabin: (cabin: CabinClass) => void
  onChangeDates: (depart: string | null, back: string | null) => void
  onChangeExtraLegs: (legs: Leg[]) => void
  onToggleMiles: (miles: boolean) => void
  onSearch: () => void
  onSelectRecent: (preset: RecentSearchPreset) => void
}

export function FrostedBookingBar({
  destinationButtonRef,
  origin,
  destination,
  tripType,
  guests,
  cabin,
  departDate,
  returnDate,
  extraLegs,
  useMiles,
  openMenu,
  onChangeOpenMenu: setOpenMenu,
  onChangeTripType,
  onChangeOrigin,
  onChangeDestination,
  onChangeGuests,
  onChangeCabin,
  onChangeDates,
  onChangeExtraLegs,
  onToggleMiles,
  onSearch,
  onSelectRecent,
}: FrostedBookingBarProps) {
  const [fromQuery, setFromQuery] = useState(`${origin.city}, ${origin.code}`)
  const [toQuery, setToQuery] = useState(
    destination ? `${destination.city}, ${destination.code}` : '',
  )
  const fromInputRef = useRef<HTMLInputElement>(null)
  const toInputRef = useRef<HTMLInputElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const openMenuRef = useRef<BookingMenu>(openMenu)

  useEffect(() => {
    openMenuRef.current = openMenu
  }, [openMenu])

  const displayedFrom =
    openMenu === 'from' ? fromQuery : `${origin.city}, ${origin.code}`
  const displayedTo =
    openMenu === 'to'
      ? toQuery
      : destination
        ? `${destination.city}, ${destination.code}`
        : ''

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [setOpenMenu])

  const filteredOriginOptions = LANDING_AIRPORTS.filter((airport) => {
    const q = fromQuery.trim().toLowerCase()
    const currentFormatted = `${origin.city}, ${origin.code}`.toLowerCase()
    if (!q || q === currentFormatted) return true
    return (
      airport.city.toLowerCase().includes(q) ||
      airport.code.toLowerCase().includes(q) ||
      airport.country.toLowerCase().includes(q)
    )
  })

  const filteredDestOptions = LANDING_AIRPORTS.filter((airport) => {
    if (airport.code === origin.code) return false
    const q = toQuery.trim().toLowerCase()
    const currentFormatted = destination
      ? `${destination.city}, ${destination.code}`.toLowerCase()
      : ''
    if (!q || q === currentFormatted) return true
    return (
      airport.city.toLowerCase().includes(q) ||
      airport.code.toLowerCase().includes(q) ||
      airport.country.toLowerCase().includes(q)
    )
  })

  const commitOriginText = (raw: string) => {
    const resolved = resolveAirportFromInput(raw)
    if (resolved) {
      onChangeOrigin(resolved)
      setFromQuery(`${resolved.city}, ${resolved.code}`)
    } else {
      setFromQuery(`${origin.city}, ${origin.code}`)
    }
  }

  const commitDestText = (raw: string) => {
    const resolved = resolveAirportFromInput(raw, origin.code)
    if (resolved) {
      onChangeDestination(resolved)
      setToQuery(`${resolved.city}, ${resolved.code}`)
    }
  }

  const handleSwap = () => {
    if (!destination) return
    const prevOrigin = origin
    onChangeOrigin(destination)
    onChangeDestination(prevOrigin)
  }

  const isRange = tripType === 'round-trip'
  const datesReady = departDate !== null && (!isRange || returnDate !== null)
  const fareCabin = cabin === 'first' ? 'business' : cabin

  /** Opens whatever is still missing, and only then searches */
  const handleSearchClick = () => {
    if (!destination) {
      setOpenMenu('to')
      setToQuery('')
      toInputRef.current?.focus()
    } else if (!datesReady) {
      setOpenMenu('dates')
    } else {
      setOpenMenu(null)
      onSearch()
    }
  }

  const originCode = origin.code
  const destinationCode = destination?.code
  const getFare = useCallback(
    (date: string, returning: boolean) => {
      if (!destinationCode) return null
      return returning
        ? lowestFare(destinationCode, originCode, date, fareCabin, tripType)
        : lowestFare(originCode, destinationCode, date, fareCabin, tripType)
    },
    [destinationCode, fareCabin, originCode, tripType],
  )

  const dateSummary = (() => {
    if (!departDate) return 'Choose the day you leave. Fares are per adult, in thousands of rupees.'
    if (isRange && !returnDate) return 'Now choose the day you come back.'
    const fares = [getFare(departDate, false), returnDate ? getFare(returnDate, true) : 0]
    const total = fares.reduce<number>((sum, fare) => sum + (fare ?? 0), 0)
    const dates = formatRange(departDate, returnDate)
    return destination ? `${dates}, from INR ${total.toLocaleString('en-US')} per adult` : dates
  })()

  const changeGuests = (id: keyof GuestCounts, step: number) => {
    const next = { ...guests, [id]: guests[id] + step }
    // Every infant travels on an adult's lap
    next.infants = Math.min(next.infants, next.adults)
    onChangeGuests(next)
  }
  const canAdd = (id: keyof GuestCounts) =>
    id === 'infants'
      ? guests.infants < guests.adults
      : guests.adults + guests.children < MAX_SEATED

  const updateLeg = (index: number, change: Partial<Leg>) =>
    onChangeExtraLegs(
      extraLegs.map((leg, legIndex) => (legIndex === index ? { ...leg, ...change } : leg)),
    )
  const addLeg = () => {
    const last = extraLegs[extraLegs.length - 1]
    const from = last?.to ?? destination ?? LANDING_AIRPORTS[3]
    const date = last?.date ?? departDate ?? todayIso()
    onChangeExtraLegs([
      ...extraLegs,
      {
        from,
        to: LANDING_AIRPORTS.find((airport) => airport.code !== from.code) ?? LANDING_AIRPORTS[0],
        date: addDays(date, 4),
      },
    ])
  }
  const airportSelect = (label: string, value: Leg['from'], exclude: string, onPick: (airport: LandingAirportOption) => void) => (
    <label className="block rounded-[14px] bg-white/78 border border-white/90 px-4 py-2.5">
      <span className="block text-[11px] font-medium text-slate-600">{label}</span>
      <select
        value={value.code}
        onChange={(event) => {
          const picked = LANDING_AIRPORTS.find((airport) => airport.code === event.target.value)
          if (picked) onPick(picked)
        }}
        className="mt-1 w-full bg-transparent text-[13.5px] font-semibold text-[#181A1F] focus:outline-none"
      >
        {!LANDING_AIRPORTS.some((airport) => airport.code === value.code) && (
          <option value={value.code}>{value.city}</option>
        )}
        {LANDING_AIRPORTS.filter((airport) => airport.code !== exclude).map((airport) => (
          <option key={airport.code} value={airport.code}>
            {airport.city}, {airport.code}
          </option>
        ))}
      </select>
    </label>
  )

  const cabinDisplay =
    cabin === 'business'
      ? 'Business'
      : cabin === 'premium'
        ? 'Premium'
        : 'Economy'

  return (
    <div
      id="booking"
      ref={wrapperRef}
      data-landing-reveal
      className="scroll-mt-24 -mt-14 sm:-mt-[72px] mx-2 sm:mx-8 lg:mx-10 relative z-30"
    >
      {/* Hidden accessible trigger ref compatibility if external focus button calls destinationButtonRef */}
      <button
        ref={destinationButtonRef}
        type="button"
        onClick={() => {
          setOpenMenu('to')
          setToQuery('')
          window.setTimeout(() => toInputRef.current?.focus(), 10)
        }}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
      />

      {/* Top Row: Trip Type Pills + Etihad Guest Miles Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-2 sm:px-3">
        <div
          role="tablist"
          aria-label="Trip type"
          className="inline-flex items-center rounded-full bg-white/75 backdrop-blur-xl border border-white/85 p-1 shadow-[0_8px_24px_-10px_rgba(15,23,42,0.18)]"
        >
          {TRIP_TABS.map((tab) => {
            const active = tripType === tab.id
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  onChangeTripType(tab.id)
                  if (tab.id === 'multi-city' && extraLegs.length === 0) addLeg()
                }}
                className={`px-3.5 sm:px-4 py-1.5 rounded-full text-[12px] sm:text-[12.5px] font-medium transition-all cursor-pointer ${
                  active
                    ? 'bg-[#181A1F] text-white shadow-[0_4px_12px_rgba(24,26,31,0.28)]'
                    : 'text-[#181A1F]/80 hover:text-[#181A1F]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Etihad Guest Miles Switch */}
        <label className="inline-flex items-center gap-2.5 rounded-full bg-white/62 backdrop-blur-xl border border-white/75 px-3.5 py-1.5 text-[12px] font-medium text-[#181A1F] cursor-pointer shadow-[0_6px_18px_-10px_rgba(15,23,42,0.15)]">
          <span>Book with Etihad Guest Miles</span>
          <button
            type="button"
            role="switch"
            aria-checked={useMiles}
            onClick={() => onToggleMiles(!useMiles)}
            className={`relative h-5 w-9 rounded-full transition-colors cursor-pointer ${
              useMiles ? 'bg-[#2A3945]' : 'bg-slate-400/55'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                useMiles ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </button>
        </label>
      </div>

      {/* Main White Frosted Booking Panel */}
      <div className="relative z-40 mt-2 rounded-[22px] p-2.5 sm:p-3 bg-white/70 backdrop-blur-[28px] border border-white/85 shadow-[0_24px_54px_-18px_rgba(15,23,42,0.20),inset_0_1px_0_rgba(255,255,255,0.9)]">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[2.25fr_1fr_1fr_auto] gap-2.5 items-stretch">
          {/* From + Swap + To Sub-grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 relative">
            {/* FROM (Typeable + Selectable) */}
            <div className="relative">
              <div
                onClick={() => {
                  setOpenMenu('from')
                  setFromQuery('')
                  window.setTimeout(() => fromInputRef.current?.focus(), 0)
                }}
                className="w-full h-full rounded-[14px] bg-white/78 hover:bg-white/95 border border-white/90 px-4 py-2.5 text-left transition-colors cursor-text"
              >
                <label
                  htmlFor="booking-from-input"
                  className="block text-[11px] font-medium text-slate-500 cursor-pointer"
                >
                  From
                </label>
                <div className="mt-1 flex items-center gap-2 text-[13.5px] font-semibold text-[#181A1F]">
                  <span className="h-5 w-5 rounded-full bg-[#181A1F] text-white flex items-center justify-center shrink-0">
                    <PlaneTakeoff className="h-3 w-3" />
                  </span>
                  <input
                    id="booking-from-input"
                    ref={fromInputRef}
                    type="text"
                    value={displayedFrom}
                    placeholder="Type city or code"
                    onFocus={() => {
                      setOpenMenu('from')
                      if (
                        fromQuery.toLowerCase() ===
                        `${origin.city}, ${origin.code}`.toLowerCase()
                      ) {
                        setFromQuery('')
                      }
                    }}
                    onChange={(e) => {
                      const val = e.target.value
                      setFromQuery(val)
                      setOpenMenu('from')
                      // Live-update Flights from heading when typed text matches a known city/code
                      const lower = val.trim().toLowerCase()
                      const exact = LANDING_AIRPORTS.find(
                        (a) =>
                          a.city.toLowerCase() === lower ||
                          a.code.toLowerCase() === lower,
                      )
                      if (exact) {
                        onChangeOrigin(exact)
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        if (filteredOriginOptions.length > 0 && fromQuery.trim()) {
                          const first = filteredOriginOptions[0]
                          onChangeOrigin(first)
                          setFromQuery(`${first.city}, ${first.code}`)
                        } else {
                          commitOriginText(fromQuery)
                        }
                        setOpenMenu(null)
                        fromInputRef.current?.blur()
                      } else if (e.key === 'Escape') {
                        setOpenMenu(null)
                        setFromQuery(`${origin.city}, ${origin.code}`)
                        fromInputRef.current?.blur()
                      }
                    }}
                    onBlur={() => {
                      window.setTimeout(() => {
                        if (openMenuRef.current === 'from') {
                          if (fromQuery.trim()) {
                            commitOriginText(fromQuery)
                          } else {
                            setFromQuery(`${origin.city}, ${origin.code}`)
                          }
                          setOpenMenu(null)
                        }
                      }, 140)
                    }}
                    className="w-full min-w-0 bg-transparent text-[13.5px] font-semibold text-[#181A1F] placeholder:font-medium placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              {openMenu === 'from' && (
                <div className="absolute left-0 top-full mt-2 w-72 max-h-64 overflow-y-auto rounded-[16px] bg-white/96 backdrop-blur-xl border border-white shadow-[0_18px_40px_-12px_rgba(15,23,42,0.24)] p-1.5 z-40">
                  {fromQuery.trim() &&
                    !LANDING_AIRPORTS.some(
                      (a) =>
                        a.city.toLowerCase() ===
                        fromQuery.trim().toLowerCase(),
                    ) && (
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault()
                          commitOriginText(fromQuery)
                          setOpenMenu(null)
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-[11px] text-[12.5px] bg-[#2A3945]/8 text-[#181A1F] hover:bg-[#2A3945] hover:text-white transition-colors cursor-pointer mb-1"
                      >
                        <span className="font-medium truncate">
                          Depart from &ldquo;{toTitleCity(fromQuery)}&rdquo;
                        </span>
                        <span className="text-[11px] font-semibold opacity-75 ml-2 shrink-0">
                          Custom
                        </span>
                      </button>
                    )}

                  {filteredOriginOptions.map((airport) => (
                    <button
                      key={airport.code}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault()
                        onChangeOrigin(airport)
                        setFromQuery(`${airport.city}, ${airport.code}`)
                        setOpenMenu(null)
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-[11px] text-[12.5px] transition-colors cursor-pointer ${
                        origin.code === airport.code
                          ? 'bg-[#2A3945] text-white'
                          : 'text-[#181A1F] hover:bg-slate-100'
                      }`}
                    >
                      <span className="font-medium truncate">{airport.city}</span>
                      <span className="text-[11px] opacity-75 font-semibold ml-2 shrink-0">
                        {airport.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Swap Button Between From and To */}
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap origin and destination"
              className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 h-7 w-7 rounded-full bg-white border border-slate-200/80 shadow-[0_4px_12px_rgba(15,23,42,0.12)] items-center justify-center text-slate-600 hover:text-[#181A1F] hover:scale-105 transition-all cursor-pointer"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>

            {/* TO (Typeable + Selectable) */}
            <div className="relative">
              <div
                onClick={() => {
                  setOpenMenu('to')
                  setToQuery('')
                  window.setTimeout(() => toInputRef.current?.focus(), 0)
                }}
                className="w-full h-full rounded-[14px] bg-white/78 hover:bg-white/95 border border-white/90 px-4 sm:pl-6 py-2.5 text-left transition-colors cursor-text"
              >
                <label
                  htmlFor="booking-to-input"
                  className="block text-[11px] font-medium text-slate-500 cursor-pointer"
                >
                  To
                </label>
                <div className="mt-1 flex items-center gap-2 text-[13.5px]">
                  <span className="h-5 w-5 rounded-full bg-slate-200/90 text-slate-600 flex items-center justify-center shrink-0">
                    <MapPin className="h-3 w-3" />
                  </span>
                  <input
                    id="booking-to-input"
                    ref={toInputRef}
                    type="text"
                    value={displayedTo}
                    placeholder="Destination"
                    onFocus={() => {
                      setOpenMenu('to')
                      if (
                        destination &&
                        toQuery.toLowerCase() ===
                          `${destination.city}, ${destination.code}`.toLowerCase()
                      ) {
                        setToQuery('')
                      }
                    }}
                    onChange={(e) => {
                      setToQuery(e.target.value)
                      setOpenMenu('to')
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        if (filteredDestOptions.length > 0 && toQuery.trim()) {
                          const first = filteredDestOptions[0]
                          onChangeDestination(first)
                          setToQuery(`${first.city}, ${first.code}`)
                        } else {
                          commitDestText(toQuery)
                        }
                        setOpenMenu(null)
                        toInputRef.current?.blur()
                      } else if (e.key === 'Escape') {
                        setOpenMenu(null)
                        setToQuery(
                          destination
                            ? `${destination.city}, ${destination.code}`
                            : '',
                        )
                        toInputRef.current?.blur()
                      }
                    }}
                    onBlur={() => {
                      window.setTimeout(() => {
                        if (openMenuRef.current === 'to') {
                          if (toQuery.trim()) {
                            commitDestText(toQuery)
                          } else {
                            setToQuery(
                              destination
                                ? `${destination.city}, ${destination.code}`
                                : '',
                            )
                          }
                          setOpenMenu(null)
                        }
                      }, 140)
                    }}
                    className="w-full min-w-0 bg-transparent text-[13.5px] font-semibold text-[#181A1F] placeholder:font-medium placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>

              {openMenu === 'to' && (
                <div className="absolute left-0 top-full mt-2 w-72 max-h-64 overflow-y-auto rounded-[16px] bg-white/96 backdrop-blur-xl border border-white shadow-[0_18px_40px_-12px_rgba(15,23,42,0.24)] p-1.5 z-40">
                  {filteredDestOptions.map((airport) => (
                    <button
                      key={airport.code}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault()
                        onChangeDestination(airport)
                        setToQuery(`${airport.city}, ${airport.code}`)
                        setOpenMenu(null)
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-[11px] text-[12.5px] transition-colors cursor-pointer ${
                        destination?.code === airport.code
                          ? 'bg-[#2A3945] text-white'
                          : 'text-[#181A1F] hover:bg-slate-100'
                      }`}
                    >
                      <span className="font-medium truncate">{airport.city}</span>
                      <span className="text-[11px] opacity-75 font-semibold ml-2 shrink-0">
                        {airport.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* GUESTS & CABIN */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu(openMenu === 'guests' ? null : 'guests')
              }
              className="w-full h-full rounded-[14px] bg-white/78 hover:bg-white/95 border border-white/90 px-4 py-2.5 text-left transition-colors cursor-pointer"
            >
              <span className="block text-[11px] font-medium text-slate-500">
                Guests and Cabin
              </span>
              <span className="mt-1 flex items-center gap-2 text-[13.5px]">
                <span className="h-5 w-5 rounded-full bg-slate-200/90 text-slate-600 flex items-center justify-center shrink-0">
                  <Users className="h-3 w-3" />
                </span>
                <span className="font-semibold text-[#181A1F] truncate">
                  {guestLabel(guests)}, {cabinDisplay}
                </span>
              </span>
            </button>

            {openMenu === 'guests' && (
              <div className="absolute left-0 top-full mt-2 w-72 rounded-[16px] bg-white/96 backdrop-blur-xl border border-white shadow-[0_18px_40px_-12px_rgba(15,23,42,0.24)] p-3.5 z-40 space-y-3">
                {GUEST_ROWS.map((row) => (
                  <div key={row.id} className="flex items-center justify-between">
                    <span className="text-[13px] font-medium text-[#181A1F]">
                      {row.label}
                      <span className="block text-[11.5px] font-normal text-slate-600">{row.age}</span>
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Fewer ${row.label.toLowerCase()}`}
                        disabled={guests[row.id] === (row.id === 'adults' ? 1 : 0)}
                        onClick={() => changeGuests(row.id, -1)}
                        className="h-8 w-8 rounded-full border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer disabled:opacity-35 disabled:cursor-default"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-4 text-center text-[13px] font-semibold tabular-nums">
                        {guests[row.id]}
                      </span>
                      <button
                        type="button"
                        aria-label={`More ${row.label.toLowerCase()}`}
                        disabled={!canAdd(row.id)}
                        onClick={() => changeGuests(row.id, 1)}
                        className="h-8 w-8 rounded-full border border-slate-300 flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer disabled:opacity-35 disabled:cursor-default"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                <div className="grid grid-cols-3 gap-1.5">
                  {CABIN_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onChangeCabin(opt.id)
                        setOpenMenu(null)
                      }}
                      className={`py-1.5 rounded-[10px] text-[11.5px] font-medium transition-colors cursor-pointer ${
                        cabin === opt.id
                          ? 'bg-[#2A3945] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* TRAVEL DATES */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setOpenMenu(openMenu === 'dates' ? null : 'dates')
              }
              className="w-full h-full rounded-[14px] bg-white/78 hover:bg-white/95 border border-white/90 px-4 py-2.5 text-left transition-colors cursor-pointer"
            >
              <span className="block text-[11px] font-medium text-slate-500">
                Travel dates
              </span>
              <span className="mt-1 flex items-center gap-2 text-[13.5px]">
                <span className="h-5 w-5 rounded-full bg-slate-200/90 text-slate-600 flex items-center justify-center shrink-0">
                  <Calendar className="h-3 w-3" />
                </span>
                {departDate ? (
                  <span className="font-semibold text-[#181A1F] truncate">
                    {formatRange(departDate, isRange ? returnDate : null)}
                  </span>
                ) : (
                  <span className="font-medium text-slate-400">Add</span>
                )}
              </span>
            </button>

          </div>

          {/* SEARCH CTA */}
          <button
            type="button"
            onClick={handleSearchClick}
            className="rounded-[14px] bg-[#181A1F] hover:bg-[#2A3945] text-white px-6 py-3.5 flex items-center justify-center gap-2 text-[13.5px] font-medium shadow-[0_12px_26px_-8px_rgba(24,26,31,0.48)] transition-all cursor-pointer shrink-0"
          >
            <Search className="h-4 w-4" strokeWidth={2} />
            <span>Search</span>
          </button>
        </div>

        {tripType === 'multi-city' && (
          <div className="mt-2.5 space-y-2.5">
            {extraLegs.map((leg, index) => (
              <div
                key={index}
                className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-2.5 items-center"
              >
                {airportSelect('From', leg.from, leg.to.code, (from) => updateLeg(index, { from }))}
                {airportSelect('To', leg.to, leg.from.code, (to) => updateLeg(index, { to }))}
                <label className="block rounded-[14px] bg-white/78 border border-white/90 px-4 py-2.5">
                  <span className="block text-[11px] font-medium text-slate-600">
                    Flight {index + 2} date
                  </span>
                  <input
                    type="date"
                    value={leg.date}
                    min={extraLegs[index - 1]?.date ?? departDate ?? todayIso()}
                    onChange={(event) => {
                      if (event.target.value) updateLeg(index, { date: event.target.value })
                    }}
                    className="mt-1 w-full bg-transparent text-[13.5px] font-semibold text-[#181A1F] focus:outline-none"
                  />
                </label>
                <button
                  type="button"
                  aria-label={`Remove flight ${index + 2}`}
                  disabled={extraLegs.length === 1}
                  onClick={() => onChangeExtraLegs(extraLegs.filter((_, i) => i !== index))}
                  className="h-9 w-9 rounded-full bg-white/70 hover:bg-white flex items-center justify-center text-slate-700 cursor-pointer disabled:opacity-35 disabled:cursor-default"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
            {extraLegs.length < MAX_LEGS - 1 && (
              <button
                type="button"
                onClick={addLeg}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/70 hover:bg-white px-4 py-2 text-[12.5px] font-medium text-[#181A1F] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add a flight
              </button>
            )}
          </div>
        )}

        {openMenu === 'dates' && (
          <div className="absolute inset-x-0 top-full z-50 mt-2 rounded-[24px] border border-white bg-[#F9FAFB] shadow-[0_34px_80px_-24px_rgba(15,23,42,0.42)]">
            <TravelCalendar
              range={isRange}
              start={departDate}
              end={returnDate}
              onChange={onChangeDates}
              getFare={getFare}
              canContinue={datesReady}
              summary={dateSummary}
              onContinue={handleSearchClick}
            />
          </div>
        )}
      </div>

      {/* Recent Search Pills */}
      <div className="relative z-10 mt-4 flex flex-wrap items-center gap-3 px-1">
        {RECENT_SEARCHES.map((recent) => (
          <button
            key={recent.id}
            type="button"
            onClick={() => onSelectRecent(recent)}
            className="group rounded-[14px] bg-white/62 hover:bg-white/84 backdrop-blur-xl border border-white/85 px-4 py-2.5 flex items-center gap-3 shadow-[0_8px_22px_-12px_rgba(15,23,42,0.16)] transition-all cursor-pointer"
          >
            <span className="h-7 w-7 rounded-full bg-slate-200/80 text-slate-600 flex items-center justify-center shrink-0">
              <History className="h-3.5 w-3.5" />
            </span>
            <span className="text-left">
              <span className="block text-[13px] font-semibold text-[#181A1F] leading-tight">
                {recent.origin.city} - {recent.destination.city}
              </span>
              <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-500">
                <Calendar className="h-3 w-3" />
                <span>
                  {formatRange(
                    addDays(todayIso(), recent.departIn),
                    addDays(todayIso(), recent.returnIn),
                  )}
                </span>
                <span>·</span>
                <span>{recent.guests}</span>
                <span>·</span>
                <span>{recent.cabinLabel}</span>
              </span>
            </span>
            <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-[#181A1F] group-hover:translate-x-0.5 transition-all ml-1" />
          </button>
        ))}
      </div>
    </div>
  )
}
