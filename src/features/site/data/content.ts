import {
  Armchair,
  ArrowUpCircle,
  Building2,
  Car,
  Coffee,
  FileCheck,
  Gift,
  Home,
  Luggage,
  MessageCircle,
  Phone,
  Plane,
  RefreshCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Ticket,
  UtensilsCrossed,
  Wifi,
  type LucideIcon,
} from 'lucide-react'
import type { PageId } from '@/lib/hashRoute'
import type { HeroCabinClass } from '@/features/hero/data/seatHeroData'

export interface PageHeroContent {
  title: string
  subtitle: string
  imageUrl: string
  imageAlt: string
}

export interface Tile {
  icon: LucideIcon
  title: string
  body: string
  cta?: { label: string; href: string }
}

export interface ImageTile {
  title: string
  cta: string
  href: string
  imageUrl: string
}

export interface Question {
  q: string
  a: string
}

export const PAGE_HEROES: Record<PageId, PageHeroContent> = {
  manage: {
    title: 'Your trip, your way',
    subtitle: 'Open your booking to pick seats, add extras or change plans.',
    imageUrl: '/images/wing-horizon.jpg',
    imageAlt: 'Aircraft wing above a bright layer of cloud',
  },
  'check-in': {
    title: 'Check in before you leave home',
    subtitle: 'Opens 30 hours before departure. Bring only your bags to the airport.',
    imageUrl: '/images/terminal-lounge.jpg',
    imageAlt: 'Sunlit airport terminal with floor-to-ceiling windows',
  },
  'flight-status': {
    title: 'Where is my flight?',
    subtitle: 'Follow a departure or arrival by flight number or by route.',
    imageUrl: '/images/hero-airliner.jpg',
    imageAlt: 'Airliner parked at a terminal gate',
  },
  plan: {
    title: 'Plan every detail',
    subtitle: 'Cabins, baggage, documents and time in Abu Dhabi, all in one place.',
    imageUrl: '/images/hero-abudhabi-skyline.jpg',
    imageAlt: 'Abu Dhabi skyline beside calm water at twilight',
  },
  offers: {
    title: 'More of the world, for less',
    subtitle: 'Return fares from Kolkata, with a miles price on every route.',
    imageUrl: '/images/hero-tokyo-twilight.jpg',
    imageAlt: 'Tokyo at dusk with Mount Fuji on the horizon',
  },
  loyalty: {
    title: 'Every flight takes you further',
    subtitle: 'Etihad Guest is free to join, and each tier adds more comfort.',
    imageUrl: '/images/guest-tier.jpg',
    imageAlt: 'Guest relaxing in a window seat with a drink',
  },
  help: {
    title: 'How can we help?',
    subtitle: 'Quick answers first, and a person when you need one.',
    imageUrl: '/images/guest-benefits-poster.jpg',
    imageAlt: 'Cabin crew member welcoming guests on board',
  },
  'our-brand': {
    title: 'Beyond Borders',
    subtitle: 'A flight can be the start of something bigger than the destination.',
    imageUrl: '/images/hero-zurich-alps.jpg',
    imageAlt: 'Sunrise over Zurich and the Swiss Alps',
  },
}

export const EXPERIENCE_CARDS: ImageTile[] = [
  {
    title: 'Zayed International Airport',
    cta: 'Explore',
    href: '#/plan/airport',
    imageUrl: '/images/hero-airliner.jpg',
  },
  {
    title: 'Quiet lounges',
    cta: 'Discover',
    href: '#/manage/extras',
    imageUrl: '/images/terminal-lounge.jpg',
  },
  {
    title: 'A stay in Abu Dhabi',
    cta: 'Learn more',
    href: '#/plan/stopover',
    imageUrl: '/images/hero-abudhabi-skyline.jpg',
  },
  {
    title: 'Life on board',
    cta: 'Discover',
    href: '#/plan/cabins',
    imageUrl: '/images/cabin-business.jpg',
  },
  {
    title: 'Travel extras',
    cta: 'Learn more',
    href: '#/manage/extras',
    imageUrl: '/images/cabin-first-suite.jpg',
  },
]

