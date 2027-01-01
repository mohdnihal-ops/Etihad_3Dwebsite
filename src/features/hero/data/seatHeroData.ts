export type HeroCabinClass = 'business' | 'premium' | 'economy'

export type SeatPosition = 'Window' | 'Aisle' | 'Middle' | 'Centre'

export type SeatStatus = 'free' | 'booked'

export interface CabinSeat {
  id: string
  row: number
  letter: string
  status: SeatStatus
  positionLabel: SeatPosition
}

export interface CabinSectionConfig {
  sectionNumber: 1 | 2 | 3
  cabinClass: HeroCabinClass
  label: string
  fuselageAnchorX: string
  basePriceUsd: number
  baseLegroom: string
  rows: number[]
  topLetters: string[]
  /** Centre block between the two aisles, for twin-aisle cabins drawn as three banks */
  middleLetters?: string[]
  bottomLetters: string[]
  bookedIds: string[]
}

export interface SeatDetails {
  id: string
  row: number
  letter: string
  sectionNumber: 1 | 2 | 3
  seatType: string
  cabinClass: HeroCabinClass
  positionLabel: SeatPosition
  legroom: string
  priceUsd: number
  isBooked: boolean
}

/** Set by the booking flow, which owns the chosen seats and locks the cabin that was paid for. */
export interface SeatControl {
  cabin: HeroCabinClass
  seats: string[]
  seatLimit: number
  /** Seat of the guest who is choosing now */
  focusSeat: string | null
  routeLabel: string
  onToggleSeat: (seatId: string) => void
  getPrice: (seatId: string) => string
}

export const CABIN_SECTIONS: CabinSectionConfig[] = [
  {
    sectionNumber: 1,
    cabinClass: 'business',
    label: 'Business Class',
    fuselageAnchorX: '28%',
    basePriceUsd: 1290,
    baseLegroom: 'Fully flat bed',
    rows: [1, 2, 3, 4, 5, 6, 7, 8],
    topLetters: ['K', 'E'],
    bottomLetters: ['D', 'A'],
    bookedIds: [
      '1D', '1A',
      '2K', '2D', '2A',
      '3E', '4A', '5K', '5D', '6E', '6A',
    ],
  },
  {
    sectionNumber: 2,
    cabinClass: 'premium',
    label: 'Premium Economy',
    fuselageAnchorX: '48%',
    basePriceUsd: 640,
    baseLegroom: '38" Extra Pitch',
    rows: [1, 2, 3, 4, 5, 6, 7, 8],
    topLetters: ['K', 'H'],
    middleLetters: ['F', 'E', 'D'],
    bottomLetters: ['C', 'A'],
    bookedIds: [
      '1F', '1C', '1K', '2A', '2E', '3D', '3H', '4F', '4D',
      '5A', '5C', '5K', '6C', '6E', '7D', '7H', '8F', '8E',
    ],
  },
  {
    sectionNumber: 3,
    cabinClass: 'economy',
    label: 'Economy Cabin',
    fuselageAnchorX: '68%',
    basePriceUsd: 390,
    baseLegroom: '32" Standard Pitch',
    rows: [
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
      11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
    ],
    topLetters: ['F', 'E', 'D'],
    bottomLetters: ['C', 'B', 'A'],
    bookedIds: [
      '1F', '1D', '1A', '2E', '2C', '3F', '3B',
      '4E', '4A', '5D', '5C', '6F', '6B',
      '7E', '7A', '8D', '8C', '9F', '9B',
      '10E', '10A', '11F', '11D', '12C', '12A',
      '13E', '13B', '14E', '14B', '15D', '15A',
      '16F', '16E', '16C', '17B', '17A',
      '18D', '18C', '19F', '19B',
      '20E', '20D', '20A',
    ],
  },
]

export const CLASS_TO_SECTION: Record<HeroCabinClass, 1 | 2 | 3> = {
  business: 1,
  premium: 2,
  economy: 3,
}

export const ALL_BOOKED_SEAT_IDS = new Set<string>(
  CABIN_SECTIONS.flatMap((section) => section.bookedIds),
)

export function getSeatPositionLabel(
  letter: string,
  cabinClass?: HeroCabinClass,
): SeatPosition {
  // Business Studio is 1-2-1 (A | D E | K): every seat has direct aisle access
  if (cabinClass === 'business') {
    return letter === 'A' || letter === 'K' ? 'Window' : 'Centre'
  }
  // Premium Economy is 2-3-2 (A C | D E F | H K)
  if (cabinClass === 'premium') {
    if (letter === 'A' || letter === 'K') return 'Window'
    return letter === 'E' ? 'Centre' : 'Aisle'
  }
  if (letter === 'A' || letter === 'F') return 'Window'
  if (letter === 'C' || letter === 'D') return 'Aisle'
  return 'Middle'
}

export function getSectionLetters(section: CabinSectionConfig): string[] {
  return [...section.topLetters, ...(section.middleLetters ?? []), ...section.bottomLetters]
}

export function isSeatInSection(
  seatId: string,
  sectionNumber: 1 | 2 | 3,
): boolean {
  const match = seatId.match(/^(\d+)([A-HK])$/)
  if (!match) return false
  const row = Number(match[1])
  const letter = match[2]
  const section = CABIN_SECTIONS.find((s) => s.sectionNumber === sectionNumber)
  if (!section) return false
  return (
    section.rows.includes(row) &&
    getSectionLetters(section).includes(letter)
  )
}

export function getSeatMetadata(
  seatId: string,
  sectionNumber?: 1 | 2 | 3,
): SeatDetails {
  const match = seatId.match(/^(\d+)([A-HK])$/)
  const row = match ? Number(match[1]) : 4
  const letter = match ? match[2] : 'D'

  const section =
    (sectionNumber
      ? CABIN_SECTIONS.find((s) => s.sectionNumber === sectionNumber)
      : undefined) ??
    CABIN_SECTIONS.find((s) => s.rows.includes(row)) ??
    CABIN_SECTIONS[0]
  const positionLabel = getSeatPositionLabel(letter, section.cabinClass)
  const isBulkhead =
    row === 1 ||
    (section.sectionNumber === 3 && (row === 1 || row === 14))
  const legroom = isBulkhead
    ? `${section.baseLegroom} · Exit/Bulkhead`
    : section.baseLegroom

  const positionPremium =
    positionLabel === 'Window' ? 35 : positionLabel === 'Aisle' ? 20 : 0
  const bulkheadPremium = isBulkhead ? 45 : 0

  return {
    id: seatId,
    row,
    letter,
    sectionNumber: section.sectionNumber,
    seatType: section.label,
    cabinClass: section.cabinClass,
    positionLabel,
    legroom,
    priceUsd: section.basePriceUsd + positionPremium + bulkheadPremium,
    isBooked: section.bookedIds.includes(seatId),
  }
}
