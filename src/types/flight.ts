export type TripType = 'round-trip' | 'one-way'

export type CabinClass = 'economy' | 'premium' | 'business' | 'first'

export interface Airport {
  code: string
  city: string
  name: string
  country: string
  terminal?: string
}

export interface FlightSearchParams {
  tripType: TripType
  origin: Airport
  destination: Airport
  departureDate: string
  returnDate: string
  passengers: number
  cabin: CabinClass
}

export interface RouteOffer {
  id: string
  originCode: string
  originCity: string
  destinationCode: string
  destinationCity: string
  country: string
  duration: string
  aircraft: string
  frequency: string
  startingFareUsd: number
  cabinHighlight: string
  imageUrl: string
  coordinates: {
    from: [number, number]
    to: [number, number]
  }
}

export interface FleetCabinSpec {
  id: CabinClass
  title: string
  subtitle: string
  aircraft: string
  pitch: string
  configuration: string
  highlights: string[]
  imageUrl: string
}

export interface TerminalMetric {
  label: string
  value: string
  detail: string
}
