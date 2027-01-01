import { Fragment, useState } from 'react'
import { Check, Minus, Plus, Users } from 'lucide-react'
import {
  CABIN_SECTIONS,
  CLASS_TO_SECTION,
  getSeatMetadata,
  getSectionLetters,
  type CabinSectionConfig,
  type HeroCabinClass,
  type SeatControl,
} from '@/features/hero/data/seatHeroData'

interface SeatMapPanelProps {
  activeSection: 1 | 2 | 3
  passengers: number
  selectedSeats: string[]
  onSelectClass: (cabinClass: HeroCabinClass) => void
  onChangePassengers: (count: number) => void
  onToggleSeat: (seatId: string) => void
  control?: SeatControl
}

const CLASS_OPTIONS: { id: HeroCabinClass; label: string }[] = [
  { id: 'business', label: 'Business' },
  { id: 'premium', label: 'Premium' },
  { id: 'economy', label: 'Economy' },
]

function SeatChip({
  seatId,
  isBooked,
  isSelected,
  isWide,
  onSelect,
}: {
  seatId: string
  isBooked: boolean
  isSelected: boolean
  isWide: boolean
  onSelect: () => void
}) {
  const dimensions = isWide
    ? 'w-6 h-5 sm:w-7 sm:h-[23px]'
    : 'w-5 h-5 sm:w-[22px] sm:h-[22px]'

  if (isBooked) {
    return (
      <span
        aria-label={`Seat ${seatId} booked`}
        className={`relative inline-flex items-center justify-center ${dimensions} rounded-[7px] bg-white/75 border border-white/90 shadow-[inset_0_1px_2px_rgba(24,26,31,0.06)] cursor-not-allowed`}
      >
        <span className="absolute right-0.5 top-1 bottom-1 w-1 rounded-full bg-slate-200/80" />
      </span>
    )
  }

  return (
    <button
      type="button"
      onClick={onSelect}
      title={`Seat ${seatId}`}
      aria-label={`Select seat ${seatId}`}
      aria-pressed={isSelected}
      className={`relative inline-flex items-center justify-center ${dimensions} rounded-[7px] transition-all duration-200 cursor-pointer ${
        isSelected
          ? 'bg-[#121920] ring-2 ring-[#B89758] shadow-[0_6px_14px_-4px_rgba(18,25,32,0.5)] scale-105'
          : 'bg-[#2A3945] hover:bg-[#1F2B35] hover:scale-105 shadow-[0_4px_10px_-3px_rgba(42,57,69,0.48),inset_0_1px_0_rgba(255,255,255,0.22)]'
      }`}
    >
      <span
        className={`absolute right-0.5 top-1 bottom-1 w-1 rounded-full ${
          isSelected ? 'bg-white/35' : 'bg-white/28'
        }`}
      />
    </button>
  )
}