export const EXTRAS: Tile[] = [
  {
    icon: Armchair,
    title: 'Seats',
    body: 'Window, aisle or extra legroom. Look around the cabin in 3D before you choose.',
    cta: { label: 'Choose seats', href: '#/seats' },
  },
  {
    icon: Luggage,
    title: 'Extra baggage',
    body: 'Packing more? Booking it online ahead of time can cost up to 65% less than at the airport.',
    cta: { label: 'Baggage guide', href: '#/plan/essentials' },
  },
  {
    icon: ArrowUpCircle,
    title: 'Upgrades',
    body: 'Trade up to a cabin with more space, more privacy and a bed that lies flat.',
    cta: { label: 'Compare cabins', href: '#/plan/cabins' },
  },
  {
    icon: Star,
    title: 'Priority access',
    body: 'Shorter queues at check-in and boarding, and your bags among the first off.',
  },
  {
    icon: Coffee,
    title: 'Lounges',
    body: 'A calm place to eat, work or shower before you board.',
  },
  {
    icon: Ticket,
    title: 'Tours and activities',
    body: 'Landmarks, desert evenings and island days, ready when you land.',
    cta: { label: 'See Abu Dhabi', href: '#/plan/stopover' },
  },
]

export const PREPARE: Tile[] = [
  {
    icon: FileCheck,
    title: 'Visas and documents',
    body: 'Rules depend on your passport and route. Visas can take several days, so start early.',
    cta: { label: 'Travel essentials', href: '#/plan/essentials' },
  },
  {
    icon: ShieldCheck,
    title: 'Travel insurance',
    body: 'Cover for medical care and changes of plan can be added to a booking.',
  },
  {
    icon: RefreshCcw,
    title: 'Changes and refunds',
    body: 'Most trips can be changed online until two hours before departure.',
    cta: { label: 'Common questions', href: '#/help/faq' },
  },
]

export const CHECK_IN_WAYS: Tile[] = [
  {
    icon: Smartphone,
    title: 'Online',
    body: 'From 30 hours before departure. Add documents, confirm your seat and save your boarding pass.',
  },
  {
    icon: Home,
    title: 'At home',
    body: 'In Abu Dhabi, a team can check you in and collect your bags 24 to 5 hours before you fly.',
  },
  {
    icon: Building2,
    title: 'In the city',
    body: 'Drop bags from 24 hours ahead at the Cruise Terminal, Mussafah or Al Ain.',
  },
  {
    icon: Plane,
    title: 'At the airport',
    body: 'Desks open four hours before departure, with self-service kiosks at selected airports.',
  },
]

export const CHECK_IN_TIMES = [
  { label: 'Online check-in opens', value: '30 h', note: 'before departure' },
  { label: 'Airport desks open', value: '4 h', note: 'before departure' },
  { label: 'Economy desks close', value: '60 min', note: 'before departure' },
  { label: 'Business desks close', value: '45 min', note: 'before departure' },
]

export const CABINS: {
  id: HeroCabinClass
  title: string
  body: string
  points: string[]
  imageUrl: string
}[] = [
  {
    id: 'business',
    title: 'Business',
    body: 'A private studio with a wide side console and warm reading light.',
    points: ['Fully flat bed', 'Direct aisle access', 'Storage and a place to work'],
    imageUrl: '/images/cabin-business.jpg',
  },
  {
    id: 'premium',
    title: 'Premium Economy',
    body: 'A wider seat in a small, quiet cabin, with a leg rest and deeper recline.',
    points: ['2-3-2 layout', 'Leg rest and footrest', 'Adjustable headrest'],
    imageUrl: '/images/cabin-premium.jpg',
  },
  {
    id: 'economy',
    title: 'Economy',
    body: 'A supportive seat, your own screen and a window for every row.',
    points: ['3-3 layout', 'Extra legroom in row 14', 'Personal screen and USB'],
    imageUrl: '/images/cabin-economy.jpg',
  },
]

