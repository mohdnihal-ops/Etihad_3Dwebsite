import type { CabinClass } from '@/types/flight'

export interface LandingAirportOption {
  code: string
  city: string
  country: string
  airportName: string
}

export interface RecentSearchPreset {
  id: string
  origin: LandingAirportOption
  destination: LandingAirportOption
  /** Days from today, so these shortcuts never go out of date */
  departIn: number
  returnIn: number
  guests: number
  cabin: CabinClass
  cabinLabel: string
}

export interface InspiredDestination {
  id: string
  city: string
  code: string
  country: string
  tripTag: string
  fareInr: string
  milesNumeric: string
  milesRequired: string
  imageUrl: string
  cabin: CabinClass
}

export interface HeroCarouselSlide {
  id: string
  headline: string
  badge: string
  badgeTone: 'teal' | 'slate'
  subtitle: string
  ctaLabel: string
  imageUrl: string
  imageAlt: string
  airportCode: string
  recommendedCabin: CabinClass
}

export const LANDING_AIRPORTS: LandingAirportOption[] = [
  {
    code: 'CCU',
    city: 'Kolkata',
    country: 'India',
    airportName: 'Netaji Subhas Chandra Bose Intl',
  },
  {
    code: 'GOT',
    city: 'Gothenburg',
    country: 'Sweden',
    airportName: 'Göteborg Landvetter Airport',
  },
  {
    code: 'YYC',
    city: 'Calgary',
    country: 'Canada',
    airportName: 'Calgary International Airport',
  },
  {
    code: 'AUH',
    city: 'Abu Dhabi',
    country: 'United Arab Emirates',
    airportName: 'Zayed International Airport',
  },
  {
    code: 'HND',
    city: 'Tokyo',
    country: 'Japan',
    airportName: 'Tokyo Haneda International',
  },
  {
    code: 'ZRH',
    city: 'Zurich',
    country: 'Switzerland',
    airportName: 'Zurich Airport',
  },
  {
    code: 'LUX',
    city: 'Luxembourg',
    country: 'Luxembourg',
    airportName: 'Luxembourg Findel Airport',
  },
  {
    code: 'CDG',
    city: 'Paris',
    country: 'France',
    airportName: 'Paris Charles de Gaulle',
  },
  {
    code: 'BOS',
    city: 'Boston',
    country: 'United States',
    airportName: 'Boston Logan International',
  },
  {
    code: 'YYZ',
    city: 'Toronto',
    country: 'Canada',
    airportName: 'Toronto Pearson International',
  },
  {
    code: 'JFK',
    city: 'New York',
    country: 'United States',
    airportName: 'John F. Kennedy International',
  },
  {
    code: 'IAD',
    city: 'Washington DC',
    country: 'United States',
    airportName: 'Dulles International Airport',
  },
  {
    code: 'LHR',
    city: 'London',
    country: 'United Kingdom',
    airportName: 'London Heathrow Airport',
  },
  {
    code: 'DEL',
    city: 'New Delhi',
    country: 'India',
    airportName: 'Indira Gandhi International',
  },
  {
    code: 'BOM',
    city: 'Mumbai',
    country: 'India',
    airportName: 'Chhatrapati Shivaji Maharaj Intl',
  },
  {
    code: 'BLR',
    city: 'Bengaluru',
    country: 'India',
    airportName: 'Kempegowda International',
  },
  {
    code: 'COK',
    city: 'Kochi',
    country: 'India',
    airportName: 'Cochin International Airport',
  },
  {
    code: 'DXB',
    city: 'Dubai',
    country: 'United Arab Emirates',
    airportName: 'Dubai International Airport',
  },
  {
    code: 'SIN',
    city: 'Singapore',
    country: 'Singapore',
    airportName: 'Singapore Changi Airport',
  },
  {
    code: 'ACC',
    city: 'Accra',
    country: 'Ghana',
    airportName: 'Kotoka International Airport',
  },
]

export const HERO_CAROUSEL_SLIDES: HeroCarouselSlide[] = [
  {
    id: 'gothenburg',
    headline: 'Gothenburg, now all year',
    badge: 'New Destination',
    badgeTone: 'teal',
    subtitle:
      "Discover Sweden's best-kept secret, from INR 67,685* round trip",
    ctaLabel: 'Book now',
    imageUrl: '/images/hero-gothenburg-sunset.jpg',
    imageAlt:
      'Aerial sunset panorama over Gothenburg, Sweden featuring historic Gothic church spire and harbor glow',
    airportCode: 'GOT',
    recommendedCabin: 'economy',
  },
  {
    id: 'calgary',
    headline: 'Hello Calgary',
    badge: 'New Destination',
    badgeTone: 'teal',
    subtitle:
      'The perfect start to your Canadian adventure, from INR 186,266 round trip*',
    ctaLabel: 'Book now',
    imageUrl: '/images/hero-calgary-lake.jpg',
    imageAlt:
      'Turquoise Moraine Lake reflecting snow-dusted Canadian Rockies peaks near Calgary',
    airportCode: 'YYC',
    recommendedCabin: 'economy',
  },
  {
    id: 'abu-dhabi',
    headline: 'Abu Dhabi awaits',
    badge: 'Complimentary Stopover',
    badgeTone: 'slate',
    subtitle:
      'Stay up to two nights free in iconic luxury on every journey, from INR 32,490* round trip',
    ctaLabel: 'Explore stopover',
    imageUrl: '/images/hero-abudhabi-skyline.jpg',
    imageAlt:
      'Abu Dhabi skyline and marina promenade glowing along calm Persian Gulf waters at twilight',
    airportCode: 'AUH',
    recommendedCabin: 'premium',
  },
  {
    id: 'tokyo',
    headline: 'Tokyo, effortlessly',
    badge: 'Seasonal Route',
    badgeTone: 'teal',
    subtitle:
      'Direct widebody comfort past Mount Fuji to Haneda, from INR 62,400* round trip',
    ctaLabel: 'Book now',
    imageUrl: '/images/hero-tokyo-twilight.jpg',
    imageAlt:
      'Tokyo cityscape at rose-gold dusk overlooking snow-capped Mount Fuji on the horizon',
    airportCode: 'HND',
    recommendedCabin: 'economy',
  },
  {
    id: 'zurich',
    headline: 'Zurich in Business',
    badge: 'Business Studio',
    badgeTone: 'slate',
    subtitle:
      'Full flat-bed suites and Swiss Alpine views above the clouds, from INR 142,800* round trip',
    ctaLabel: 'Choose your suite',
    imageUrl: '/images/hero-zurich-alps.jpg',
    imageAlt:
      'Sunrise aerial view over Zurich spires, Lake Zurich, and snow-capped Swiss Alps',
    airportCode: 'ZRH',
    recommendedCabin: 'business',
  },
]