export function SeatMapPanel({
  activeSection,
  passengers,
  selectedSeats,
  onSelectClass,
  onChangePassengers,
  onToggleSeat,
  control,
}: SeatMapPanelProps) {
  const [confirmedSelectionKey, setConfirmedSelectionKey] = useState<string | null>(
    null,
  )

  const sectionConfig: CabinSectionConfig =
    CABIN_SECTIONS.find((s) => s.sectionNumber === activeSection) ??
    CABIN_SECTIONS[0]
  const bookedSet = new Set(sectionConfig.bookedIds)
  const isWide =
    sectionConfig.cabinClass === 'business' ||
    sectionConfig.cabinClass === 'premium'

  const selectionKey = selectedSeats.join(',')
  const isConfirmed =
    selectedSeats.length > 0 && confirmedSelectionKey === selectionKey

  const focusSeat = control
    ? control.focusSeat
    : (selectedSeats[selectedSeats.length - 1] ?? null)
  const primarySeat = focusSeat ? getSeatMetadata(focusSeat, activeSection) : null
  const showsOneSeat = control !== undefined || selectedSeats.length === 1
  const totalFare = selectedSeats.reduce(
    (sum, id) => sum + getSeatMetadata(id, activeSection).priceUsd,
    0,
  )

  const freeCount =
    sectionConfig.rows.length * getSectionLetters(sectionConfig).length -
    sectionConfig.bookedIds.length

  const seatBanks = [
    sectionConfig.topLetters,
    sectionConfig.middleLetters,
    sectionConfig.bottomLetters,
  ].filter((letters): letters is string[] => Boolean(letters))
  const rowGridClass = `grid items-center ${
    sectionConfig.rows.length > 10 ? 'gap-1 sm:gap-1.5' : 'gap-2 sm:gap-2.5'
  }`
  const rowGridStyle = {
    gridTemplateColumns: `repeat(${sectionConfig.rows.length}, minmax(0, 1fr))`,
  }

  return (
    <div className="studio-glass-panel rounded-[26px] p-4 sm:p-5 flex flex-col justify-between gap-3.5 h-full">
      {/* Top Header Row: Section Title + Controls + Seat Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[16px] sm:text-[18px] font-medium tracking-[-0.015em] text-[#181A1F]">
            Section {sectionConfig.sectionNumber}{' '}
            <span className="text-[#4A505C] font-normal">
              ({sectionConfig.label})
            </span>
          </h2>

          {selectedSeats.length > 0 ? (
            <span className="rounded-full bg-[#181A1F] text-white px-2.5 py-0.5 text-[11.5px] font-medium tabular-nums">
              {selectedSeats.join(', ')}
            </span>
          ) : null}
        </div>

        {/* Flight Class Switcher, Passenger Count, and Availability Legend */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          {!control && (
          <>
          {/* Class Switcher */}
          <div
            role="group"
            aria-label="Flight class"
            className="inline-flex items-center rounded-full bg-white/45 border border-white/70 p-0.5"
          >
            {CLASS_OPTIONS.map((opt) => {
              const active =
                CLASS_TO_SECTION[opt.id] === sectionConfig.sectionNumber
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectClass(opt.id)}
                  className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#181A1F] shadow-sm'
                      : 'text-[#4A505C] hover:text-[#181A1F]'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          {/* Passenger Counter */}
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/45 border border-white/70 px-2.5 py-1 text-[12px] font-medium text-[#181A1F]">
            <Users className="h-3.5 w-3.5 text-[#2A3945]" />
            <button
              type="button"
              aria-label="Decrease passengers"
              onClick={() => onChangePassengers(Math.max(1, passengers - 1))}
              className="h-4 w-4 rounded-full hover:bg-white/80 flex items-center justify-center cursor-pointer"
            >
              <Minus className="h-2.5 w-2.5" />
            </button>
            <span className="tabular-nums min-w-[1.25rem] text-center">
              {passengers}
            </span>
            <button
              type="button"
              aria-label="Increase passengers"
              onClick={() => onChangePassengers(Math.min(4, passengers + 1))}
              className="h-4 w-4 rounded-full hover:bg-white/80 flex items-center justify-center cursor-pointer"
            >
              <Plus className="h-2.5 w-2.5" />
            </button>
          </div>

          </>
          )}

          {/* Seat Availability Legend */}
          <div className="flex items-center gap-3 text-[12px] text-[#4A505C]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#2A3945]" />
              Free ({freeCount})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-white border border-slate-300" />
              Booked
            </span>
          </div>
        </div>
      </div>

      {/* Horizontal Aircraft Cabin Seat Map + Side Selection Action */}
      <div className="flex flex-col lg:flex-row items-stretch gap-4">
        <div className="flex-1 min-w-0 overflow-x-auto pb-1">
          <div
            className={`${
              sectionConfig.rows.length > 10
                ? 'min-w-[490px] sm:min-w-[580px]'
                : 'min-w-0 sm:min-w-[460px]'
            } flex items-stretch gap-2 sm:gap-3`}
          >
            {/* Forward Bulkhead Hatch */}
            <div
              aria-hidden="true"
              className="hidden sm:block w-6 shrink-0 rounded-xl cabin-bulkhead-hatch border border-white/60"
            />

            {/* Column Seat Letter Labels (e.g. A..K) so positions stay clear on mobile & desktop */}
            <div className="flex flex-col justify-center gap-2 shrink-0 pr-0.5 select-none">
              {seatBanks.map((letters, bankIndex) => (
                <Fragment key={`labels-${letters.join('')}`}>
                  {bankIndex === seatBanks.length - 1 ? (
                    <span aria-hidden="true" className="h-[19px]" />
                  ) : bankIndex > 0 ? (
                    <span aria-hidden="true" className="h-2" />
                  ) : null}
                  <div className="flex flex-col items-center gap-1">
                    {letters.map((letter) => (
                      <span
                        key={letter}
                        className={`${
                          isWide ? 'h-5 sm:h-[23px]' : 'h-5 sm:h-[22px]'
                        } inline-flex items-center justify-center text-[10px] font-semibold text-[#5C6470] w-3.5`}
                      >
                        {letter}
                      </span>
                    ))}
                  </div>
                </Fragment>
              ))}
            </div>

            {/* Seat Columns */}
            <div className="flex-1 flex flex-col justify-center gap-2">
              {seatBanks.map((letters, bankIndex) => (
                <Fragment key={letters.join('')}>
                  {/* Aisle row numbers sit above the lowest bank; a second aisle is left clear */}
                  {bankIndex === seatBanks.length - 1 ? (
                    <div className={`${rowGridClass} py-0.5`} style={rowGridStyle}>
                      {sectionConfig.rows.map((row) => (
                        <span
                          key={`row-${row}`}
                          className="text-center text-[10px] font-medium text-[#767D8A] tabular-nums"
                        >
                          {row}
                        </span>
                      ))}
                    </div>
                  ) : bankIndex > 0 ? (
                    <div aria-hidden="true" className="h-2" />
                  ) : null}

                  <div className={rowGridClass} style={rowGridStyle}>
                    {sectionConfig.rows.map((row) => (
                      <div key={row} className="flex flex-col items-center gap-1">
                        {letters.map((letter) => {
                          const seatId = `${row}${letter}`
                          return (
                            <SeatChip
                              key={seatId}
                              seatId={seatId}
                              isWide={isWide}
                              isBooked={bookedSet.has(seatId)}
                              isSelected={selectedSeats.includes(seatId)}
                              onSelect={() => onToggleSeat(seatId)}
                            />
                          )
                        })}
                      </div>
                    ))}
                  </div>
                </Fragment>
              ))}
            </div>

            {/* Aft Bulkhead Hatch */}
            <div
              aria-hidden="true"
              className="hidden sm:block w-6 shrink-0 rounded-xl cabin-bulkhead-hatch border border-white/60"
            />
          </div>
        </div>

        {/* Side Seat Action Card (matches premium frosted-glass typography & style) */}
        {primarySeat ? (
          <div className="lg:w-[216px] shrink-0 rounded-[20px] bg-white/55 border border-white/80 p-3.5 flex flex-col justify-between gap-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[22px] font-semibold tracking-[-0.03em] leading-none text-[#181A1F] tabular-nums">
                    {showsOneSeat ? primarySeat.id : `${selectedSeats.length} Seats`}
                  </span>
                  <span className="rounded-full bg-[#2A3945]/12 border border-[#2A3945]/25 px-2 py-0.5 text-[10.5px] font-semibold text-[#2A3945]">
                    {primarySeat.positionLabel}
                  </span>
                </div>
                <p className="mt-1 text-[12px] font-medium text-[#434955]">
                  {primarySeat.seatType}
                </p>
              </div>
              <div className="text-right">
                <span className="block text-[10px] uppercase tracking-[0.08em] text-[#6c7380]">
                  {control ? 'Seat' : 'Fare'}
                </span>
                <span className="text-[16px] font-semibold text-[#181A1F] tabular-nums">
                  {control ? control.getPrice(primarySeat.id) : `$${totalFare}`}
                </span>
              </div>
            </div>

            <div className="text-[11.5px] text-[#4A505C] tabular-nums">
              {showsOneSeat
                ? `Row ${primarySeat.row} · ${primarySeat.legroom}`
                : `Seats: ${selectedSeats.join(', ')}`}
            </div>

            {control ? (
              <button
                type="button"
                onClick={() => onToggleSeat(primarySeat.id)}
                className="w-full h-10 rounded-full border border-slate-500/40 bg-white/60 hover:bg-white text-[13px] font-medium text-[#181A1F] transition-colors cursor-pointer"
              >
                Remove seat
              </button>
            ) : (
            <button
              type="button"
              onClick={() => setConfirmedSelectionKey(selectionKey)}
              className={`w-full h-10 rounded-full text-[13px] font-medium flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                isConfirmed
                  ? 'bg-[#141D24] text-white shadow-[0_8px_20px_-6px_rgba(20,29,36,0.42)]'
                  : 'bg-[#2A3945] text-white shadow-[0_8px_20px_-6px_rgba(42,57,69,0.48)] hover:bg-[#1F2B35]'
              }`}
            >
              {isConfirmed ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>
                    Selected{' '}
                    {selectedSeats.length === 1
                      ? primarySeat.id
                      : `(${selectedSeats.length})`}
                  </span>
                </>
              ) : (
                <span>
                  Select{' '}
                  {selectedSeats.length === 1
                    ? `Seat ${primarySeat.id}`
                    : `${selectedSeats.length} Seats`}
                </span>
              )}
            </button>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}
