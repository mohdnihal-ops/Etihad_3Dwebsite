import {
  Armchair,
  Award,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  LayoutGrid,
  Luggage,
  Moon,
  Plane,
  RefreshCw,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CABIN_SECTIONS, type HeroCabinClass } from '@/features/hero/data/seatHeroData'
import {
  addDays,
  daysLater,
  findFlights,
  formatDay,
  formatFare,
  formatMinutes,
  formatTime,
  legTitle,
  lowestFare,
  type Currency,
  type FlightOption,
  type Leg,
  type Stopover,
  type TripType,
} from '@/features/booking/engine'
import { CABIN_NAMES, FARE_BRANDS, type FareBrand } from '@/features/booking/options'
import { FareEtihadOutroCard } from './FareEtihadOutroCard'
import { LINK_CLASS, StepTitle } from './ui'

export interface FlightChoice {
  flight: FlightOption
  cabin: HeroCabinClass
  brand: FareBrand
}

const CABINS: HeroCabinClass[] = ['economy', 'premium', 'business']
const SORTS = {
  price: 'Lowest fare',
  time: 'Shortest',
  early: 'Earliest',
} as const
type Sort = keyof typeof SORTS

export function TimeLine({ flight }: { flight: FlightOption }) {
  const first = flight.segments[0]
  const last = flight.segments[flight.segments.length - 1]
  const extraDays = daysLater(first, last)
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 sm:gap-5">
      <p className="text-[22px] sm:text-[24px] font-medium tracking-[-0.03em] tabular-nums leading-none">
        {formatTime(flight.depart, first.from)}
        <span className="mt-1.5 block text-[12px] font-normal tracking-normal text-slate-600">
          {first.from}
        </span>
      </p>
      <div className="text-center text-[12px] text-slate-600">
        <span>{formatMinutes(flight.minutes)}</span>
        <span className="my-1.5 flex items-center gap-1.5" aria-hidden="true">
          <span className="h-px flex-1 bg-slate-500/50" />
          <Plane className="h-3.5 w-3.5 rotate-45 fill-[#8E6936] text-[#8E6936]" />
          <span className="h-px flex-1 bg-slate-500/50" />
        </span>
        <span>{flight.segments.length === 1 ? 'Direct' : `1 stop, ${first.to}`}</span>
      </div>
      <p className="text-right text-[22px] sm:text-[24px] font-medium tracking-[-0.03em] tabular-nums leading-none">
        {formatTime(flight.arrive, last.to)}
        {extraDays > 0 && (
          <sup className="ml-0.5 text-[11px] font-semibold text-[#7A5627]">+{extraDays}</sup>
        )}
        <span className="mt-1.5 block text-[12px] font-normal tracking-normal text-slate-600">
          {last.to}
        </span>
      </p>
    </div>
  )
}

interface FlightsStepProps {
  legs: Leg[]
  tripType: TripType
  choices: (FlightChoice | null)[]
  legIndex: number
  preferredCabin: HeroCabinClass
  stopover: Stopover | null
  currency: Currency
  useMiles: boolean
  /** Earliest moment this leg may leave */
  notBefore: number
  minDate: string
  /** Offered only where a stopover is possible and none is planned */
  onAddStopover: (() => void) | null
  onRemoveStopover: () => void
  onEditLeg: (index: number) => void
  onChangeDate: (date: string) => void
  onChoose: (choice: FlightChoice) => void
}

