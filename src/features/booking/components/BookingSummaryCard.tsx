import {
  Armchair,
  Car,
  Check,
  ChevronDown,
  FastForward,
  Luggage,
  Sofa,
  Utensils,
  Wifi,
  X,
} from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import {
  formatDay,
  formatMinutes,
  formatTime,
  guestLabel,
  localDay,
  type Currency,
  type GuestCounts,
  type Leg,
  type TripType,
} from '@/features/booking/engine'
import { CABIN_NAMES, SEAT_RULE, TRIP_EXTRAS } from '@/features/booking/options'
import type { HeroCabinClass } from '@/features/hero/data/seatHeroData'
import { EtihadCrestColorIcon } from '@/features/landing/components/EtihadBrandIcons'
import type { FlightChoice } from './FlightsStep'
import type { GuestDetails, GuestType } from './GuestsStep'
import type { BookedSegment, SeatChoices } from './SeatsStep'

const GUEST_TYPE_SINGULAR: Record<GuestType, string> = {
  adult: 'Adult',
  child: 'Child',
  infant: 'Infant',
}

function formatGuestBreakdown(counts: GuestCounts): string {
  const parts = [
    counts.adults > 0 ? `Adult (${counts.adults})` : null,
    counts.children > 0 ? `Child (${counts.children})` : null,
    counts.infants > 0 ? `Infant (${counts.infants})` : null,
  ].filter(Boolean)
  return parts.length ? parts.join(', ') : guestLabel(counts)
}

interface ComplimentaryPerk {
  id: string
  label: string
  icon: typeof Luggage
}

function getComplimentaryPerks(choices: FlightChoice[]): ComplimentaryPerk[] {
  const perks: ComplimentaryPerk[] = []
  const seen = new Set<string>()
  const add = (id: string, label: string, icon: typeof Luggage) => {
    if (seen.has(id)) return
    seen.add(id)
    perks.push({ id, label, icon })
  }

  for (const { cabin, brand } of choices) {
    if (cabin === 'business') add('flatbed', 'Lie-flat Business Studio', Armchair)
    else if (brand.freeSeats !== 'none') add('seat', SEAT_RULE[brand.freeSeats], Armchair)

    if (brand.bagKg > 0) add('bag', brand.bagLabel, Luggage)
    if (brand.lounge) add('lounge', 'Lounge access', Sofa)
    if (brand.priorityAccess) add('priority', 'Priority check-in & boarding', FastForward)
    if (brand.wifi) add('wifi', 'Complimentary onboard Wi-Fi', Wifi)
    if (brand.chauffeurIncluded && brand.chauffeurLabel) {
      add('chauffeur', brand.chauffeurLabel, Car)
    }
  }
  add('dining', 'Complimentary onboard meals & drinks', Utensils)
  return perks
}

type SummaryModal = 'flight-details' | 'baggage-rules' | 'price-breakdown' | null

export interface BookingSummaryCardProps {
  legs: Leg[]
  tripType: TripType
  choices: FlightChoice[]
  guests: GuestDetails[]
  guestCounts: GuestCounts
  segments: BookedSegment[]
  seats: SeatChoices
  bags: Record<string, number>
  extras: string[]
  onlyCabin: HeroCabinClass | null
  fares: number
  seatCost: number
  bagCost: number
  extraCost: number
  total: string
  useMiles: boolean
  currency: Currency
  formatPrice: (inr: number) => string
  formatFareText: (inr: number) => string
  cityName: (code: string) => string
}

