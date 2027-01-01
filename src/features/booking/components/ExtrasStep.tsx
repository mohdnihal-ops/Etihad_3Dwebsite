import { Check, Plus } from 'lucide-react'
import type { HeroCabinClass } from '@/features/hero/data/seatHeroData'
import { MEALS, TRIP_EXTRAS } from '@/features/booking/options'
import type { GuestDetails } from './GuestsStep'
import { StepTitle } from './ui'

interface ExtrasStepProps {
  guests: GuestDetails[]
  /** Set when every flight is in the same cabin */
  cabin: HeroCabinClass | null
  extras: string[]
  meals: string[]
  formatPrice: (inr: number) => string
  onChangeExtras: (extras: string[]) => void
  onChangeMeals: (meals: string[]) => void
}

export function ExtrasStep({
  guests,
  cabin,
  extras,
  meals,
  formatPrice,
  onChangeExtras,
  onChangeMeals,
}: ExtrasStepProps) {
  return (
    <div className="page-enter">
      <StepTitle
        title="Make the trip easier"
        subtitle="Everything here is optional. Prices cover all guests with a seat, for the whole trip."
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {TRIP_EXTRAS.map((extra) => {
          const Icon = extra.icon
          const included = cabin !== null && extra.includedIn === cabin
          const added = extras.includes(extra.id)
          return (
            <button
              key={extra.id}
              type="button"
              disabled={included}
              aria-pressed={included || added}
              onClick={() =>
                onChangeExtras(
                  added ? extras.filter((id) => id !== extra.id) : [...extras, extra.id],
                )
              }
              className={`flex flex-col items-start rounded-[22px] p-5 text-left transition-colors enabled:cursor-pointer ${
                added && !included
                  ? 'bg-[#181A1F] text-white shadow-[0_18px_40px_-18px_rgba(15,23,42,0.6)] border border-transparent'
                  : 'studio-glass-panel enabled:hover:bg-white/70'
              }`}
            >
              <Icon className="h-6 w-6 text-[#A47A3E]" strokeWidth={1.6} />
              <span className="mt-4 text-[16px] font-medium">{extra.title}</span>
              <span className="mt-1 mb-4 text-[13px] leading-relaxed opacity-75">{extra.body}</span>
              <span className="mt-auto flex w-full items-center justify-between text-[14px] font-semibold tabular-nums">
                {included ? 'Included' : formatPrice(extra.price * guests.length)}
                <span
                  className={`h-8 w-8 rounded-full flex items-center justify-center ${
                    added || included ? 'bg-[#0B6E71] text-white' : 'bg-white text-[#181A1F]'
                  }`}
                >
                  {added || included ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <section className="studio-glass-panel mt-3 rounded-[22px] p-4 sm:p-5">
        <h2 className="text-[16px] font-medium">Meals</h2>
        <p className="mt-0.5 text-[13px] text-slate-600">
          Included in every fare. Ask for special meals at least 24 hours before you fly.
        </p>
        <ul className="mt-2 divide-y divide-slate-500/20">
          {guests.map((guest, index) => (
            <li key={index}>
              <label className="flex items-center justify-between gap-4 py-3 text-[14px] font-medium">
                {guest.first || `Guest ${index + 1}`}
                <select
                  value={meals[index]}
                  onChange={(event) =>
                    onChangeMeals(meals.map((meal, i) => (i === index ? event.target.value : meal)))
                  }
                  className="rounded-[14px] border border-white bg-white/75 px-4 py-2.5 text-[13.5px] font-medium cursor-pointer"
                >
                  {MEALS.map((meal) => (
                    <option key={meal}>{meal}</option>
                  ))}
                </select>
              </label>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