export function FlightsStep(props: FlightsStepProps) {
  const {
    legs, tripType, choices, legIndex, preferredCabin, stopover, currency, useMiles, notBefore,
    minDate, onAddStopover, onRemoveStopover, onEditLeg, onChangeDate, onChoose,
  } = props
  const [sort, setSort] = useState<Sort>('price')
  const [open, setOpen] = useState<{ flightId: string; cabin: HeroCabinClass } | null>(null)
  const [detailsId, setDetailsId] = useState<string | null>(null)

  // Center the active date in the horizontally scrollable week strip across mobile & desktop
  const stripRef = useRef<HTMLDivElement>(null)
  const activeDate = legs[legIndex]?.date
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const strip = stripRef.current
      const day = strip?.querySelector<HTMLElement>('[aria-pressed="true"]')
      if (strip && day) {
        strip.scrollLeft = day.offsetLeft - (strip.clientWidth - day.offsetWidth) / 2
      }
    })
    return () => cancelAnimationFrame(id)
  }, [activeDate, legIndex])

  const allChosen = choices.every((choice) => choice !== null)
  const editing = legIndex < legs.length
  const money = (inr: number) => formatFare(inr, currency, useMiles)

  const chosenList = choices.map((choice, index) =>
    choice && index !== legIndex ? (
      <article
        key={legs[index].date + index}
        className="studio-glass-panel rounded-[22px] p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_auto] gap-4 items-center"
      >
        <div>
          <h2 className="flex items-center gap-2 text-[15px] font-medium">
            <span className="h-5 w-5 rounded-full bg-[#0B6E71] text-white flex items-center justify-center">
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
            {legTitle(index, tripType)}
          </h2>
          <p className="mt-1 text-[13px] text-slate-600">
            {formatDay(legs[index].date)}, {CABIN_NAMES[choice.cabin]} {choice.brand.name}
          </p>
        </div>
        <TimeLine flight={choice.flight} />
        <button type="button" onClick={() => onEditLeg(index)} className={`${LINK_CLASS} justify-self-start lg:justify-self-end`}>
          Change
        </button>
      </article>
    ) : null,
  )

  if (!editing) {
    return (
      <div className="page-enter">
        <StepTitle
          title={allChosen ? 'Your flights are set' : 'Choose your flights'}
          subtitle="Check the times, then add your guests."
        />
        <div className="space-y-3">{chosenList}</div>
      </div>
    )
  }

  const leg = legs[legIndex]
  const nights = stopover?.legIndex === legIndex ? stopover.nights : 0
  const flights = findFlights(leg, tripType, nights, notBefore)
  const cheapest = (flight: FlightOption) =>
    flight.fares[preferredCabin] ?? flight.fares.economy ?? Infinity
  const sorted = [...flights].sort((a, b) =>
    sort === 'price'
      ? cheapest(a) - cheapest(b)
      : sort === 'time'
        ? a.minutes - b.minutes
        : a.depart - b.depart,
  )
  const lowest = Math.min(...flights.map(cheapest))
  const shortest = Math.min(...flights.map((flight) => flight.minutes))
  const firstDay = [addDays(leg.date, -3), minDate].sort()[1]
  const days = Array.from({ length: 7 }, (_, index) => addDays(firstDay, index))
  const moveBy = (count: number) => {
    const next = addDays(leg.date, count)
    onChangeDate(next < minDate ? minDate : next)
  }

  return (
    <div className="page-enter" key={legIndex}>
      <StepTitle
        title={`${leg.from.city} to ${leg.to.city}`}
        subtitle={`${legTitle(legIndex, tripType)}. Prices are for one adult on this flight${useMiles ? ', in miles' : ''}.`}
      >
        <label className="studio-glass-pill inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px]">
          Sort by
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            className="bg-transparent font-semibold focus:outline-none cursor-pointer"
          >
            {Object.entries(SORTS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </StepTitle>

      <div className="space-y-3">{chosenList.slice(0, legIndex)}</div>

      {/* Day strip */}
      <div className="studio-glass-panel mt-3 flex items-center gap-1 rounded-[22px] p-2">
        <button
          type="button"
          aria-label="Earlier day"
          disabled={leg.date <= minDate}
          onClick={() => moveBy(-1)}
          className="h-10 w-8 shrink-0 flex items-center justify-center rounded-full hover:bg-white/70 cursor-pointer disabled:opacity-30 disabled:cursor-default"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div
          ref={stripRef}
          className="no-scrollbar relative grid min-w-0 flex-1 grid-flow-col auto-cols-[minmax(82px,1fr)] sm:auto-cols-[minmax(98px,1fr)] gap-1 overflow-x-auto snap-x snap-mandatory"
        >
          {days.map((date) => {
            const active = date === leg.date
            return (
              <button
                key={date}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeDate(date)}
                className={`snap-center rounded-[16px] px-1.5 sm:px-2 py-2 sm:py-2.5 text-center text-[11.5px] sm:text-[12.5px] transition-colors cursor-pointer ${
                  active ? 'bg-[#181A1F] text-white' : 'hover:bg-white/70'
                }`}
              >
                <span className={active ? 'text-white/80' : 'text-slate-600'}>
                  {formatDay(date)}
                </span>
                <span className="block font-semibold tabular-nums">
                  {money(lowestFare(leg.from.code, leg.to.code, date, preferredCabin, tripType))}
                </span>
              </button>
            )
          })}
        </div>
        <button
          type="button"
          aria-label="Later day"
          onClick={() => moveBy(1)}
          className="h-10 w-8 shrink-0 flex items-center justify-center rounded-full hover:bg-white/70 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Stopover */}
      {(nights > 0 || onAddStopover) && (
        <div className="studio-glass-panel mt-3 flex flex-wrap items-center gap-4 rounded-[22px] p-3 pr-5">
          <img
            src="/images/hero-abudhabi-skyline.jpg"
            alt=""
            className="hidden sm:block h-16 w-28 rounded-[14px] object-cover"
          />
          <p className="min-w-0 flex-1 basis-56 text-[13px] text-slate-600">
            <strong className="block text-[15px] font-medium text-[#181A1F]">
              {nights > 0
                ? `${nights} ${nights === 1 ? 'night' : 'nights'} in Abu Dhabi`
                : 'Break your journey in Abu Dhabi?'}
            </strong>
            {nights > 0
              ? 'Your onward flight waits for you. The hotel stay is included.'
              : 'Add a complimentary 1 or 2 night hotel stopover on this route.'}
          </p>
          <button
            type="button"
            onClick={() => (nights > 0 ? onRemoveStopover() : onAddStopover?.())}
            className={LINK_CLASS}
          >
            {nights > 0 ? 'Remove' : 'Add a stopover'}
          </button>
        </div>
      )}

      {/* Flights */}
      <div className="mt-3 space-y-3">
        {sorted.length === 0 && (
          <p className="studio-glass-panel rounded-[22px] p-8 text-center text-[14px] text-slate-700">
            No flights are left on this day. Choose another day above.
          </p>
        )}
        {sorted.map((flight) => {
          const openCabin = open?.flightId === flight.id ? open.cabin : null
          const showDetails = detailsId === flight.id
          return (
            <article key={flight.id} className="studio-glass-panel rounded-[22px] p-3 sm:p-4">
              <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-4 items-center">
                <div className="px-1 sm:px-2">
                  <TimeLine flight={flight} />
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-slate-600">
                    <span>
                      {flight.segments.map((segment) => segment.flightNo).join(' + ')}, A321neo
                    </span>
                    {cheapest(flight) === lowest && (
                      <span className="font-semibold text-[#0B6E71]">Lowest fare</span>
                    )}
                    {flight.minutes === shortest && (
                      <span className="font-semibold text-[#7A5627]">Shortest</span>
                    )}
                    <button
                      type="button"
                      aria-expanded={showDetails}
                      onClick={() => setDetailsId(showDetails ? null : flight.id)}
                      className="font-semibold text-[#181A1F] underline underline-offset-2 cursor-pointer"
                    >
                      Details
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2.5 items-stretch">
                  {CABINS.map((cabin) => {
                    const fare = flight.fares[cabin]
                    const active = openCabin === cabin
                    const left = flight.seatsLeft[cabin]
                    const accentBar =
                      cabin === 'business'
                        ? 'bg-[#B68B4E]'
                        : cabin === 'premium'
                          ? 'bg-[#0B8488]/80'
                          : 'bg-slate-400/55'

                    return (
                      <button
                        key={cabin}
                        type="button"
                        disabled={fare === null}
                        aria-expanded={active}
                        onClick={() => setOpen(active ? null : { flightId: flight.id, cabin })}
                        className={`group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[18px] px-3.5 pt-3.5 pb-3 text-left transition-all duration-200 enabled:cursor-pointer ${
                          active
                            ? 'bg-gradient-to-b from-[#23303B] to-[#171B20] text-white border border-[#D8B986]/60 shadow-[0_16px_34px_-14px_rgba(15,23,42,0.45),inset_0_1px_0_rgba(255,255,255,0.14)]'
                            : fare === null
                              ? 'bg-white/35 border border-white/60 text-slate-500 opacity-60'
                              : 'bg-white/62 enabled:hover:bg-white/90 backdrop-blur-[18px] border border-white/90 text-[#181A1F] shadow-[0_10px_26px_-14px_rgba(15,23,42,0.16),inset_0_1px_0_rgba(255,255,255,0.92)]'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute inset-x-0 top-0 h-[2.5px] transition-opacity ${accentBar} ${
                            active ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'
                          }`}
                        />

                        <div className="flex w-full items-center justify-between gap-1.5">
                          <span
                            className={`text-[12px] font-medium tracking-[-0.005em] ${
                              active
                                ? 'text-white/90'
                                : cabin === 'business'
                                  ? 'text-[#7A5627]'
                                  : 'text-slate-600'
                            }`}
                          >
                            {CABIN_NAMES[cabin]}
                          </span>
                          {fare !== null && (
                            <ChevronDown
                              className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                                active ? 'rotate-180 text-[#E6C78A]' : 'text-slate-400 group-hover:text-slate-700'
                              }`}
                            />
                          )}
                        </div>

                        <div className="mt-2">
                          {fare !== null && (
                            <span
                              className={`block text-[10px] font-medium uppercase tracking-[0.06em] ${
                                active ? 'text-white/55' : 'text-slate-400'
                              }`}
                            >
                              From
                            </span>
                          )}
                          <span
                            className={`mt-0.5 block text-[14px] sm:text-[15.5px] font-semibold tracking-[-0.02em] tabular-nums ${
                              fare === null
                                ? 'mt-3 text-slate-500 font-medium'
                                : active
                                  ? 'text-white'
                                  : 'text-[#181A1F]'
                            }`}
                          >
                            {fare === null ? 'Sold out' : money(fare)}
                          </span>
                        </div>

                        <div className="mt-1.5 min-h-[16px] flex items-center">
                          {left && fare !== null ? (
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                                active ? 'text-[#F3C9A8]' : 'text-[#A33A1B]'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`h-1.5 w-1.5 rounded-full ${
                                  active ? 'bg-[#F3C9A8]' : 'bg-[#B93822]'
                                }`}
                              />
                              {left} left
                            </span>
                          ) : fare !== null ? (
                            <span
                              className={`hidden sm:inline-block text-[10.5px] font-medium transition-opacity ${
                                active
                                  ? 'text-[#E6C78A] opacity-100'
                                  : 'text-slate-400 opacity-0 group-hover:opacity-100'
                              }`}
                            >
                              {active ? 'Choose tier below' : 'View tiers'}
                            </span>
                          ) : null}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {showDetails && <SegmentDetails flight={flight} nights={nights} />}

              {openCabin && flight.fares[openCabin] !== null && (() => {
                const brands = FARE_BRANDS[openCabin]
                const gridCols =
                  brands.length === 4
                    ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))_245px]'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                return (
                  <div className={`mt-4 grid ${gridCols} gap-3 items-stretch`}>
                    {brands.map((brand) => {
                      const recommended = Boolean(brand.recommended)
                      const totalFare = Math.floor((flight.fares[openCabin] ?? 0) * brand.factor)
                      const topStripClass =
                        brand.id === 'deluxe'
                          ? 'bg-[#2A3945]'
                          : recommended
                            ? 'bg-[#B68B4E]'
                            : 'bg-[#0B8488]'

                      return (
                        <div
                          key={brand.id}
                          className={`relative flex flex-col overflow-hidden rounded-[20px] backdrop-blur-[22px] border transition-all duration-200 ${
                            recommended
                              ? 'bg-[#FAF5EB]/78 border-[#E0C794]/90 shadow-[0_18px_42px_-16px_rgba(182,139,78,0.22),inset_0_1px_0_rgba(255,255,255,0.92)]'
                              : 'bg-white/62 border-white/85 shadow-[0_16px_38px_-18px_rgba(15,23,42,0.16),inset_0_1px_0_rgba(255,255,255,0.9)]'
                          }`}
                        >
                          {/* Top brand tier bar matching Etihad card header */}
                          <div className={`h-1.5 w-full ${topStripClass}`} />

                          {recommended && (
                            <span className="absolute top-1.5 left-4 rounded-b-[7px] bg-[#B68B4E] px-2.5 py-0.5 text-[10.5px] font-semibold tracking-[0.01em] text-white shadow-sm">
                              Recommended
                            </span>
                          )}

                          <div className="flex flex-1 flex-col p-4 pt-6">
                            {/* Title + Price row */}
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-[#181A1F]">
                                {brand.name}
                              </h3>
                              <div className="text-right">
                                <p className="text-[16px] font-semibold tracking-[-0.02em] tabular-nums text-[#181A1F]">
                                  {money(totalFare)}
                                </p>
                                <span className="block text-[10.5px] text-slate-500">
                                  per adult
                                </span>
                              </div>
                            </div>

                            {/* Primary Choose CTA matching reference placement */}
                            <button
                              type="button"
                              aria-label={`Choose ${CABIN_NAMES[openCabin]} ${brand.name}`}
                              onClick={() => {
                                setOpen(null)
                                onChoose({ flight, cabin: openCabin, brand })
                              }}
                              className={`mt-3 w-full rounded-full px-4 py-2 text-[13px] font-semibold transition-all cursor-pointer ${
                                recommended
                                  ? 'bg-[#B68B4E] hover:bg-[#9C743D] text-white shadow-sm'
                                  : brand.id === 'deluxe'
                                    ? 'bg-white/75 border border-[#2A3945]/45 text-[#181A1F] hover:bg-[#181A1F] hover:text-white'
                                    : 'bg-white/70 border border-slate-300/80 text-[#0B6E71] hover:bg-[#181A1F] hover:text-white hover:border-[#181A1F]'
                              }`}
                            >
                              Choose
                            </button>

                            {/* Structured Feature Categories with green check / red cross / amber fee icons */}
                            <div className="mt-4 space-y-3 border-t border-slate-300/45 pt-3.5 text-[12px] text-slate-700">
                              {/* Baggage */}
                              <div>
                                <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#181A1F]">
                                  <Luggage className="h-3.5 w-3.5 text-[#2A3945]" strokeWidth={1.9} />
                                  Baggage
                                </p>
                                <ul className="mt-1 space-y-1">
                                  <FarePerkRow
                                    status={brand.bagKg > 0 ? 'included' : 'none'}
                                    label={brand.bagLabel}
                                  />
                                </ul>
                              </div>

                              {/* Seat */}
                              <div>
                                <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#181A1F]">
                                  <Armchair className="h-3.5 w-3.5 text-[#2A3945]" strokeWidth={1.9} />
                                  Seat
                                </p>
                                <ul className="mt-1 space-y-1">
                                  <FarePerkRow
                                    status={brand.freeSeats !== 'none' ? 'included' : 'none'}
                                    label={brand.seatLabel}
                                  />
                                </ul>
                              </div>

                              {/* Flexibility */}
                              <div>
                                <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#181A1F]">
                                  <RefreshCw className="h-3.5 w-3.5 text-[#2A3945]" strokeWidth={1.9} />
                                  Flexibility
                                </p>
                                <ul className="mt-1 space-y-1">
                                  <FarePerkRow status={brand.changeStatus} label={brand.change} />
                                  <FarePerkRow status={brand.cancelStatus} label={brand.cancel} />
                                </ul>
                              </div>

                              {/* Extras */}
                              <div>
                                <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#181A1F]">
                                  <LayoutGrid className="h-3.5 w-3.5 text-[#2A3945]" strokeWidth={1.9} />
                                  Extras
                                </p>
                                <ul className="mt-1 space-y-1">
                                  <FarePerkRow
                                    status={brand.upgradeEligible ? 'included' : 'none'}
                                    label="Eligible to upgrade"
                                  />
                                  <FarePerkRow
                                    status={brand.priorityAccess ? 'included' : 'none'}
                                    label="Priority Access"
                                  />
                                  {brand.chauffeurLabel && (
                                    <FarePerkRow
                                      status={brand.chauffeurIncluded ? 'included' : 'none'}
                                      label={brand.chauffeurLabel}
                                    />
                                  )}
                                  <FarePerkRow
                                    status={brand.lounge ? 'included' : 'none'}
                                    label="Lounge access"
                                  />
                                  <FarePerkRow
                                    status={brand.wifi ? 'included' : 'none'}
                                    label="Free Wi-Fi"
                                  />
                                </ul>
                              </div>

                              {/* Etihad Guest */}
                              <div>
                                <p className="flex items-center gap-1.5 text-[12px] font-semibold text-[#181A1F]">
                                  <Award className="h-3.5 w-3.5 text-[#2A3945]" strokeWidth={1.9} />
                                  Etihad Guest
                                </p>
                                <ul className="mt-1 space-y-1">
                                  <FarePerkRow
                                    status="included"
                                    label={`${brand.milesEarned} miles per guest`}
                                  />
                                </ul>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}

                    {/* Crisp aerial flight video + slowed diagonal white Etihad logo reveal */}
                    <FareEtihadOutroCard key={`${flight.id}-${openCabin}`} />
                  </div>
                )
              })()}
              {openCabin && (
                <p className="mt-3 px-1 text-[12px] text-slate-600">
                  {CABIN_SECTIONS.find((section) => section.cabinClass === openCabin)?.baseLegroom}.
                  Select Comfort or Deluxe for complimentary seat selection in our 3D cabin view.
                </p>
              )}
            </article>
          )
        })}
      </div>
      <p className="mt-4 text-[12px] text-slate-600">
        Sample flights and fares, not live prices. Other currencies are approximate.
      </p>
    </div>
  )
}

function FarePerkRow({
  status,
  label,
}: {
  status: 'included' | 'fee' | 'none'
  label: string
}) {
  return (
    <li className="flex items-start gap-2 leading-snug">
      {status === 'included' ? (
        <Check
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D]"
          strokeWidth={2.4}
          aria-hidden="true"
        />
      ) : status === 'fee' ? (
        <DollarSign
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C27803]"
          strokeWidth={2.3}
          aria-hidden="true"
        />
      ) : (
        <X
          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C]"
          strokeWidth={2.4}
          aria-hidden="true"
        />
      )}
      <span className={status === 'none' ? 'text-slate-600' : 'text-[#181A1F]'}>{label}</span>
    </li>
  )
}

function SegmentDetails({ flight, nights }: { flight: FlightOption; nights: number }) {
  return (
    <ol className="mt-4 rounded-[18px] bg-white/60 p-4 text-[13px]">
      {flight.segments.map((segment, index) => {
        const next = flight.segments[index + 1]
        return (
          <li key={segment.id}>
            <p className="flex flex-wrap gap-x-3">
              <strong className="font-semibold tabular-nums">
                {formatTime(segment.depart, segment.from)} {segment.from} to{' '}
                {formatTime(segment.arrive, segment.to)} {segment.to}
              </strong>
              <span className="text-slate-600">
                {segment.flightNo}, {formatMinutes((segment.arrive - segment.depart) / 60_000)}
              </span>
            </p>
            {next && (
              <p className="my-3 flex items-center gap-2 text-[12.5px] text-[#7A5627]">
                <Moon className="h-3.5 w-3.5" />
                {formatMinutes((next.depart - segment.arrive) / 60_000)}{' '}
                {nights > 0 ? 'stopover' : 'connection'} in Abu Dhabi
              </p>
            )}
          </li>
        )
      })}
    </ol>
  )
}