export const ON_BOARD: Tile[] = [
  {
    icon: Wifi,
    title: 'Wi-Fi and entertainment',
    body: 'Message friends, or settle in with films, music and games.',
  },
  {
    icon: UtensilsCrossed,
    title: 'Dining',
    body: 'Menus shaped by the places we fly to, with special meals on request.',
  },
  {
    icon: Sparkles,
    title: 'Comfort kit',
    body: 'Small essentials that help you arrive feeling fresh.',
  },
]

export const ESSENTIALS: { id: string; label: string; title: string; points: string[] }[] = [
  {
    id: 'baggage',
    label: 'Baggage',
    title: 'Pack with confidence',
    points: [
      'Your allowance depends on route, fare and cabin. It is shown on your ticket.',
      'Keep medicine, valuables, chargers and documents in your cabin bag.',
      'Spare batteries and power banks belong in the cabin, never in checked bags.',
      'Liquids over 100 ml go in checked baggage.',
    ],
  },
  {
    id: 'documents',
    label: 'Documents',
    title: 'Ready at the border',
    points: [
      'Check passport validity and visa rules for every country on your route.',
      'Names on your ticket and passport must match.',
      'Flying to the US from Abu Dhabi? Allow extra time for US Preclearance.',
    ],
  },
  {
    id: 'airport',
    label: 'At the airport',
    title: 'Timing that keeps you calm',
    points: [
      'Desks open four hours before departure.',
      'Economy closes 60 minutes before, Business 45 minutes before.',
      'For US flights, arrive four hours ahead.',
    ],
  },
  {
    id: 'assistance',
    label: 'Assistance',
    title: 'Support at every step',
    points: [
      'Ask for a wheelchair, special meal or medical support when you book.',
      'Families can request a bassinet or a child meal.',
      'Children travelling alone are looked after from check-in to arrival.',
    ],
  },
]

export const AIRPORT_POINTS = [
  { value: 'E-gates', label: 'Register once, then pass immigration in moments' },
  { value: 'Lounges', label: 'Dining, showers and quiet corners' },
  { value: 'Preclearance', label: 'Complete US border checks before you take off' },
]

export const STOPOVER_PLACES = [
  { title: 'Sheikh Zayed Grand Mosque', body: 'White marble courtyards, at their best near sunset.' },
  { title: 'Louvre Abu Dhabi', body: 'World art beneath a dome that scatters the light.' },
  { title: 'Yas Island', body: 'Theme parks, beaches and evenings by the marina.' },
  { title: 'Desert safari', body: 'Golden dunes by day and a camp under the stars.' },
  { title: 'Mangrove National Park', body: 'Quiet water trails to explore by kayak.' },
  { title: 'Qasr Al Watan', body: 'A working palace with grand halls open to visitors.' },
]

export const OFFER_EXTRAS: Tile[] = [
  {
    icon: Gift,
    title: 'Abu Dhabi Pass',
    body: 'Free when you fly to Abu Dhabi: a local SIM with data and savings at major attractions.',
    cta: { label: 'Plan your stay', href: '#/plan/stopover' },
  },
  {
    icon: Star,
    title: 'Member deals',
    body: 'Limited-time prices for guests who book with miles.',
    cta: { label: 'See Etihad Guest', href: '#/loyalty' },
  },
  {
    icon: Car,
    title: 'Hotels and cars',
    body: 'Add a room or a car to your flight and earn miles on both.',
  },
]

