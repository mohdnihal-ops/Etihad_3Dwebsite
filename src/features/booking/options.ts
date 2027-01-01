import {
  Armchair,
  Car,
  FastForward,
  ShieldCheck,
  Sofa,
  Wifi,
  type LucideIcon,
} from 'lucide-react'
import {
  getSeatMetadata,
  type HeroCabinClass,
} from '@/features/hero/data/seatHeroData'

export const CABIN_NAMES: Record<HeroCabinClass, string> = {
  economy: 'Economy',
  premium: 'Premium',
  business: 'Business',
}

export interface FareBrand {
  id: string
  name: string
  recommended?: boolean
  factor: number
  bagKg: number
  bagLabel: string
  /** Which seats are free to choose */
  freeSeats: 'none' | 'standard' | 'all'
  seatLabel: string
  change: string
  changeStatus: 'included' | 'fee' | 'none'
  cancel: string
  cancelStatus: 'included' | 'fee' | 'none'
  upgradeEligible: boolean
  priorityAccess: boolean
  chauffeurLabel: string | null
  chauffeurIncluded: boolean
  lounge: boolean
  wifi: boolean
  milesEarned: string
}

/** Economy follows Etihad's published fare rules; Premium and Business follow Etihad's Value / Comfort / Deluxe structure. */
export const FARE_BRANDS: Record<HeroCabinClass, FareBrand[]> = {
  economy: [
    {
      id: 'basic',
      name: 'Basic',
      factor: 1,
      bagKg: 0,
      bagLabel: 'Cabin bag only',
      freeSeats: 'none',
      seatLabel: 'Free seat selection',
      change: 'Changes not permitted',
      changeStatus: 'none',
      cancel: 'Refund not permitted',
      cancelStatus: 'none',
      upgradeEligible: false,
      priorityAccess: false,
      chauffeurLabel: null,
      chauffeurIncluded: false,
      lounge: false,
      wifi: false,
      milesEarned: '25%',
    },
    {
      id: 'value',
      name: 'Value',
      factor: 1.09,
      bagKg: 25,
      bagLabel: '25kg checked baggage',
      freeSeats: 'none',
      seatLabel: 'Free seat selection',
      change: 'Change for a fee',
      changeStatus: 'fee',
      cancel: 'Refund not permitted',
      cancelStatus: 'none',
      upgradeEligible: true,
      priorityAccess: false,
      chauffeurLabel: null,
      chauffeurIncluded: false,
      lounge: false,
      wifi: false,
      milesEarned: '50%',
    },
    {
      id: 'comfort',
      name: 'Comfort',
      recommended: true,
      factor: 1.2,
      bagKg: 30,
      bagLabel: '30kg checked baggage',
      freeSeats: 'standard',
      seatLabel: 'Free seat selection',
      change: 'Change for a fee',
      changeStatus: 'fee',
      cancel: 'Refund for a fee',
      cancelStatus: 'fee',
      upgradeEligible: true,
      priorityAccess: true,
      chauffeurLabel: null,
      chauffeurIncluded: false,
      lounge: false,
      wifi: false,
      milesEarned: '75%',
    },
    {
      id: 'deluxe',
      name: 'Deluxe',
      factor: 1.42,
      bagKg: 40,
      bagLabel: '40kg checked baggage',
      freeSeats: 'all',
      seatLabel: 'Free seat selection',
      change: 'Change for free',
      changeStatus: 'included',
      cancel: 'Refund for free',
      cancelStatus: 'included',
      upgradeEligible: true,
      priorityAccess: true,
      chauffeurLabel: null,
      chauffeurIncluded: false,
      lounge: true,
      wifi: true,
      milesEarned: '125%',
    },
  ],
  premium: [
    {
      id: 'value',
      name: 'Value',
      factor: 1,
      bagKg: 30,
      bagLabel: '30kg checked baggage',
      freeSeats: 'none',
      seatLabel: 'Free seat selection',
      change: 'Change for a fee',
      changeStatus: 'fee',
      cancel: 'Refund not permitted',
      cancelStatus: 'none',
      upgradeEligible: true,
      priorityAccess: true,
      chauffeurLabel: null,
      chauffeurIncluded: false,
      lounge: false,
      wifi: false,
      milesEarned: '75%',
    },
    {
      id: 'comfort',
      name: 'Comfort',
      recommended: true,
      factor: 1.12,
      bagKg: 35,
      bagLabel: '35kg checked baggage',
      freeSeats: 'standard',
      seatLabel: 'Free seat selection',
      change: 'Change for a fee',
      changeStatus: 'fee',
      cancel: 'Refund for a fee',
      cancelStatus: 'fee',
      upgradeEligible: true,
      priorityAccess: true,
      chauffeurLabel: null,
      chauffeurIncluded: false,
      lounge: false,
      wifi: true,
      milesEarned: '125%',
    },
    {
      id: 'deluxe',
      name: 'Deluxe',
      factor: 1.28,
      bagKg: 40,
      bagLabel: '40kg checked baggage',
      freeSeats: 'all',
      seatLabel: 'Free seat selection',
      change: 'Change for free',
      changeStatus: 'included',
      cancel: 'Refund for free',
      cancelStatus: 'included',
      upgradeEligible: true,
      priorityAccess: true,
      chauffeurLabel: null,
      chauffeurIncluded: false,
      lounge: true,
      wifi: true,
      milesEarned: '175%',
    },
  ],
  business: [
    {
      id: 'value',
      name: 'Value',
      factor: 1,
      bagKg: 40,
      bagLabel: '2x 32kg checked baggage',
      freeSeats: 'none',
      seatLabel: 'Free seat selection',
      change: 'Change for a fee',
      changeStatus: 'fee',
      cancel: 'Refund not permitted',
      cancelStatus: 'none',
      upgradeEligible: true,
      priorityAccess: true,
      chauffeurLabel: 'Etihad UAE Chauffeur',
      chauffeurIncluded: false,
      lounge: false,
      wifi: false,
      milesEarned: '100%',
    },
    {
      id: 'comfort',
      name: 'Comfort',
      recommended: true,
      factor: 1.15,
      bagKg: 40,
      bagLabel: '2x 32kg checked baggage',
      freeSeats: 'all',
      seatLabel: 'Free seat selection',
      change: 'Change for a fee',
      changeStatus: 'fee',
      cancel: 'Refund for a fee',
      cancelStatus: 'fee',
      upgradeEligible: true,
      priorityAccess: true,
      chauffeurLabel: 'Etihad UAE Chauffeur',
      chauffeurIncluded: true,
      lounge: true,
      wifi: true,
      milesEarned: '150%',
    },
    {
      id: 'deluxe',
      name: 'Deluxe',
      factor: 1.26,
      bagKg: 50,
      bagLabel: '2x 32kg checked baggage',
      freeSeats: 'all',
      seatLabel: 'Free seat selection',
      change: 'Change for free',
      changeStatus: 'included',
      cancel: 'Refund for free',
      cancelStatus: 'included',
      upgradeEligible: true,
      priorityAccess: true,
      chauffeurLabel: 'Etihad Global Chauffeur',
      chauffeurIncluded: true,
      lounge: true,
      wifi: true,
      milesEarned: '250%',
    },
  ],
}