export const RECENT_SEARCHES: RecentSearchPreset[] = [
  {
    id: 'ccu-auh',
    origin: LANDING_AIRPORTS[0],
    destination: LANDING_AIRPORTS[3],
    departIn: 9,
    returnIn: 14,
    guests: 2,
    cabin: 'economy',
    cabinLabel: 'Economy',
  },
  {
    id: 'ccu-lux',
    origin: LANDING_AIRPORTS[0],
    destination: LANDING_AIRPORTS[6],
    departIn: 65,
    returnIn: 72,
    guests: 1,
    cabin: 'business',
    cabinLabel: 'Business',
  },
]

export const KOLKATA_DESTINATIONS: InspiredDestination[] = [
  {
    id: 'paris',
    city: 'Paris',
    code: 'CDG',
    country: 'France',
    tripTag: 'Round trip · Economy',
    fareInr: 'INR 53,321*',
    milesNumeric: '76,878 miles',
    milesRequired: '76,878 Miles',
    imageUrl: '/images/dest-paris.jpg',
    cabin: 'economy',
  },
  {
    id: 'toronto',
    city: 'Toronto',
    code: 'YYZ',
    country: 'Canada',
    tripTag: 'Round trip · Economy',
    fareInr: 'INR 115,242*',
    milesNumeric: '164,794 miles',
    milesRequired: '164,794 Miles',
    imageUrl: '/images/dest-toronto.jpg',
    cabin: 'economy',
  },
  {
    id: 'boston',
    city: 'Boston',
    code: 'BOS',
    country: 'United States',
    tripTag: 'Round trip · Economy',
    fareInr: 'INR 75,122*',
    milesNumeric: '107,981 miles',
    milesRequired: '107,981 Miles',
    imageUrl: '/images/dest-boston.jpg',
    cabin: 'economy',
  },
  {
    id: 'newyork',
    city: 'New York',
    code: 'JFK',
    country: 'United States',
    tripTag: 'Round trip · Economy',
    fareInr: 'INR 93,839*',
    milesNumeric: '134,575 miles',
    milesRequired: '134,575 Miles',
    imageUrl: '/images/dest-newyork.jpg',
    cabin: 'economy',
  },
  {
    id: 'washington',
    city: 'Washington DC',
    code: 'IAD',
    country: 'United States',
    tripTag: 'Round trip · Economy',
    fareInr: 'INR 83,722*',
    milesNumeric: '120,145 miles',
    milesRequired: '120,145 Miles',
    imageUrl: '/images/dest-washington.jpg',
    cabin: 'economy',
  },
]

export const EXTRA_INSPIRED_DESTINATIONS: InspiredDestination[] = [
  {
    id: 'gothenburg',
    city: 'Gothenburg',
    code: 'GOT',
    country: 'Sweden',
    tripTag: 'Round trip · Economy',
    fareInr: 'INR 67,685*',
    milesNumeric: '92,400 miles',
    milesRequired: '92,400 Miles',
    imageUrl: '/images/hero-gothenburg-sunset.jpg',
    cabin: 'economy',
  },
  {
    id: 'london',
    city: 'London',
    code: 'LHR',
    country: 'United Kingdom',
    tripTag: 'Round trip · Premium',
    fareInr: 'INR 74,900*',
    milesNumeric: '102,500 miles',
    milesRequired: '102,500 Miles',
    imageUrl: '/images/dest-london.jpg',
    cabin: 'premium',
  },
  {
    id: 'zurich',
    city: 'Zurich',
    code: 'ZRH',
    country: 'Switzerland',
    tripTag: 'Round trip · Business',
    fareInr: 'INR 1,42,800*',
    milesNumeric: '188,000 miles',
    milesRequired: '188,000 Miles',
    imageUrl: '/images/dest-zurich.jpg',
    cabin: 'business',
  },
  {
    id: 'tokyo',
    city: 'Tokyo',
    code: 'HND',
    country: 'Japan',
    tripTag: 'Round trip · Economy',
    fareInr: 'INR 62,400*',
    milesNumeric: '86,200 miles',
    milesRequired: '86,200 Miles',
    imageUrl: '/images/dest-tokyo.jpg',
    cabin: 'economy',
  },
]
