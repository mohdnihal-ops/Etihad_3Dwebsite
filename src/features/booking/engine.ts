import type { HeroCabinClass } from '@/features/hero/data/seatHeroData'
import {
  EXTRA_INSPIRED_DESTINATIONS,
  KOLKATA_DESTINATIONS,
  type LandingAirportOption,
} from '@/features/landing/data/landingData'

/* ---------- Types ---------- */

export type TripType = 'round-trip' | 'one-way' | 'multi-city'

export interface GuestCounts {
  adults: number
  children: number
  infants: number
}

export interface Leg {
  from: LandingAirportOption
  to: LandingAirportOption
  /** Local departure day, YYYY-MM-DD */
  date: string
}

export interface Stopover {
  nights: number
  legIndex: number
}

export interface TripSearch {
  /** New for each search, so a new search starts a fresh booking */
  id: number
  tripType: TripType
  useMiles: boolean
  legs: Leg[]
  guests: GuestCounts
  cabin: HeroCabinClass
  stopover: Stopover | null
}

export interface Segment {
  id: string
  from: string
  to: string
  flightNo: string
  /** UTC milliseconds */
  depart: number
  arrive: number
}

export interface FlightOption {
  id: string
  segments: Segment[]
  depart: number
  arrive: number
  minutes: number
  /** Lowest fare for one adult in INR, or null when sold out */
  fares: Record<HeroCabinClass, number | null>
  seatsLeft: Partial<Record<HeroCabinClass, number>>
}

/* ---------- Dates ---------- */

const DAY_MS = 86_400_000

export function toIso(year: number, month: number, day: number): string {
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10)
}

export function todayIso(): string {
  const now = new Date()
  return toIso(now.getFullYear(), now.getMonth(), now.getDate())
}

export function addDays(iso: string, days: number): string {
  return new Date(Date.parse(iso) + days * DAY_MS).toISOString().slice(0, 10)
}

export function formatDay(iso: string, options?: Intl.DateTimeFormatOptions): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    ...(options ?? { weekday: 'short', day: 'numeric', month: 'short' }),
  })
}

export function formatRange(start: string, end?: string | null): string {
  const short = { day: 'numeric', month: 'short' } as const
  return end ? `${formatDay(start, short)} - ${formatDay(end, short)}` : formatDay(start, short)
}

/* ---------- Airports ---------- */

export const HUB = 'AUH'

/** Latitude, longitude, time zone */
const GEO: Record<string, [number, number, string]> = {
  CCU: [22.65, 88.45, 'Asia/Kolkata'],
  GOT: [57.66, 12.28, 'Europe/Stockholm'],
  YYC: [51.13, -114.01, 'America/Edmonton'],
  AUH: [24.43, 54.65, 'Asia/Dubai'],
  HND: [35.55, 139.78, 'Asia/Tokyo'],
  ZRH: [47.46, 8.55, 'Europe/Zurich'],
  LUX: [49.63, 6.21, 'Europe/Luxembourg'],
  CDG: [49.01, 2.55, 'Europe/Paris'],
  BOS: [42.36, -71.01, 'America/New_York'],
  YYZ: [43.68, -79.63, 'America/Toronto'],
  JFK: [40.64, -73.78, 'America/New_York'],
  IAD: [38.95, -77.46, 'America/New_York'],
  LHR: [51.47, -0.45, 'Europe/London'],
  DEL: [28.57, 77.1, 'Asia/Kolkata'],
  BOM: [19.09, 72.87, 'Asia/Kolkata'],
  BLR: [13.2, 77.71, 'Asia/Kolkata'],
  COK: [10.15, 76.4, 'Asia/Kolkata'],
  DXB: [25.25, 55.36, 'Asia/Dubai'],
  SIN: [1.36, 103.99, 'Asia/Singapore'],
  ACC: [5.61, -0.17, 'Africa/Accra'],
}
/** Used for a city typed in by hand that is not in the list */
const UNKNOWN_GEO: [number, number, string] = [28, 77, 'Asia/Dubai']

const geo = (code: string) => GEO[code] ?? UNKNOWN_GEO

function zoneOffset(utc: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(utc)
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value)
  return (
    Date.UTC(read('year'), read('month') - 1, read('day'), read('hour'), read('minute')) - utc
  )
}

function localToUtc(iso: string, minutes: number, timeZone: string): number {
  const wall = Date.parse(iso) + minutes * 60_000
  return wall - zoneOffset(wall - zoneOffset(wall, timeZone), timeZone)
}

export function formatTime(utc: number, code: string): string {
  return new Date(utc).toLocaleTimeString('en-GB', {
    timeZone: geo(code)[2],
    hour: '2-digit',
    minute: '2-digit',
  })
}

/** Local calendar day at an airport */
export function localDay(utc: number, code: string): string {
  return new Date(utc + zoneOffset(utc, geo(code)[2])).toISOString().slice(0, 10)
}

export function daysLater(from: Segment, to: Segment): number {
  return Math.round(
    (Date.parse(localDay(to.arrive, to.to)) - Date.parse(localDay(from.depart, from.from))) /
      DAY_MS,
  )
}

export function formatMinutes(minutes: number): string {
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  const rest = Math.round(minutes % 60)
  return [days && `${days}d`, hours && `${hours}h`, rest && `${rest}m`].filter(Boolean).join(' ')
}

function flightMinutes(from: string, to: string): number {
  const [lat1, lon1] = geo(from)
  const [lat2, lon2] = geo(to)
  const rad = Math.PI / 180
  const a =
    Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2
  const km = 12_742 * Math.asin(Math.sqrt(a))
  return Math.round((km / 850) * 12 + 7) * 5
}

/* ---------- Sample fares and flights ---------- */

