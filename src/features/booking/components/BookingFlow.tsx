import {
  Armchair,
  ArrowLeftRight,
  ArrowRight,
  Check,
  ChevronUp,
  CreditCard,
  LayoutGrid,
  Luggage,
  Plane,
  ShoppingBag,
  User,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import {
  addDays,
  CURRENCIES,
  fareUnits,
  formatDay,
  formatFare,
  formatMoney,
  formatRange,
  formatTime,
  guestLabel,
  HUB,
  localDay,
  todayIso,
  type Currency,
  type Leg,
  type Stopover,
  type TripSearch,
} from '@/features/booking/engine'
import {
  CABIN_NAMES,
  EXTRA_BAG_PRICE,
  EXTRA_BAG_STEP_KG,
  MEALS,
  seatFee,
  TRIP_EXTRAS,
} from '@/features/booking/options'
import { HashLink } from '@/features/site/components/primitives'
import { navigate } from '@/lib/hashRoute'
import { BagsStep, type BagChoices } from './BagsStep'
import { BookingSummaryCard } from './BookingSummaryCard'
import { EtihadStepLoader } from './EtihadStepLoader'
import { ExtrasStep } from './ExtrasStep'
import { FlightsStep, type FlightChoice } from './FlightsStep'
import { isGuestsStepValid } from '@/features/booking/guestValidation'
import {
  GUEST_FORM_ID,
  GuestsStep,
  type ContactDetails,
  type GuestDetails,
  type GuestType,
} from './GuestsStep'
import { Confirmation, PAYMENT_FORM_ID, PaymentStep, type PayMethod } from './PaymentStep'
import { SeatsStep, type BookedSegment, type SeatChoices } from './SeatsStep'
import { StopoverDialog } from './StopoverDialog'
import { PRIMARY_CLASS, SECONDARY_CLASS } from './ui'

const ALL_STEPS = [
  { id: 'flights', label: 'Flights', icon: Plane },
  { id: 'guests', label: 'Guests', icon: User },
  { id: 'seats', label: 'Seats', icon: Armchair },
  { id: 'bags', label: 'Bags', icon: Luggage },
  { id: 'extras', label: 'Extras', icon: LayoutGrid },
  { id: 'payment', label: 'Payment', icon: CreditCard },
] as const

const HOUR_MS = 3_600_000

/** A stop on the way out pushes a return that would no longer fit */
function fitLegs(legs: Leg[], stopover: Stopover | null): Leg[] {
  if (!stopover || stopover.legIndex !== 0 || legs.length < 2) return legs
  const earliest = addDays(legs[0].date, stopover.nights + 1)
  return legs[1].date >= earliest ? legs : [legs[0], { ...legs[1], date: earliest }]
}

function createReference(): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from(
    crypto.getRandomValues(new Uint8Array(6)),
    (value) => letters[value % letters.length],
  ).join('')
}

interface BookingFlowProps {
  trip: TripSearch
  requestedStep: string | null
  active: boolean
}