/** Etihad-style sticky Summary sidebar with interactive Guests, Complimentary, and rule sheets. */
export function BookingSummaryCard({
  legs,
  tripType,
  choices,
  guests,
  guestCounts,
  segments,
  seats,
  bagCost,
  extras,
  onlyCabin,
  fares,
  seatCost,
  extraCost,
  total,
  cityName,
  formatPrice,
  formatFareText,
}: BookingSummaryCardProps) {
  const [guestsOpen, setGuestsOpen] = useState(false)
  const [complimentaryOpen, setComplimentaryOpen] = useState(false)
  const [activeModal, setActiveModal] = useState<SummaryModal>(null)

  const complimentaryPerks = getComplimentaryPerks(choices)
  const hasIncludedHighlight = choices.some(
    ({ cabin, brand }) => cabin === 'business' || brand.bagKg > 0 || brand.lounge || brand.wifi,
  )

  useEffect(() => {
    if (!activeModal) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveModal(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeModal])

  const addedExtraNames = TRIP_EXTRAS.filter(
    (extra) => extras.includes(extra.id) && (!onlyCabin || extra.includedIn !== onlyCabin),
  ).map((extra) => extra.title)

  return (
    <>
      <aside
        aria-label="Booking summary"
        className="rounded-[24px] border border-white/85 bg-white/80 p-5 sm:p-6 text-[#181A1F] shadow-[0_24px_54px_-20px_rgba(15,23,42,0.16)] backdrop-blur-[28px]"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-[20px] font-semibold tracking-[-0.02em] text-[#181A1F]">
            Summary
          </h2>
          <button
            type="button"
            onClick={() => setActiveModal('flight-details')}
            className="text-[13px] font-medium text-[#181A1F] border-b-2 border-[#C6933A] pb-0.5 transition-colors hover:text-[#2A3945] cursor-pointer"
          >
            Flight details
          </button>
        </div>

        {/* Inner tinted itinerary & fare summary container */}
        <div className="mt-4 rounded-[18px] border border-white/80 bg-[#EFF3F7]/85 p-4">
          <div className="divide-y divide-slate-200/90">
            {/* Chosen flight leg(s) */}
            <div className="space-y-4 pb-3.5">
              {legs.map((leg, legIndex) => {
                const choice = choices[legIndex]
                if (!choice) return null
                const { flight, cabin, brand } = choice
                const first = flight.segments[0]
                const last = flight.segments[flight.segments.length - 1]
                const stops = flight.segments.length - 1
                const departDate = formatDay(localDay(first.depart, first.from))
                const arriveDate = formatDay(localDay(last.arrive, last.to))
                const duration = formatMinutes(flight.minutes)
                const stopLabel =
                  stops > 0
                    ? `${stops} ${stops === 1 ? 'stop' : 'stops'} ${duration}`
                    : `Direct · ${duration}`

                return (
                  <div
                    key={`${leg.from.code}-${leg.to.code}-${legIndex}`}
                    className={legIndex > 0 ? 'pt-3 border-t border-slate-200/80' : undefined}
                  >
                    <div className="flex items-center justify-between text-[12px] text-slate-600">
                      <span>{departDate}</span>
                      <span>{arriveDate}</span>
                    </div>

                    <div className="mt-1 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2.5">
                      <span className="text-[19px] font-bold tracking-[-0.02em] text-[#181A1F] tabular-nums leading-none">
                        {formatTime(flight.depart, first.from)}
                      </span>

                      <div className="flex flex-col items-center px-1">
                        <div className="flex w-full items-center gap-1.5">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full border border-slate-400 bg-white" />
                          <span className="h-px flex-1 border-t border-dashed border-slate-300" />
                          <EtihadCrestColorIcon className="h-5 w-5 shrink-0" showOuterRing={false} />
                          <span className="h-px flex-1 border-t border-dashed border-slate-300" />
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full border border-slate-400 bg-white" />
                        </div>
                        <span className="mt-0.5 text-[11px] font-medium text-slate-500 whitespace-nowrap">
                          {stopLabel}
                        </span>
                      </div>

                      <span className="text-[19px] font-bold tracking-[-0.02em] text-[#181A1F] tabular-nums leading-none text-right">
                        {formatTime(flight.arrive, last.to)}
                      </span>
                    </div>

                    <div className="mt-1 flex items-center justify-between text-[12.5px] font-medium text-slate-700">
                      <span>{first.from}</span>
                      <span>{last.to}</span>
                    </div>

                    <p className="mt-2.5 flex items-center gap-2 text-[12.5px] font-medium text-[#181A1F]">
                      <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#00837B]" />
                      {CABIN_NAMES[cabin]} {brand.name}
                    </p>
                  </div>
                )
              })}
            </div>

            {/* Guests accordion */}
            <div className="py-3.5">
              <button
                type="button"
                aria-expanded={guestsOpen}
                onClick={() => setGuestsOpen((open) => !open)}
                className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
              >
                <span>
                  <span className="block text-[15px] font-bold text-[#181A1F]">Guests</span>
                  <span className="mt-0.5 block text-[12.5px] text-slate-600">
                    {formatGuestBreakdown(guestCounts)}
                  </span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#181A1F] transition-transform duration-200 ${
                    guestsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {guestsOpen && (
                <ul className="mt-2.5 space-y-1.5 border-t border-slate-200/75 pt-2.5 text-[12.5px] text-slate-700">
                  {guests.map((guest, index) => {
                    const name = [guest.title, guest.first, guest.last]
                      .map((part) => part.trim())
                      .filter(Boolean)
                      .join(' ')
                    const seatList = segments
                      .map((item) => seats[item.key]?.[index])
                      .filter(Boolean)
                    return (
                      <li key={index} className="flex items-center justify-between gap-2">
                        <span className="truncate font-medium text-[#181A1F]">
                          {guest.first ? name : `Guest ${index + 1} (${GUEST_TYPE_SINGULAR[guest.type]})`}
                        </span>
                        <span className="shrink-0 text-[11.5px] text-slate-500 tabular-nums">
                          {guest.type === 'infant'
                            ? 'Lap infant'
                            : seatList.length
                              ? `Seat ${seatList.join(', ')}`
                              : GUEST_TYPE_SINGULAR[guest.type]}
                        </span>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>

            {/* Complimentary accordion */}
            <div className="py-3.5">
              <button
                type="button"
                aria-expanded={complimentaryOpen}
                onClick={() => setComplimentaryOpen((open) => !open)}
                className="flex w-full items-center justify-between gap-2 text-left cursor-pointer"
              >
                <span className="text-[15px] font-bold text-[#181A1F]">Complimentary</span>
                <span className="flex items-center gap-2.5">
                  {hasIncludedHighlight && (
                    <span className="rounded-[6px] bg-[#00837B] px-2.5 py-0.5 text-[11.5px] font-semibold text-white">
                      Included
                    </span>
                  )}
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#181A1F] transition-transform duration-200 ${
                      complimentaryOpen ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </button>

              <div className="mt-2 flex flex-wrap items-center gap-3 text-slate-600">
                {complimentaryPerks.slice(0, 5).map((perk) => {
                  const Icon = perk.icon
                  return (
                    <span key={perk.id} title={perk.label} className="inline-flex items-center">
                      <Icon className="h-[16px] w-[16px]" strokeWidth={1.6} />
                      <span className="sr-only">{perk.label}</span>
                    </span>
                  )
                })}
              </div>

              {complimentaryOpen && (
                <ul className="mt-2.5 space-y-1.5 border-t border-slate-200/75 pt-2.5 text-[12px] text-slate-700">
                  {complimentaryPerks.map((perk) => (
                    <li key={perk.id} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#00837B]" strokeWidth={2.2} />
                      <span>{perk.label}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Fare summary */}
            <div className="pt-3.5">
              <h3 className="text-[15px] font-bold text-[#181A1F]">Fare summary</h3>
              <div className="mt-2.5 flex items-baseline justify-between gap-3">
                <div>
                  <span className="block text-[14.5px] font-bold text-[#181A1F]">Total:</span>
                  <span className="block text-[11.5px] text-slate-500">Including taxes</span>
                </div>
                <span className="text-right text-[17.5px] font-bold tracking-[-0.015em] text-[#181A1F] tabular-nums">
                  {total}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom right action links */}
        <div className="mt-5 flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={() => setActiveModal('baggage-rules')}
            className="text-[13px] font-medium text-[#0B6783] hover:text-[#181A1F] hover:underline cursor-pointer"
          >
            Baggage and fare rules
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('price-breakdown')}
            className="text-[13px] font-medium text-[#0B6783] hover:text-[#181A1F] hover:underline cursor-pointer"
          >
            Price breakdown
          </button>
        </div>
      </aside>

      {activeModal === 'flight-details' && (
        <SummaryDialog title="Flight details" onClose={() => setActiveModal(null)}>
          <div className="space-y-4">
            {choices.map((choice, legIndex) => {
              const leg = legs[legIndex]
              return (
                <div
                  key={legIndex}
                  className="rounded-[18px] border border-white bg-[#F3F6FA] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[14px] font-semibold text-[#181A1F]">
                      {tripType === 'round-trip'
                        ? legIndex === 0
                          ? 'Outbound flight'
                          : 'Return flight'
                        : `${leg.from.city} to ${leg.to.city}`}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#00837B]">
                      <span className="h-2 w-2 rounded-full bg-[#00837B]" />
                      {CABIN_NAMES[choice.cabin]} {choice.brand.name}
                    </span>
                  </div>
                  <div className="space-y-2.5 divide-y divide-slate-200/80">
                    {choice.flight.segments.map((seg, segIdx) => (
                      <div key={seg.id} className={segIdx > 0 ? 'pt-2.5' : undefined}>
                        <div className="flex items-center justify-between text-[12px] text-slate-600">
                          <span className="font-semibold text-[#181A1F]">{seg.flightNo}</span>
                          <span>{formatMinutes((seg.arrive - seg.depart) / 60_000)}</span>
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-4 text-[13.5px]">
                          <div>
                            <span className="font-bold tabular-nums">
                              {formatTime(seg.depart, seg.from)}
                            </span>{' '}
                            <span className="text-slate-700">
                              {cityName(seg.from)} ({seg.from})
                            </span>
                            <span className="block text-[11.5px] text-slate-500">
                              {formatDay(localDay(seg.depart, seg.from))}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold tabular-nums">
                              {formatTime(seg.arrive, seg.to)}
                            </span>{' '}
                            <span className="text-slate-700">
                              {cityName(seg.to)} ({seg.to})
                            </span>
                            <span className="block text-[11.5px] text-slate-500">
                              {formatDay(localDay(seg.arrive, seg.to))}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </SummaryDialog>
      )}

      {activeModal === 'baggage-rules' && (
        <SummaryDialog title="Baggage and fare rules" onClose={() => setActiveModal(null)}>
          <div className="space-y-3">
            {choices.map((choice, legIndex) => {
              const leg = legs[legIndex]
              return (
                <div
                  key={legIndex}
                  className="rounded-[18px] border border-white bg-[#F3F6FA] p-4 space-y-2 text-[13.5px]"
                >
                  <p className="font-semibold text-[#181A1F]">
                    {leg.from.city} ({leg.from.code}) → {leg.to.city} ({leg.to.code}) ·{' '}
                    {CABIN_NAMES[choice.cabin]} {choice.brand.name}
                  </p>
                  <dl className="grid grid-cols-[1fr_auto] gap-y-1.5 text-[13px] pt-1">
                    <dt className="text-slate-600">Checked baggage</dt>
                    <dd className="font-medium text-right">{choice.brand.bagLabel}</dd>
                    <dt className="text-slate-600">Seat selection</dt>
                    <dd className="font-medium text-right">{SEAT_RULE[choice.brand.freeSeats]}</dd>
                    <dt className="text-slate-600">Changes</dt>
                    <dd className="font-medium text-right">{choice.brand.change}</dd>
                    <dt className="text-slate-600">Cancellation & refund</dt>
                    <dd className="font-medium text-right">{choice.brand.cancel}</dd>
                    <dt className="text-slate-600">Etihad Guest miles</dt>
                    <dd className="font-medium text-right">{choice.brand.milesEarned} per guest</dd>
                  </dl>
                </div>
              )
            })}
          </div>
        </SummaryDialog>
      )}

      {activeModal === 'price-breakdown' && (
        <SummaryDialog title="Price breakdown" onClose={() => setActiveModal(null)}>
          <dl className="divide-y divide-slate-200/80 rounded-[18px] border border-white bg-[#F3F6FA] px-4 py-2 text-[13.5px] tabular-nums">
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-600">
                Base fare & taxes ({formatGuestBreakdown(guestCounts)})
              </dt>
              <dd className="font-medium">{formatFareText(fares)}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-600">Seat selection</dt>
              <dd className="font-medium">{seatCost ? formatPrice(seatCost) : 'Included / None'}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-600">Extra baggage</dt>
              <dd className="font-medium">{bagCost ? formatPrice(bagCost) : 'None'}</dd>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <dt className="text-slate-600">
                Extras{addedExtraNames.length ? ` (${addedExtraNames.join(', ')})` : ''}
              </dt>
              <dd className="font-medium">{extraCost ? formatPrice(extraCost) : 'None'}</dd>
            </div>
            <div className="flex items-baseline justify-between py-3">
              <dt>
                <span className="block font-bold text-[#181A1F]">Total</span>
                <span className="block text-[11.5px] text-slate-500">Including taxes</span>
              </dt>
              <dd className="text-[17px] font-bold text-[#181A1F]">{total}</dd>
            </div>
          </dl>
        </SummaryDialog>
      )}
    </>
  )
}

function SummaryDialog({
  title,
  onClose,
  children,
}: {
  title: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#181A1F]/40 p-4 backdrop-blur-[8px]"
    >
      <div className="w-full max-w-lg rounded-[26px] border border-white/85 bg-white/92 p-5 sm:p-6 text-[#181A1F] shadow-[0_32px_72px_-20px_rgba(15,23,42,0.35)] backdrop-blur-[28px]">
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200/80">
          <h3 className="text-[18px] font-semibold tracking-[-0.02em]">{title}</h3>
          <button
            type="button"
            aria-label={`Close ${title}`}
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4 max-h-[65vh] overflow-y-auto pr-1">{children}</div>
      </div>
    </div>
  )
}