function hash(text: string): number {
  let value = 2166136261
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619)
  return (value ^ (value >>> 13)) >>> 0
}

const CABIN_FACTOR: Record<HeroCabinClass, number> = { economy: 1, premium: 1.55, business: 3.1 }

/** Lowest round-trip fare. The deal cards on the site are the source, so both always agree. */
function roundTripFare(from: string, to: string, cabin: HeroCabinClass): number {
  const deals = [...KOLKATA_DESTINATIONS, ...EXTRA_INSPIRED_DESTINATIONS]
  const deal =
    deals.find((item) => item.code === to) ?? deals.find((item) => item.code === from)
  if (deal) {
    const fare = Number(deal.fareInr.replace(/\D/g, ''))
    const dealCabin = deal.cabin === 'first' ? 'business' : deal.cabin
    return (fare / CABIN_FACTOR[dealCabin]) * CABIN_FACTOR[cabin]
  }
  const known: Record<string, number> = { AUH: 32490, YYC: 186266 }
  const economy =
    known[to] ?? known[from] ?? 44_000 + (hash([from, to].sort().join()) % 24) * 1000
  return economy * CABIN_FACTOR[cabin]
}

const TRIP_SHARE: Record<TripType, number> = {
  'round-trip': 0.5,
  'one-way': 0.6,
  'multi-city': 0.55,
}
const DAY_FACTORS = [1, 1, 1.04, 1.09, 1.14, 1.22, 1.3]

/** Lowest fare for one adult on one leg and day */
export function lowestFare(
  from: string,
  to: string,
  date: string,
  cabin: HeroCabinClass,
  tripType: TripType,
): number {
  const day = DAY_FACTORS[hash(`${from}${to}${date}`) % DAY_FACTORS.length]
  return Math.floor(roundTripFare(from, to, cabin) * TRIP_SHARE[tripType] * day)
}

const DEPARTURES = [200, 585, 870, 1260]
const CONNECTIONS = [130, 95, 185, 310]
const FLIGHT_FACTORS = [1, 1.08, 1.05, 1.02]

export function findFlights(
  leg: Leg,
  tripType: TripType,
  stopoverNights: number,
  /** Leave out flights before this moment */
  notBefore: number,
): FlightOption[] {
  const from = leg.from.code
  const to = leg.to.code
  // Only route via Abu Dhabi when the traveler opts into an Abu Dhabi stopover
  const direct = from === HUB || to === HUB || stopoverNights === 0
  const minutesOf = (depart: number, arrive: number) => (arrive - depart) / 60_000

  return DEPARTURES.map((departure, index): FlightOption => {
    const id = `${from}${to}-${leg.date}-${index}-${stopoverNights}`
    const flightNo = (a: string, b: string) => `EY ${200 + (hash(`${a}${b}${index}`) % 700)}`
    const depart = localToUtc(leg.date, departure, geo(from)[2])
    const segments: Segment[] = []
    if (direct) {
      segments.push({
        id: `${id}-1`,
        from,
        to,
        flightNo: flightNo(from, to),
        depart,
        arrive: depart + flightMinutes(from, to) * 60_000,
      })
    } else {
      const land = depart + flightMinutes(from, HUB) * 60_000
      const onward = land + CONNECTIONS[index] * 60_000 + stopoverNights * DAY_MS
      segments.push(
        { id: `${id}-1`, from, to: HUB, flightNo: flightNo(from, HUB), depart, arrive: land },
        {
          id: `${id}-2`,
          from: HUB,
          to,
          flightNo: flightNo(HUB, to),
          depart: onward,
          arrive: onward + flightMinutes(HUB, to) * 60_000,
        },
      )
    }
    const arrive = segments[segments.length - 1].arrive
    const roll = hash(id)
    const fare = (cabin: HeroCabinClass) =>
      Math.floor(lowestFare(from, to, leg.date, cabin, tripType) * FLIGHT_FACTORS[index])
    return {
      id,
      segments,
      depart,
      arrive,
      minutes: minutesOf(depart, arrive),
      fares: {
        economy: fare('economy'),
        premium: index === 2 && roll % 3 === 0 ? null : fare('premium'),
        business: index === 3 && roll % 2 === 0 ? null : fare('business'),
      },
      seatsLeft: roll % 3 === 1 ? { business: 1 + (roll % 4) } : {},
    }
  }).filter((flight) => flight.depart > notBefore)
}

/* ---------- Money ---------- */

/** Approximate, for display in this concept only */
const PER_INR = { INR: 1, USD: 1 / 84, AED: 1 / 22.9, EUR: 1 / 91, GBP: 1 / 107 }
export type Currency = keyof typeof PER_INR
export const CURRENCIES = Object.keys(PER_INR) as Currency[]

export function formatMoney(inr: number, currency: Currency): string {
  return `${currency} ${Math.round(inr * PER_INR[currency]).toLocaleString('en-US')}`
}

/** Same rate as the miles prices on the deal cards */
export function toMiles(inr: number): number {
  return Math.round(inr * 1.4418)
}

export function formatFare(inr: number, currency: Currency, useMiles: boolean): string {
  return useMiles
    ? `${toMiles(inr).toLocaleString('en-US')} miles`
    : formatMoney(inr, currency)
}

/** Children pay 75% and infants 10% of the adult fare */
export function fareUnits(guests: GuestCounts): number {
  return guests.adults + guests.children * 0.75 + guests.infants * 0.1
}

export function guestLabel(guests: GuestCounts): string {
  const total = guests.adults + guests.children + guests.infants
  return `${total} ${total === 1 ? 'Guest' : 'Guests'}`
}

export function legTitle(index: number, tripType: TripType): string {
  if (tripType === 'multi-city') return `Flight ${index + 1}`
  return index === 0 ? 'Outbound flight' : 'Return flight'
}
