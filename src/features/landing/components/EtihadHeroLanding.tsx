import { useEffect, useRef, useState } from 'react'
import { EtihadA380Showcase } from './EtihadA380Showcase'
import { EtihadSidebar } from './EtihadSidebar'
import { FlightsFromKolkataSection } from './FlightsFromKolkataSection'
import { FrostedBookingBar, type BookingMenu } from './FrostedBookingBar'
import { GothenburgHeroBanner } from './GothenburgHeroBanner'
import {
  LANDING_AIRPORTS,
  type HeroCarouselSlide,
  type InspiredDestination,
  type LandingAirportOption,
  type RecentSearchPreset,
} from '@/features/landing/data/landingData'
import {
  addDays,
  todayIso,
  type GuestCounts,
  type Leg,
  type TripSearch,
  type TripType,
} from '@/features/booking/engine'
import type { HeroCabinClass } from '@/features/hero/data/seatHeroData'
import { HomeExperience } from '@/features/site/components/HomeExperience'
import { InnerPage } from '@/features/site/components/InnerPage'
import { gsap, MOTION_EASE } from '@/lib/gsap'
import { navigate, type PageId } from '@/lib/hashRoute'
import type { CabinClass } from '@/types/flight'

interface EtihadHeroLandingProps {
  /** null shows the home page */
  page: PageId | null
  onOpenCabin: (cabin: HeroCabinClass) => void
  onSearch: (trip: TripSearch) => void
}

export function EtihadHeroLanding({
  page,
  onOpenCabin,
  onSearch,
}: EtihadHeroLandingProps) {
  const containerRef = useRef<HTMLElement>(null)
  const destinationBtnRef = useRef<HTMLButtonElement | null>(null)

  const [origin, setOrigin] = useState<LandingAirportOption>(LANDING_AIRPORTS[0])
  const [destination, setDestination] = useState<LandingAirportOption | null>(
    null,
  )
  const [tripType, setTripType] = useState<TripType>('round-trip')
  const [guests, setGuests] = useState<GuestCounts>({ adults: 1, children: 0, infants: 0 })
  const [cabin, setCabin] = useState<CabinClass>('economy')
  const [departDate, setDepartDate] = useState<string | null>(null)
  const [returnDate, setReturnDate] = useState<string | null>(null)
  const [extraLegs, setExtraLegs] = useState<Leg[]>([])
  const [openMenu, setOpenMenu] = useState<BookingMenu>(null)
  const [useMiles, setUseMiles] = useState(false)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('[data-landing-reveal]', {
        y: 18,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: MOTION_EASE,
        clearProps: 'transform,opacity',
      })
    }, containerRef)

    return () => ctx.revert()
  }, [])

  /** Fills in the route and cabin, then asks for dates */
  const startBooking = (to: LandingAirportOption, chosenCabin: CabinClass) => {
    if (to.code === origin.code) {
      setOrigin(LANDING_AIRPORTS.find((airport) => airport.code !== to.code) ?? origin)
    }
    setDestination(to)
    setCabin(chosenCabin)
    setOpenMenu('dates')
    navigate('#booking')
  }

  const handleBookSlide = (slide: HeroCarouselSlide) =>
    startBooking(
      LANDING_AIRPORTS.find((airport) => airport.code === slide.airportCode) ??
        LANDING_AIRPORTS[1],
      slide.recommendedCabin,
    )

  const handleSelectInspired = (dest: InspiredDestination) =>
    startBooking(
      LANDING_AIRPORTS.find((airport) => airport.code === dest.code) ?? {
        code: dest.code,
        city: dest.city,
        country: dest.country,
        airportName: `${dest.city} International`,
      },
      dest.cabin,
    )

  const handleSelectRecent = (preset: RecentSearchPreset) => {
    const depart = addDays(todayIso(), preset.departIn)
    const back = addDays(todayIso(), preset.returnIn)
    const presetGuests = { adults: preset.guests, children: 0, infants: 0 }
    setTripType('round-trip')
    setOrigin(preset.origin)
    setDestination(preset.destination)
    setGuests(presetGuests)
    setCabin(preset.cabin)
    setDepartDate(depart)
    setReturnDate(back)
    onSearch({
      id: Date.now(),
      tripType: 'round-trip',
      useMiles,
      guests: presetGuests,
      cabin: preset.cabin === 'first' ? 'business' : preset.cabin,
      stopover: null,
      legs: [
        { from: preset.origin, to: preset.destination, date: depart },
        { from: preset.destination, to: preset.origin, date: back },
      ],
    })
  }

  const handleSearch = () => {
    if (!destination || !departDate) return
    const legs: Leg[] = [{ from: origin, to: destination, date: departDate }]
    if (tripType === 'round-trip' && returnDate) {
      legs.push({ from: destination, to: origin, date: returnDate })
    }
    if (tripType === 'multi-city') {
      for (const leg of extraLegs) {
        // Later flights can never leave before earlier ones
        const previous = legs[legs.length - 1].date
        legs.push(leg.date < previous ? { ...leg, date: previous } : leg)
      }
    }
    onSearch({
      id: Date.now(),
      tripType,
      useMiles,
      legs,
      guests,
      cabin: cabin === 'first' ? 'business' : cabin,
      stopover: null,
    })
  }

  const handleFocusDestinationSearch = () => {
    destinationBtnRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
    destinationBtnRef.current?.click()
  }

  return (
    <section
      id="top"
      ref={containerRef}
      className="mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-6 pt-3 sm:pt-5 pb-12"
    >
      <div className="flex flex-col lg:flex-row gap-4 sm:gap-5 items-stretch">
        <EtihadSidebar activeId={page ?? 'book'} />

        {page && (
          <div className="flex-1 min-w-0">
            <InnerPage
              key={page}
              page={page}
              onOpenCabin={onOpenCabin}
              onSelectDestination={handleSelectInspired}
            />
          </div>
        )}
        {/* Kept mounted behind other pages so a half-filled search is not lost */}
        <div className={`flex-1 min-w-0 flex-col ${page ? 'hidden' : 'flex'}`}>
          <GothenburgHeroBanner
            onBookSlide={handleBookSlide}
            onFocusDestinationSearch={handleFocusDestinationSearch}
          />

          <FrostedBookingBar
            destinationButtonRef={destinationBtnRef}
            origin={origin}
            destination={destination}
            guests={guests}
            cabin={cabin}
            tripType={tripType}
            departDate={departDate}
            returnDate={returnDate}
            extraLegs={extraLegs}
            openMenu={openMenu}
            onChangeOpenMenu={setOpenMenu}
            onChangeTripType={setTripType}
            useMiles={useMiles}
            onChangeOrigin={setOrigin}
            onChangeDestination={setDestination}
            onChangeGuests={setGuests}
            onChangeCabin={setCabin}
            onChangeDates={(depart, back) => {
              setDepartDate(depart)
              setReturnDate(back)
            }}
            onChangeExtraLegs={setExtraLegs}
            onToggleMiles={setUseMiles}
            onSearch={handleSearch}
            onSelectRecent={handleSelectRecent}
          />

          <div id="flights" className="scroll-mt-2">
            <FlightsFromKolkataSection
              originCity={origin.city}
              originCode={origin.code}
              useMiles={useMiles}
              onSelectDestination={handleSelectInspired}
            />
          </div>

          <EtihadA380Showcase />

          <HomeExperience />
        </div>
      </div>
    </section>
  )
}
