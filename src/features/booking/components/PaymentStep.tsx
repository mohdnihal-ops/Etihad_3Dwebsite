import { Clock, CreditCard, ShoppingBag } from 'lucide-react'
import type { FormEvent } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { formatDay, legTitle, type Leg, type TripType } from '@/features/booking/engine'
import { CABIN_NAMES } from '@/features/booking/options'
import { HashLink } from '@/features/site/components/primitives'
import { TimeLine, type FlightChoice } from './FlightsStep'
import type { GuestDetails } from './GuestsStep'
import type { BookedSegment, SeatChoices } from './SeatsStep'
import { PRIMARY_CLASS, SECONDARY_CLASS, StepTitle } from './ui'

export const PAYMENT_FORM_ID = 'payment'
export type PayMethod = 'card' | 'hold'

interface SummaryProps {
  legs: Leg[]
  tripType: TripType
  choices: FlightChoice[]
  guests: GuestDetails[]
  segments: BookedSegment[]
  seats: SeatChoices
}

const METHODS = [
  { id: 'card', title: 'Demo card', body: 'Ends in 4242. No real card is needed.', icon: CreditCard },
  { id: 'hold', title: 'Hold for 24 hours', body: 'Keep this fare and decide tomorrow.', icon: Clock },
] as const

export function PaymentStep({
  method,
  onChangeMethod,
  onConfirm,
  ...summary
}: SummaryProps & {
  method: PayMethod
  onChangeMethod: (method: PayMethod) => void
  onConfirm: () => void
}) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onConfirm()
  }
  return (
    <form id={PAYMENT_FORM_ID} onSubmit={handleSubmit} className="page-enter">
      <StepTitle title="Check and confirm" subtitle="This is a demo. Nothing is charged and no ticket is issued." />
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-3 items-start">
        <TripCards {...summary} />
        <div className="studio-glass-panel rounded-[22px] p-4 sm:p-5">
          <fieldset>
            <legend className="text-[16px] font-medium">Pay with</legend>
            <div className="mt-3 space-y-2">
              {METHODS.map((item) => (
                <label
                  key={item.id}
                  className="flex cursor-pointer items-center gap-4 rounded-[18px] border border-white bg-white/50 p-4 transition-colors has-checked:bg-[#181A1F] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-[#2A3945]"
                >
                  <input
                    type="radio"
                    name="method"
                    checked={method === item.id}
                    onChange={() => onChangeMethod(item.id)}
                    className="sr-only"
                  />
                  <item.icon className="h-5 w-5 shrink-0 text-[#B68B4E]" strokeWidth={1.7} />
                  <span>
                    <span className="block text-[14px] font-medium">{item.title}</span>
                    <span className="text-[12.5px] opacity-75">{item.body}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="mt-4 flex items-start gap-3 text-[13px] leading-relaxed text-slate-700 cursor-pointer">
            <input type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0 accent-[#181A1F]" />
            I checked the names, dates and fare rules, and I understand this is a sample booking.
          </label>
        </div>
      </div>
    </form>
  )
}

function TripCards({ legs, tripType, choices, guests, segments, seats }: SummaryProps) {
  return (
    <div className="space-y-3">
      {legs.map((leg, legIndex) => {
        const choice = choices[legIndex]
        return (
          <article key={legIndex} className="studio-glass-panel rounded-[22px] p-4 sm:p-5">
            <h2 className="text-[16px] font-medium">
              {leg.from.city} to {leg.to.city}
            </h2>
            <p className="mb-4 text-[13px] text-slate-600">
              {legTitle(legIndex, tripType)}, {formatDay(leg.date)}, {CABIN_NAMES[choice.cabin]}{' '}
              {choice.brand.name}
            </p>
            <TimeLine flight={choice.flight} />
            <ul className="mt-4 divide-y divide-slate-500/20 border-t border-slate-500/20 text-[13px]">
              {guests.map((guest, guestIndex) => {
                const seatList = segments
                  .filter((item) => choice.flight.segments.includes(item.segment))
                  .map((item) => seats[item.key]?.[guestIndex])
                  .filter(Boolean)
                return (
                  <li key={guestIndex} className="flex justify-between gap-4 py-2.5">
                    <span className="font-medium">
                      {guest.first} {guest.last}
                    </span>
                    <span className="text-slate-600 tabular-nums">
                      {guest.type === 'infant'
                        ? 'On a lap'
                        : seatList.length
                          ? `Seat ${seatList.join(', then ')}`
                          : 'Seat at check-in'}
                    </span>
                  </li>
                )
              })}
            </ul>
          </article>
        )
      })}
    </div>
  )
}

export function Confirmation({
  reference,
  method,
  total,
  ...summary
}: SummaryProps & { reference: string; method: PayMethod; total: string }) {
  const { openProfile } = useAuth()
  return (
    <div className="page-enter">
      <div className="relative overflow-hidden rounded-[28px] border border-white/45 text-white">
        <img
          src="/images/wing-horizon.jpg"
          alt="Aircraft wing above the clouds"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#10161D]/85 to-[#10161D]/30" />
        <div className="relative px-6 sm:px-10 py-12">
          <h1 className="text-[32px] sm:text-[44px] font-medium tracking-[-0.03em] leading-[1.08]">
            {method === 'hold' ? 'Your fare is on hold' : 'You are ready to fly'}
          </h1>
          <p className="mt-3 text-[14.5px] text-white/90">
            Sample booking{' '}
            <strong className="font-semibold tracking-[0.06em]">{reference}</strong>, {total}
            {method === 'hold' ? ', held for 24 hours' : ''}
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5 print:hidden">
            <button type="button" onClick={() => openProfile('cart')} className={SECONDARY_CLASS}>
              <ShoppingBag className="h-4 w-4" />
              <span>View in my cart</span>
            </button>
            <button type="button" onClick={() => window.print()} className={SECONDARY_CLASS}>
              Print itinerary
            </button>
            <HashLink href="#booking" className={PRIMARY_CLASS}>
              Book another trip
            </HashLink>
          </div>
        </div>
      </div>
      <div className="mt-4">
        <TripCards {...summary} />
      </div>
      <p className="mt-4 text-[12.5px] text-slate-600">
        This is a design concept. No ticket was issued and no payment was taken.
      </p>
    </div>
  )
}