export const TIERS = [
  {
    name: 'Bronze',
    miles: 0,
    rule: 'Free to join',
    tone: 'linear-gradient(140deg,#c79a72,#8a5d3b)',
    perks: ['Free chat Wi-Fi on board', 'Earn and spend miles', 'Member-only offers'],
  },
  {
    name: 'Silver',
    miles: 25000,
    rule: '10,000 from flying',
    tone: 'linear-gradient(140deg,#dfe4ea,#8d98a6)',
    perks: ['Everything in Bronze', 'Priority check-in', 'Bonus miles on flights'],
  },
  {
    name: 'Gold',
    miles: 50000,
    rule: '20,000 from flying',
    tone: 'linear-gradient(140deg,#ecd29a,#a67a35)',
    perks: ['Everything in Silver', 'Lounge access', 'Priority boarding'],
  },
  {
    name: 'Platinum',
    miles: 125000,
    rule: '40,000 from flying',
    tone: 'linear-gradient(140deg,#5b6a78,#1f2b35)',
    perks: ['Everything in Gold', 'Extra custom benefits', 'Highest priority service'],
  },
]

export const MILES_WAYS: Tile[] = [
  {
    icon: Plane,
    title: 'Fly',
    body: 'Earn on Etihad flights and with more than 20 partner airlines.',
  },
  {
    icon: Building2,
    title: 'Stay and shop',
    body: 'Collect miles at hotels, car rentals and hundreds of retail partners.',
  },
  {
    icon: Gift,
    title: 'Spend',
    body: 'Use miles for flights, upgrades, holidays or something from the Reward Shop.',
    cta: { label: 'Flights with miles', href: '#/offers/deals' },
  },
]

export const CONTACT_WAYS: Tile[] = [
  {
    icon: MessageCircle,
    title: 'Chat and WhatsApp',
    body: 'The quickest route to an answer, any time of day.',
  },
  {
    icon: Phone,
    title: 'Call',
    body: 'Talk through a change or a complex trip with the support team.',
  },
  {
    icon: Star,
    title: 'Feedback',
    body: 'Tell us what went well and what could be better.',
  },
]

export const HELP_TOPICS: { id: string; label: string; questions: Question[] }[] = [
  {
    id: 'trip',
    label: 'Manage trip',
    questions: [
      {
        q: 'Can I change or cancel my flight?',
        a: 'Usually, yes. Open your booking under Manage. Your fare decides whether a fee applies, and changes close two hours before departure.',
      },
      {
        q: 'How do I pick or change my seat?',
        a: 'Go to Choose seats, pick a cabin and select any free seat. You can also walk through the cabin in 3D and sit in the seat first.',
      },
      {
        q: 'My flight is delayed. What now?',
        a: 'Follow the latest time under Flight status. If you miss a connection because of a delay, the airline will help you rebook.',
      },
    ],
  },
  {
    id: 'baggage',
    label: 'Baggage',
    questions: [
      {
        q: 'How much can I bring?',
        a: 'It depends on your route, fare and cabin. Your exact allowance is printed on your ticket.',
      },
      {
        q: 'When should I buy extra baggage?',
        a: 'As early as you can. Online prices are lower than at the airport, and online sales close before departure.',
      },
    ],
  },
  {
    id: 'refunds',
    label: 'Refunds',
    questions: [
      {
        q: 'How do I ask for a refund?',
        a: 'Cancel the trip under Manage and choose a refund if your fare allows it. The money goes back to the original payment method.',
      },
      {
        q: 'How long does it take?',
        a: 'It varies with your bank and how you paid. You can follow progress using your booking reference.',
      },
    ],
  },
  {
    id: 'guest',
    label: 'Etihad Guest',
    questions: [
      {
        q: 'What is the difference between miles and Tier Miles?',
        a: 'Miles are for spending. Tier Miles count towards your next tier.',
      },
      {
        q: 'When do my new benefits start?',
        a: 'Soon after you reach the tier. They appear in your profile and apply to upcoming trips.',
      },
    ],
  },
]

export const BRAND_PILLARS: Tile[] = [
  {
    icon: Sparkles,
    title: 'Made in Abu Dhabi',
    body: 'Shaped by a city that mixes desert calm with big ideas.',
  },
  {
    icon: Coffee,
    title: 'Generous by nature',
    body: 'Hospitality that notices the small things before you ask.',
  },
  {
    icon: Plane,
    title: 'Built to connect',
    body: 'One hub linking Asia, Europe, North America and beyond.',
  },
]
