import { Luggage, Minus, Plus } from 'lucide-react'
import {
  EXTRA_BAG_MAX_KG,
  EXTRA_BAG_PRICE,
  EXTRA_BAG_STEP_KG,
} from '@/features/booking/options'
import type { Leg } from '@/features/booking/engine'
import type { FlightChoice } from './FlightsStep'
import type { GuestDetails } from './GuestsStep'
import { StepTitle } from './ui'

/** Extra kilograms, keyed by `${legIndex}-${guestIndex}` */
export type BagChoices = Record<string, number>

const STEP_CLASS =
  'h-9 w-9 rounded-full bg-[#2A3945] text-white flex items-center justify-center cursor-pointer disabled:opacity-30 disabled:cursor-default'

interface BagsStepProps {
  legs: Leg[]
  choices: FlightChoice[]
  guests: GuestDetails[]
  bags: BagChoices
  formatPrice: (inr: number) => string
  onChange: (bags: BagChoices) => void
}

export function BagsStep({ legs, choices, guests, bags, formatPrice, onChange }: BagsStepProps) {
  return (
    <div className="page-enter">
      <StepTitle
        title="How much are you bringing?"
        subtitle={`The included weight is shown under each guest. Add more in steps of ${EXTRA_BAG_STEP_KG} kg for ${formatPrice(EXTRA_BAG_PRICE)} each.`}
      />
      <div className="space-y-3">
        {legs.map((leg, legIndex) => {
          const included = choices[legIndex].brand.bagKg
          return (
            <section key={legIndex} className="studio-glass-panel rounded-[22px] p-4 sm:p-5">
              <h2 className="text-[16px] font-medium">
                {leg.from.city} to {leg.to.city}
              </h2>
              <ul className="mt-2 divide-y divide-slate-500/20">
                {guests.map((guest, guestIndex) => {
                  const key = `${legIndex}-${guestIndex}`
                  const extra = bags[key] ?? 0
                  const name = guest.first || `Guest ${guestIndex + 1}`
                  return (
                    <li key={key} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-3.5">
                      <Luggage className="h-5 w-5 text-[#8E6936]" strokeWidth={1.6} />
                      <p className="min-w-0 flex-1 basis-40 text-[14px] font-medium">
                        {name}
                        <span className="block text-[12.5px] font-normal text-slate-600">
                          {included ? `${included} kg included` : 'No checked bag in this fare'}
                        </span>
                      </p>
                      <span className="flex items-center gap-3">
                        <button
                          type="button"
                          aria-label={`Less extra baggage for ${name}`}
                          disabled={extra === 0}
                          onClick={() => onChange({ ...bags, [key]: extra - EXTRA_BAG_STEP_KG })}
                          className={STEP_CLASS}
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span
                          role="status"
                          className="w-16 text-center text-[17px] font-semibold tabular-nums"
                        >
                          {included + extra} kg
                        </span>
                        <button
                          type="button"
                          aria-label={`More extra baggage for ${name}`}
                          disabled={extra === EXTRA_BAG_MAX_KG}
                          onClick={() => onChange({ ...bags, [key]: extra + EXTRA_BAG_STEP_KG })}
                          className={STEP_CLASS}
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </span>
                      <span className="w-28 text-right text-[13px] font-medium tabular-nums">
                        {extra
                          ? formatPrice((extra / EXTRA_BAG_STEP_KG) * EXTRA_BAG_PRICE)
                          : 'No extra cost'}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
      <p className="mt-4 max-w-[70ch] text-[13px] text-slate-600">
        Keep power banks, spare batteries, medicine and documents in your cabin bag.
      </p>
    </div>
  )
}
