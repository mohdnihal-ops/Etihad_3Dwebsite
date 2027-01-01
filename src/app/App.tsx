import { useEffect, useRef, useState } from 'react'
import { FrostedAtmosphereLayer } from '@/components/layout/FrostedAtmosphereLayer'
import { HeroNavbar } from '@/components/layout/HeroNavbar'
import { useAuth } from '@/features/auth/useAuth'
import { AuthScreen } from '@/features/auth/components/AuthScreen'
import { ProfileCartModal } from '@/features/auth/components/ProfileCartModal'
import { BookingFlow } from '@/features/booking/components/BookingFlow'
import { EtihadStepLoader } from '@/features/booking/components/EtihadStepLoader'
import { StopoverDialog } from '@/features/booking/components/StopoverDialog'
import { HUB, type Stopover, type TripSearch } from '@/features/booking/engine'
import {
  HeroSeatExperience,
  type CabinRequest,
} from '@/features/hero/components/HeroSeatExperience'
import type { HeroCabinClass } from '@/features/hero/data/seatHeroData'
import { EtihadHeroLanding } from '@/features/landing/components/EtihadHeroLanding'
import { DARK_BUTTON_CLASS, HashLink } from '@/features/site/components/primitives'
import { SiteFooter } from '@/features/site/components/SiteFooter'
import { ScrollTrigger } from '@/lib/gsap'
import { navigate, useHashRoute, type HashRoute } from '@/lib/hashRoute'

/** The free stopover only makes sense when the route connects in Abu Dhabi */
function canStopOver(trip: TripSearch): boolean {
  return (
    trip.tripType !== 'multi-city' &&
    trip.legs.every((leg) => leg.from.code !== HUB && leg.to.code !== HUB)
  )
}

export function App() {
  const { user, loading, skippedLogin } = useAuth()
  const [pendingTrip, setPendingTrip] = useState<TripSearch | null>(null)
  const [trip, setTrip] = useState<TripSearch | null>(null)
  const [cabinRequest, setCabinRequest] = useState<CabinRequest | null>(null)
  const route = useHashRoute()
  const previousRoute = useRef<HashRoute | null>(null)
  const { page } = route

  useEffect(() => {
    const previous = previousRoute.current
    previousRoute.current = route
    const changedPage = previous?.page !== route.page
    if (changedPage) ScrollTrigger.refresh()

    // On the booking screen the second part of the address is a step, not a place to scroll to
    const target =
      route.section && route.page !== 'book' ? document.getElementById(route.section) : null
    if (target) {
      target.scrollIntoView({ behavior: changedPage ? 'auto' : 'smooth', block: 'start' })
    } else if (previous) {
      const instant = changedPage || route.page === 'book'
      window.scrollTo({ top: 0, behavior: instant ? 'auto' : 'smooth' })
    }
  }, [route])

  const handleOpenCabin = (cabin: HeroCabinClass) => {
    setCabinRequest({ cabin })
    navigate('#/seats')
  }

  const openTrip = (next: TripSearch) => {
    setPendingTrip(null)
    setTrip(next)
    navigate('#/book/flights')
  }

  const handleSearch = (next: TripSearch) => {
    if (canStopOver(next)) setPendingTrip(next)
    else openTrip(next)
  }

  const isScreen = page === 'book' || page === 'seats'

  if (loading) {
    return (
      <div className="relative min-h-screen flex flex-col">
        <FrostedAtmosphereLayer />
        <EtihadStepLoader visible label="Restoring session" />
      </div>
    )
  }

  if (!user && !skippedLogin) {
    return (
      <div className="relative min-h-screen flex flex-col">
        <FrostedAtmosphereLayer />
        <div className="relative z-10 min-h-screen flex flex-col">
          <AuthScreen />
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      <FrostedAtmosphereLayer />
      <div className="relative z-10 min-h-screen flex flex-col">
        <main className="flex-1 flex flex-col">
          {/* Kept mounted behind the booking steps, so Modify returns to the same search */}
          <div hidden={isScreen}>
            <EtihadHeroLanding
              page={isScreen ? null : page}
              onOpenCabin={handleOpenCabin}
              onSearch={handleSearch}
            />
          </div>

          {trip && (
            <div hidden={page !== 'book'}>
              <BookingFlow
                key={trip.id}
                trip={trip}
                requestedStep={page === 'book' ? route.section : null}
                active={page === 'book'}
              />
            </div>
          )}
          {page === 'book' && !trip && (
            <div className="page-enter mx-auto my-24 max-w-md px-5 text-center">
              <h1 className="text-[28px] font-medium tracking-[-0.025em]">
                Start with a flight search
              </h1>
              <p className="mt-2 mb-6 text-[14px] text-slate-600">
                Your last search is no longer open. Choose your route and dates to begin again.
              </p>
              <HashLink href="#booking" className={DARK_BUTTON_CLASS}>
                Search flights
              </HashLink>
            </div>
          )}

          {page === 'seats' && (
            <section aria-label="Cabin and seat explorer" className="pt-4 sm:pt-8 pb-8">
              <HeroNavbar />
              <HeroSeatExperience request={cabinRequest} />
            </section>
          )}
        </main>
        <SiteFooter />
      </div>

      {pendingTrip && (
        <StopoverDialog
          trip={pendingTrip}
          onClose={() => setPendingTrip(null)}
          onSkip={() => openTrip(pendingTrip)}
          onAdd={(stopover: Stopover) => openTrip({ ...pendingTrip, stopover })}
        />
      )}

      <ProfileCartModal />
    </div>
  )
}

export default App
