import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import {
  EXTRA_INSPIRED_DESTINATIONS,
  KOLKATA_DESTINATIONS,
  type InspiredDestination,
} from '@/features/landing/data/landingData'

interface FlightsFromKolkataSectionProps {
  originCity: string
  originCode: string
  useMiles: boolean
  onSelectDestination: (dest: InspiredDestination) => void
}

function getCircularOffset(index: number, activeIndex: number, total: number) {
  let diff = index - activeIndex
  if (diff > total / 2) diff -= total
  if (diff < -total / 2) diff += total
  return diff
}

export function FlightsFromKolkataSection({
  originCity,
  originCode,
  useMiles,
  onSelectDestination,
}: FlightsFromKolkataSectionProps) {
  const [showAll, setShowAll] = useState(false)
  // Default to center card index 2 so 5 cards flank symmetrically (-2, -1, 0, +1, +2)
  const [activeIndex, setActiveIndex] = useState(2)

  // Exclude the selected origin city from the 3D deck & pull a replacement from extra destinations
  const combinedUnique = [...KOLKATA_DESTINATIONS, ...EXTRA_INSPIRED_DESTINATIONS].filter(
    (dest) =>
      dest.code.toLowerCase() !== originCode.toLowerCase() &&
      dest.city.toLowerCase() !== originCity.trim().toLowerCase(),
  )
  const deckItems = combinedUnique.slice(0, 5)
  const totalDeck = deckItems.length
  const safeActiveIndex = totalDeck > 0 ? activeIndex % totalDeck : 0
  const allItems = combinedUnique

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + totalDeck) % totalDeck)
  }

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % totalDeck)
  }

  return (
    <section
      data-landing-reveal
      aria-labelledby="flights-from-kolkata-heading"
      className="mt-10 sm:mt-12 px-2 sm:px-6 lg:px-8 overflow-x-clip"
    >
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2
            id="flights-from-kolkata-heading"
            className="text-[26px] sm:text-[32px] font-medium tracking-[-0.025em] leading-[1.15] text-[#181A1F]"
          >
            Flights from{' '}
            <span className="text-[#8E6936] border-b-[1.5px] border-[#B68B4E]/80 pb-0.5">
              {originCity}
            </span>
          </h2>
          <p className="mt-1.5 text-[13.5px] text-slate-600 font-normal">
            Let us inspire your next trip
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="text-[13px] font-semibold text-[#181A1F] hover:text-[#2A3945] border-b border-[#B68B4E]/75 pb-0.5 transition-colors cursor-pointer"
        >
          {showAll ? 'View 3D Stack' : 'View all'}
        </button>
      </div>

      {showAll ? (
        /* Expanded All-Destinations Grid View */
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {allItems.map((dest) => (
            <button
              key={dest.id}
              type="button"
              onClick={() => onSelectDestination(dest)}
              className="group relative aspect-[4/3.6] w-full overflow-hidden rounded-[20px] border border-white/75 shadow-[0_14px_34px_-16px_rgba(15,23,42,0.24)] text-left cursor-pointer"
            >
              <img
                src={dest.imageUrl}
                alt={`${dest.city}, ${dest.country}`}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045]"
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(12,16,22,0.36) 0%, rgba(15,23,42,0.06) 42%, rgba(15,23,42,0.82) 100%)',
                }}
              />
              <span className="absolute top-4 left-4 text-[11px] font-medium tracking-[0.04em] text-white/92 drop-shadow-[0_2px_10px_rgba(0,0,0,0.68)]">
                {dest.tripTag}
              </span>
              <div className="absolute bottom-3.5 left-4 right-4 text-white">
                <span className="block text-[18px] font-medium tracking-[-0.015em] text-[#F2DEC0]">
                  {dest.city}
                </span>
                <span className="block text-[11.5px] text-white/85 mt-0.5">
                  {useMiles ? (
                    <>
                      From <strong className="font-semibold text-white">{dest.milesNumeric}</strong>
                    </>
                  ) : (
                    <>
                      From <strong className="font-semibold text-white">{dest.fareInr}</strong> or{' '}
                      {dest.milesNumeric}
                    </>
                  )}
                </span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        /* 3D Overlapping Box / Coverflow Stack */
        <div className="mt-6 sm:mt-8">
          <div
            className="relative mx-auto h-[242px] sm:h-[315px] lg:h-[336px] flex items-center justify-center [--step-one:62px] sm:[--step-one:188px] lg:[--step-one:242px] [--step-two:110px] sm:[--step-two:312px] lg:[--step-two:412px]"
            style={{ perspective: '1400px' }}
          >
            {deckItems.map((dest, idx) => {
              const offset = getCircularOffset(idx, safeActiveIndex, totalDeck)
              const absOffset = Math.abs(offset)
              const isCenter = offset === 0
              const isRight = offset > 0

              const translateX =
                offset === 0
                  ? '0px'
                  : absOffset === 1
                    ? `calc(${offset} * var(--step-one))`
                    : `calc(${Math.sign(offset)} * var(--step-two))`

              const scale =
                absOffset === 0 ? 1 : absOffset === 1 ? 0.83 : 0.69
              const translateZ =
                absOffset === 0 ? 0 : absOffset === 1 ? -75 : -150
              const rotateY =
                absOffset === 0 ? 0 : offset * (absOffset === 1 ? -5.5 : -9)
              const zIndex = absOffset === 0 ? 30 : absOffset === 1 ? 20 : 10
              const brightness =
                absOffset === 0 ? 1 : absOffset === 1 ? 0.92 : 0.84

              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => {
                    if (isCenter) {
                      onSelectDestination(dest)
                    } else {
                      setActiveIndex(idx)
                    }
                  }}
                  aria-label={
                    isCenter
                      ? `Select flight to ${dest.city}`
                      : `Focus ${dest.city} destination card`
                  }
                  className="group absolute w-[228px] sm:w-[360px] lg:w-[416px] h-[214px] sm:h-[288px] lg:h-[312px] overflow-hidden rounded-[20px] sm:rounded-[22px] border border-white/65 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer focus:outline-none"
                  style={{
                    zIndex,
                    filter: `brightness(${brightness})`,
                    transform: `translate3d(${translateX}, 0px, ${translateZ}px) scale(${scale}) rotateY(${rotateY}deg)`,
                    boxShadow: isCenter
                      ? '0 28px 64px -18px rgba(15, 23, 42, 0.44), 0 8px 20px -10px rgba(15, 23, 42, 0.24)'
                      : '0 20px 44px -18px rgba(15, 23, 42, 0.34)',
                  }}
                >
                  <img
                    src={dest.imageUrl}
                    alt={`${dest.city}, ${dest.country}`}
                    className={`h-full w-full object-cover transition-transform duration-500 ease-out ${
                      isCenter ? 'group-hover:scale-[1.035]' : ''
                    }`}
                  />

                  {/* Cinematic Bottom Vignette */}
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(12,16,22,0.36) 0%, rgba(15,23,42,0.06) 42%, rgba(12,16,22,0.84) 100%)',
                    }}
                  />

                  {/* Top Borderless Editorial Trip Label */}
                  <span
                    className={`absolute top-4 ${
                      isRight ? 'right-4 text-right' : 'left-4 text-left'
                    } text-[10.5px] sm:text-[11px] font-medium tracking-[0.04em] text-white/92 drop-shadow-[0_2px_10px_rgba(0,0,0,0.72)] transition-opacity duration-300 ${
                      isCenter ? 'opacity-100' : 'max-sm:opacity-0'
                    }`}
                  >
                    {dest.tripTag}
                  </span>

                  {/* Bottom City & Dual Fare/Miles Caption */}
                  <div
                    className={`absolute bottom-4 left-4 right-4 text-white flex flex-col transition-opacity duration-300 ${
                      isRight
                        ? 'items-end text-right'
                        : 'items-start text-left'
                    } ${isCenter ? 'opacity-100' : 'max-sm:opacity-0'}`}
                  >
                    <span className="text-[19px] sm:text-[23px] font-medium tracking-[-0.02em] leading-tight text-[#F3DFC1] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
                      {dest.city}
                    </span>
                    <span className="mt-1 text-[11px] sm:text-[12px] text-white/90 drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]">
                      {useMiles ? (
                        <>
                          From{' '}
                          <strong className="font-semibold text-white">
                            {dest.milesNumeric}
                          </strong>
                        </>
                      ) : (
                        <>
                          From{' '}
                          <strong className="font-semibold text-white">
                            {dest.fareInr}
                          </strong>{' '}
                          <span className="text-white/80">
                            or {dest.milesNumeric}
                          </span>
                        </>
                      )}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Centered 3D Carousel Pagination Controls (<  — • • • •  >) */}
          <div className="mt-5 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous inspired destination"
              className="h-8 w-8 rounded-full border border-slate-500/45 bg-white/45 hover:bg-white/80 backdrop-blur-md text-[#181A1F] flex items-center justify-center shadow-sm transition-all cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.85} />
            </button>

            <div
              role="tablist"
              aria-label={`Flights from ${originCity} destinations`}
              className="flex items-center gap-2"
            >
              {deckItems.map((dest, idx) => {
                const active = idx === safeActiveIndex
                return (
                  <button
                    key={dest.id}
                    role="tab"
                    aria-selected={active}
                    aria-label={`Show ${dest.city}`}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      active
                        ? 'w-6 bg-[#B68B4E] shadow-[0_2px_8px_rgba(182,139,78,0.45)]'
                        : 'w-2 bg-slate-500/35 hover:bg-slate-600/60'
                    }`}
                  />
                )
              })}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next inspired destination"
              className="h-8 w-8 rounded-full border border-slate-500/45 bg-white/45 hover:bg-white/80 backdrop-blur-md text-[#181A1F] flex items-center justify-center shadow-sm transition-all cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.85} />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