export const SEAT_RULE: Record<FareBrand['freeSeats'], string> = {
  none: 'Seats at extra cost',
  standard: 'Free standard seat',
  all: 'Free choice of any seat',
}

/** Economy row 14 is the exit row in the 3D cabin */
export function isExitRow(seatId: string, cabin: HeroCabinClass): boolean {
  return cabin === 'economy' && parseInt(seatId) === 14
}

export function seatFee(seatId: string, cabin: HeroCabinClass, brand: FareBrand): number {
  if (brand.freeSeats === 'all') return 0
  if (parseInt(seatId) === 1 || isExitRow(seatId, cabin)) return 4500
  if (brand.freeSeats === 'standard') return 0
  return getSeatMetadata(seatId, cabin === 'premium' ? 2 : 3).positionLabel === 'Window'
    ? 1400
    : 1100
}

export const EXTRA_BAG_STEP_KG = 5
export const EXTRA_BAG_MAX_KG = 30
export const EXTRA_BAG_PRICE = 3900

export interface Extra {
  id: string
  title: string
  body: string
  icon: LucideIcon
  /** INR for each guest with a seat, for the whole trip */
  price: number
  includedIn?: HeroCabinClass
}

export const TRIP_EXTRAS: Extra[] = [
  { id: 'lounge', title: 'Lounge access', body: 'Food, showers and a quiet seat before you board in Abu Dhabi.', icon: Sofa, price: 5200, includedIn: 'business' },
  { id: 'wifi', title: 'Surf Wi-Fi', body: 'Browse and work on every flight in this trip.', icon: Wifi, price: 1650 },
  { id: 'priority', title: 'Priority access', body: 'Faster check-in, security and boarding.', icon: FastForward, price: 2100, includedIn: 'business' },
  { id: 'neighbour', title: 'Neighbour-free seat', body: 'We keep the seat beside you empty where space allows.', icon: Armchair, price: 6400, includedIn: 'business' },
  { id: 'transfer', title: 'Airport transfer', body: 'A car waiting for you when you land.', icon: Car, price: 3300 },
  { id: 'insurance', title: 'Travel cover', body: 'Medical care, delays and lost baggage.', icon: ShieldCheck, price: 1450 },
]

export const MEALS = [
  'Standard menu',
  'Vegetarian',
  'Vegan',
  'Jain',
  'Hindu',
  'Kosher',
  'Gluten-free',
  'Child meal',
]