export function BookingFlow({ trip, requestedStep, active }: BookingFlowProps) {
  const { user, bookings, saveTicket, openProfile } = useAuth()
  const { tripType } = trip
  const [stopover, setStopover] = useState(trip.stopover)
  const [legs, setLegs] = useState(() => fitLegs(trip.legs, trip.stopover))
  const [choices, setChoices] = useState<(FlightChoice | null)[]>(() => trip.legs.map(() => null))
  const [legIndex, setLegIndex] = useState(0)
  const [asksStopover, setAsksStopover] = useState(false)

  const [guests, setGuests] = useState<GuestDetails[]>(() =>
    (
      [
        ['adult', trip.guests.adults],
        ['child', trip.guests.children],
        ['infant', trip.guests.infants],
      ] as [GuestType, number][]
    ).flatMap(([type, count]) =>
      Array.from({ length: count }, () => ({ type, title: 'Mr', first: '', last: '', dob: '' })),
    ),
  )
  const [contact, setContact] = useState<ContactDetails>({
    email: user?.email ?? '',
    phone: '',
  })
  const [guestsDone, setGuestsDone] = useState(false)
  const [seats, setSeats] = useState<SeatChoices>({})
  const [bags, setBags] = useState<BagChoices>({})
  const [bagsDone, setBagsDone] = useState(false)
  const [extras, setExtras] = useState<string[]>([])
  const [extrasDone, setExtrasDone] = useState(false)
  const [meals, setMeals] = useState<string[]>(() => guests.map(() => MEALS[0]))
  const [currency, setCurrency] = useState<Currency>('INR')
  const [useMiles, setUseMiles] = useState(trip.useMiles)
  const [method, setMethod] = useState<PayMethod>('card')
  const [reference, setReference] = useState<string | null>(null)
  const [showsPrice, setShowsPrice] = useState(false)
  // Read once, so the list does not change while someone is reading it
  const [openedAt] = useState(() => Date.now())

  const chosen = choices.filter((choice): choice is FlightChoice => choice !== null)
  const flightsDone = chosen.length === legs.length
  const hasSeatStep = !flightsDone || chosen.some((choice) => choice.brand.freeSeats !== 'none')
  const steps = hasSeatStep ? ALL_STEPS : ALL_STEPS.filter((item) => item.id !== 'seats')
  const seated = guests.filter((guest) => guest.type !== 'infant')

  const segments: BookedSegment[] = chosen.flatMap((choice) =>
    choice.flight.segments.map((segment) => ({
      key: `${segment.id}-${choice.cabin}`,
      segment,
      cabin: choice.cabin,
      brand: choice.brand,
    })),
  )
  const seatSegments = segments.filter((item) => item.brand.freeSeats !== 'none')
  const seatsComplete =
    !hasSeatStep ||
    (seatSegments.length > 0 &&
      seatSegments.every(
        (item) => (seats[item.key] ?? []).filter((seat) => seat !== null).length === seated.length,
      ))

  const lastLeg = legs[legs.length - 1]
  const guestsValid = isGuestsStepValid(guests, contact, lastLeg.date)

  /* Strictly sequential steps: each step unlocks only after completing the one before it */
  let furthest = 0
  if (flightsDone) {
    furthest = 1
    if (guestsDone && guestsValid) {
      furthest = 2
      if (!hasSeatStep || seatsComplete) {
        if (hasSeatStep) furthest = 3
        if (bagsDone) {
          furthest = hasSeatStep ? 4 : 3
          if (extrasDone) {
            furthest = steps.length - 1
          }
        }
      }
    }
  }
  const normalizedRequest = !hasSeatStep && requestedStep === 'seats' ? 'bags' : requestedStep
  const requested = steps.findIndex((item) => item.id === normalizedRequest)
  const stepIndex = Math.min(Math.max(requested, 0), furthest)
  const step = steps[stepIndex].id
  const goTo = (index: number) => navigate(`#/book/${steps[index].id}`)

  const viewKey = reference && flightsDone ? 'confirmation' : step
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const stepLoading = active && loadedKey !== viewKey

  useEffect(() => {
    if (!active) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => setLoadedKey(viewKey), reduced ? 140 : 650)
    return () => window.clearTimeout(timer)
  }, [active, viewKey])

  /* ---------- Price ---------- */
  const formatPrice = (inr: number) => formatMoney(inr, currency)
  const fares = chosen.reduce(
    (sum, { flight, cabin, brand }) =>
      sum + Math.floor((flight.fares[cabin] ?? 0) * brand.factor) * fareUnits(trip.guests),
    0,
  )
  const seatCost = seatSegments.reduce(
    (sum, item) =>
      sum +
      (seats[item.key] ?? []).reduce(
        (fees, seat) => fees + (seat ? seatFee(seat, item.cabin, item.brand) : 0),
        0,
      ),
    0,
  )
  const bagCost =
    (Object.values(bags).reduce((sum, kg) => sum + kg, 0) / EXTRA_BAG_STEP_KG) * EXTRA_BAG_PRICE
  const onlyCabin =
    chosen.length > 0 && chosen.every((choice) => choice.cabin === chosen[0].cabin)
      ? chosen[0].cabin
      : null
  const extraCost = TRIP_EXTRAS.filter(
    (extra) => extras.includes(extra.id) && (!onlyCabin || extra.includedIn !== onlyCabin),
  ).reduce((sum, extra) => sum + extra.price * seated.length, 0)
  const addOns = seatCost + bagCost + extraCost
  const total = useMiles
    ? `${formatFare(fares, currency, true)}${addOns ? ` + ${formatPrice(addOns)}` : ''}`
    : formatPrice(fares + addOns)

  /* ---------- Flights ---------- */
  const previousChoice = choices[legIndex - 1]
  const previousArrival = previousChoice?.flight.arrive
  const minDate =
    legIndex === 0
      ? todayIso()
      : previousChoice
        ? localDay(previousChoice.flight.arrive, legs[legIndex]?.from.code ?? '')
        : legs[legIndex - 1].date
  const canStop =
    tripType !== 'multi-city' &&
    legs.every((leg) => leg.from.code !== HUB && leg.to.code !== HUB)

  /** Clears this flight and the ones after it, which depend on its arrival */
  const restartFrom = (index: number, nextLegs: Leg[]) => {
    for (let i = index + 1; i < nextLegs.length; i += 1) {
      if (nextLegs[i].date < nextLegs[i - 1].date) {
        nextLegs = nextLegs.map((leg, j) => (j === i ? { ...leg, date: nextLegs[i - 1].date } : leg))
      }
    }
    setLegs(nextLegs)
    // Ages are checked against the last travel day
    setGuestsDone(false)
    setBagsDone(false)
    setExtrasDone(false)
    setChoices(choices.map((choice, i) => (i < index ? choice : null)))
    setLegIndex(index)
  }

  const handleChoose = (choice: FlightChoice) => {
    const next = choices.map((item, index) => {
      if (index === legIndex) return choice
      // A new earlier flight may land after a later one leaves
      return index > legIndex && item && item.flight.depart < choice.flight.arrive + HOUR_MS
        ? null
        : item
    })
    setChoices(next)
    const open = next.indexOf(null)
    if (open >= 0) {
      const code = legs[open].from.code
      const arrival = next[open - 1]?.flight.arrive
      const earliest = arrival === undefined ? legs[open].date : localDay(arrival, code)
      if (legs[open].date < earliest) {
        setLegs(legs.map((leg, i) => (i === open ? { ...leg, date: earliest } : leg)))
      }
    }
    setLegIndex(open >= 0 ? open : legs.length)
    window.scrollTo({ top: 0 })
  }

  const applyStopover = (next: Stopover | null) => {
    setAsksStopover(false)
    const from = Math.min(next?.legIndex ?? Infinity, stopover?.legIndex ?? Infinity)
    setStopover(next)
    restartFrom(from === Infinity ? 0 : from, fitLegs(legs, next))
  }

  const cityName = (code: string) => {
    if (code === HUB) return 'Abu Dhabi'
    const airport = legs.flatMap((leg) => [leg.from, leg.to]).find((item) => item.code === code)
    return airport?.city ?? code
  }

  const summary = { legs, tripType, choices: chosen, guests, segments, seats }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-6 pt-3 sm:pt-5">
      {/* Trip bar and steps */}
      <header
        className="rounded-[26px] border border-white/15 px-4 sm:px-7 py-4 text-white shadow-[0_24px_54px_-18px_rgba(15,23,42,0.45)] print:hidden"
        style={{ background: 'linear-gradient(180deg, #2A3945 0%, #1F2A33 55%, #181B20 100%)' }}
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <HashLink href="#top" className="shrink-0">
            <img
              src="/images/etihad-logo.png"
              alt="Etihad Beyond Borders, home"
              className="h-8 w-auto"
            />
          </HashLink>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13.5px]">
            <span className="inline-flex items-center gap-2 font-medium">
              {legs[0].from.city}
              {tripType === 'round-trip' ? (
                <ArrowLeftRight className="h-3.5 w-3.5 text-[#D8B986]" aria-label="to and from" />
              ) : (
                <ArrowRight className="h-3.5 w-3.5 text-[#D8B986]" aria-label="to" />
              )}
              {tripType === 'multi-city' ? lastLeg.to.city : legs[0].to.city}
            </span>
            <span className="text-white/80">
              {formatRange(legs[0].date, legs.length > 1 ? lastLeg.date : null)}
            </span>
            <span className="text-white/80">{guestLabel(trip.guests)}</span>
            {!reference && (
              <HashLink
                href="#booking"
                className="font-medium border-b border-[#D8B986] hover:border-white pb-0.5"
              >
                Modify
              </HashLink>
            )}
          </p>
          {!reference && (
            <div className="ml-auto flex items-center gap-3 text-[13px]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useMiles}
                  onChange={(event) => setUseMiles(event.target.checked)}
                  className="h-4 w-4 accent-[#B68B4E]"
                />
                Use miles
              </label>
              <select
                aria-label="Currency"
                value={currency}
                onChange={(event) => setCurrency(event.target.value as Currency)}
                className="rounded-full border border-white/30 bg-[#2A3945] px-3 py-1.5 font-medium text-white cursor-pointer"
              >
                {CURRENCIES.map((code) => (
                  <option key={code}>{code}</option>
                ))}
              </select>
              <div className="flex items-center gap-1 rounded-full border border-white/25 bg-white/10 p-0.5">
                <button
                  type="button"
                  onClick={() => openProfile('profile')}
                  aria-label={user ? 'Open passenger profile' : 'Sign in'}
                  className="h-7 w-7 rounded-full overflow-hidden bg-[#C9D5E6] text-[#181A1F] text-[10.5px] font-bold flex items-center justify-center cursor-pointer"
                >
                  {user?.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
                  ) : user ? (
                    user.initials
                  ) : (
                    <User className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openProfile('cart')}
                  aria-label={`Open ticket cart (${bookings.length} saved)`}
                  className="relative h-7 px-2 rounded-full text-white/90 hover:bg-white/10 inline-flex items-center gap-1 text-[11.5px] font-medium cursor-pointer"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span className="tabular-nums">{bookings.length}</span>
                </button>
              </div>
            </div>
          )}
        </div>
        {!reference && (
          <ol
            aria-label="Booking steps"
            className="no-scrollbar mt-4 flex items-center gap-1 overflow-x-auto border-t border-white/12 pt-3"
          >
            {steps.map((item, index) => {
              const current = index === stepIndex
              const done = index < stepIndex
              return (
                <li key={item.id} className="flex items-center justify-center gap-1 max-sm:flex-auto sm:flex-1 sm:last:flex-none">
                  <button
                    type="button"
                    disabled={index > furthest}
                    aria-current={current ? 'step' : undefined}
                    onClick={() => goTo(index)}
                    className={`inline-flex items-center gap-2 rounded-full p-1 sm:pr-3 text-[13px] font-medium transition-colors enabled:cursor-pointer enabled:hover:bg-white/10 disabled:opacity-45 disabled:cursor-not-allowed ${
                      current ? 'text-white' : done ? 'text-white/85' : 'text-white/60'
                    }`}
                  >
                    <span
                      className={`h-7 w-7 sm:h-8 sm:w-8 rounded-full flex items-center justify-center ${
                        current
                          ? 'bg-[#B68B4E] text-white'
                          : done
                            ? 'bg-white/20'
                            : 'border border-white/30'
                      }`}
                    >
                      {done ? <Check className="h-4 w-4" /> : <item.icon className="h-4 w-4" />}
                    </span>
                    <span className={current ? '' : 'hidden sm:inline'}>{item.label}</span>
                  </button>
                  {index < steps.length - 1 && (
                    <span aria-hidden="true" className="hidden sm:block h-px flex-1 bg-white/20" />
                  )}
                </li>
              )
            })}
          </ol>
        )}
      </header>

      <div className="px-1 sm:px-3 pt-7 pb-10 text-[#181A1F]">
        {reference && flightsDone ? (
          <Confirmation {...summary} reference={reference} method={method} total={total} />
        ) : step === 'flights' ? (
          <FlightsStep
            legs={legs}
            tripType={tripType}
            choices={choices}
            legIndex={legIndex}
            preferredCabin={trip.cabin}
            stopover={stopover}
            currency={currency}
            useMiles={useMiles}
            notBefore={(previousArrival ?? openedAt) + HOUR_MS}
            minDate={minDate}
            onAddStopover={canStop && !stopover ? () => setAsksStopover(true) : null}
            onRemoveStopover={() => applyStopover(null)}
            onEditLeg={setLegIndex}
            onChangeDate={(date) =>
              restartFrom(
                legIndex,
                fitLegs(legs.map((leg, i) => (i === legIndex ? { ...leg, date } : leg)), stopover),
              )
            }
            onChoose={handleChoose}
          />
        ) : step === 'seats' ? (
          active && (
            <SeatsStep
              segments={seatSegments}
              guests={seated}
              infants={trip.guests.infants}
              seats={seats}
              cityName={cityName}
              formatPrice={formatPrice}
              onChangeSeats={setSeats}
            />
          )
        ) : (
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-6">
            <div>
              {step === 'guests' ? (
                <GuestsStep
                  guests={guests}
                  contact={contact}
                  lastDay={lastLeg.date}
                  onChangeGuests={(next) => {
                    setGuests(next)
                    setGuestsDone(false)
                    setBagsDone(false)
                    setExtrasDone(false)
                  }}
                  onChangeContact={(next) => {
                    setContact(next)
                    if (!isGuestsStepValid(guests, next, lastLeg.date)) {
                      setGuestsDone(false)
                      setBagsDone(false)
                      setExtrasDone(false)
                    }
                  }}
                  onDone={() => {
                    setGuestsDone(true)
                    goTo(2)
                  }}
                />
              ) : step === 'bags' ? (
                <BagsStep
                  legs={legs}
                  choices={chosen}
                  guests={seated}
                  bags={bags}
                  formatPrice={formatPrice}
                  onChange={setBags}
                />
              ) : step === 'extras' ? (
                <ExtrasStep
                  guests={seated}
                  cabin={onlyCabin}
                  extras={extras}
                  meals={meals}
                  formatPrice={formatPrice}
                  onChangeExtras={setExtras}
                  onChangeMeals={setMeals}
                />
              ) : (
                <PaymentStep
                  {...summary}
                  method={method}
                  onChangeMethod={setMethod}
                  onConfirm={() => {
                    const nextRef = createReference()
                    setReference(nextRef)
                    window.scrollTo({ top: 0 })

                    const routeTitle =
                      tripType === 'multi-city'
                        ? `${legs[0].from.city} to ${lastLeg.to.city}`
                        : `${legs[0].from.city} to ${legs[0].to.city}`
                    void saveTicket({
                      bookingRef: nextRef,
                      status: method,
                      tripType,
                      routeTitle,
                      totalDisplay: total,
                      currency,
                      payload: {
                        legs: legs.map((leg, idx) => {
                          const choice = chosen[idx]
                          const segs = choice?.flight.segments ?? []
                          const first = segs[0]
                          const last = segs[segs.length - 1]
                          return {
                            fromCity: leg.from.city,
                            fromCode: leg.from.code,
                            toCity: leg.to.city,
                            toCode: leg.to.code,
                            date: formatDay(leg.date),
                            departTime: first ? formatTime(first.depart, first.from) : '',
                            arriveTime: last ? formatTime(last.arrive, last.to) : '',
                            cabin: choice ? CABIN_NAMES[choice.cabin] : '',
                            brandName: choice?.brand.name ?? '',
                            flightNumbers: segs.map((s) => s.flightNo),
                          }
                        }),
                        guests: guests.map((g, idx) =>
                          g.first ? `${g.title} ${g.first} ${g.last}`.trim() : `Guest ${idx + 1}`,
                        ),
                        seats: chosen.map((choice) =>
                          guests.map((_, guestIdx) =>
                            choice.flight.segments
                              .map((seg) => seats[`${seg.id}-${choice.cabin}`]?.[guestIdx])
                              .filter((s): s is string => Boolean(s))
                              .join('/'),
                          ),
                        ),
                        totalDisplay: total,
                        currency,
                        method,
                      },
                    })
                  }}
                />
              )}
            </div>

            {flightsDone && (
              <div className="mt-6 lg:mt-0 lg:sticky lg:top-4">
                <BookingSummaryCard
                  legs={legs}
                  tripType={tripType}
                  choices={chosen}
                  guests={guests}
                  guestCounts={trip.guests}
                  segments={segments}
                  seats={seats}
                  bags={bags}
                  extras={extras}
                  onlyCabin={onlyCabin}
                  fares={fares}
                  seatCost={seatCost}
                  bagCost={bagCost}
                  extraCost={extraCost}
                  total={total}
                  useMiles={useMiles}
                  currency={currency}
                  formatPrice={formatPrice}
                  formatFareText={(inr) => formatFare(inr, currency, useMiles)}
                  cityName={cityName}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Running total */}
      {!reference && chosen.length > 0 && (
        <div className="sticky bottom-3 z-30 rounded-[20px] sm:rounded-[24px] border border-white bg-white/88 px-3.5 sm:px-6 py-2.5 sm:py-3 text-[#181A1F] shadow-[0_24px_60px_-18px_rgba(15,23,42,0.45)] backdrop-blur-[28px]">
          {showsPrice && (
            <dl className="mb-3 grid grid-cols-[1fr_auto] gap-y-1.5 border-b border-slate-500/20 pb-3 text-[13.5px] tabular-nums">
              {(
                [
                  [`Flights, ${guestLabel(trip.guests).toLowerCase()}`, formatFare(fares, currency, useMiles)],
                  ['Seats', formatPrice(seatCost)],
                  ['Extra baggage', formatPrice(bagCost)],
                  ['Extras', formatPrice(extraCost)],
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-slate-600">{label}</dt>
                  <dd className="text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          )}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-expanded={showsPrice}
              onClick={() => setShowsPrice(!showsPrice)}
              className="mr-auto min-w-0 text-left cursor-pointer"
            >
              <span className="flex items-center gap-1 text-[11px] sm:text-[12px] text-slate-600">
                {flightsDone ? 'Total' : 'So far'}
                <ChevronUp
                  className={`h-3.5 w-3.5 transition-transform ${showsPrice ? 'rotate-180' : ''}`}
                />
              </span>
              <span
                role="status"
                className="block truncate text-[15.5px] sm:text-[20px] font-semibold tracking-[-0.02em] tabular-nums"
              >
                {total}
              </span>
            </button>
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={() => goTo(stepIndex - 1)}
                className={`${SECONDARY_CLASS} shrink-0 max-sm:px-3.5 max-sm:py-2 max-sm:text-[12.5px]`}
              >
                Back
              </button>
            )}
            {step === 'guests' || step === 'payment' ? (
              <button
                key={step}
                type="submit"
                form={step === 'guests' ? GUEST_FORM_ID : PAYMENT_FORM_ID}
                disabled={step === 'guests' && !guestsValid}
                className={`${PRIMARY_CLASS} shrink-0 max-sm:px-4 max-sm:py-2 max-sm:text-[12.5px]`}
              >
                {step === 'guests' ? (
                  'Continue'
                ) : method === 'hold' ? (
                  <>
                    <span>Hold</span>
                    <span className="hidden sm:inline"> this fare</span>
                  </>
                ) : (
                  <>
                    <span>Confirm</span>
                    <span className="hidden sm:inline"> booking</span>
                  </>
                )}
              </button>
            ) : (
              <button
                key="next"
                type="button"
                disabled={!flightsDone || (step === 'seats' && !seatsComplete)}
                onClick={() => {
                  if (step === 'bags') setBagsDone(true)
                  if (step === 'extras') setExtrasDone(true)
                  goTo(stepIndex + 1)
                }}
                className={`${PRIMARY_CLASS} shrink-0 max-sm:px-4 max-sm:py-2 max-sm:text-[12.5px]`}
              >
                Continue
              </button>
            )}
          </div>
        </div>
      )}

      {asksStopover && (
        <StopoverDialog
          trip={{ ...trip, legs }}
          onClose={() => setAsksStopover(false)}
          onSkip={() => setAsksStopover(false)}
          onAdd={applyStopover}
        />
      )}

      <EtihadStepLoader visible={active && stepLoading} />
    </div>
  )
}
