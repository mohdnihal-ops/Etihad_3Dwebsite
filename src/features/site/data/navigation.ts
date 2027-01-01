import {
  Award,
  Briefcase,
  Clock,
  Compass,
  HelpCircle,
  Plane,
  Tag,
  TicketCheck,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { EtihadTailfinWireframeIcon } from '@/features/landing/components/EtihadBrandIcons'
import type { PageId } from '@/lib/hashRoute'

export type NavIconComponent = ComponentType<{
  className?: string
  strokeWidth?: number | string
}>

export interface NavLink {
  label: string
  href: string
}

export interface NavItem extends NavLink {
  id: PageId | 'book'
  icon: NavIconComponent
  children: NavLink[]
}

export const PRIMARY_NAV: NavItem[] = [
  {
    id: 'book',
    label: 'Book',
    href: '#top',
    icon: Plane,
    children: [
      { label: 'Flights', href: '#top' },
      { label: 'Destinations', href: '#flights' },
      { label: 'Abu Dhabi stopover', href: '#/plan/stopover' },
    ],
  },
  {
    id: 'manage',
    label: 'Manage',
    href: '#/manage',
    icon: Briefcase,
    children: [
      { label: 'My trip', href: '#/manage' },
      { label: 'Choose seats', href: '#/seats' },
      { label: 'Extras', href: '#/manage/extras' },
      { label: 'Before you fly', href: '#/manage/prepare' },
    ],
  },
  {
    id: 'check-in',
    label: 'Check-in',
    href: '#/check-in',
    icon: TicketCheck,
    children: [
      { label: 'Online check-in', href: '#/check-in' },
      { label: 'Home, city and airport', href: '#/check-in/ways' },
    ],
  },
  {
    id: 'flight-status',
    label: 'Flight status',
    href: '#/flight-status',
    icon: Clock,
    children: [],
  },
  {
    id: 'plan',
    label: 'Plan',
    href: '#/plan',
    icon: Compass,
    children: [
      { label: 'Our cabins', href: '#/plan/cabins' },
      { label: 'Travel essentials', href: '#/plan/essentials' },
      { label: 'Zayed International', href: '#/plan/airport' },
      { label: 'Abu Dhabi stopover', href: '#/plan/stopover' },
    ],
  },
  {
    id: 'offers',
    label: 'Offers',
    href: '#/offers',
    icon: Tag,
    children: [
      { label: 'Flight deals', href: '#/offers/deals' },
      { label: 'Abu Dhabi Pass', href: '#/offers/more' },
    ],
  },
  {
    id: 'loyalty',
    label: 'Loyalty',
    href: '#/loyalty',
    icon: Award,
    children: [
      { label: 'Tiers and benefits', href: '#/loyalty/tiers' },
      { label: 'Earn and spend miles', href: '#/loyalty/miles' },
    ],
  },
  {
    id: 'help',
    label: 'Help',
    href: '#/help',
    icon: HelpCircle,
    children: [
      { label: 'Help centre', href: '#/help' },
      { label: 'Common questions', href: '#/help/faq' },
      { label: 'Baggage', href: '#/plan/essentials' },
    ],
  },
]

export const BRAND_NAV: NavItem = {
  id: 'our-brand',
  label: 'Our brand',
  href: '#/our-brand',
  icon: EtihadTailfinWireframeIcon,
  children: [],
}

export interface FooterLink extends NavLink {
  external?: boolean
}

export const FOOTER_COLUMNS: { heading: string; links: FooterLink[] }[] = [
  {
    heading: 'About Us',
    links: [
      { label: 'Corporate profile', href: '#/our-brand' },
      { label: 'News', href: '#/our-brand' },
      { label: 'Our sponsorships', href: '#/our-brand' },
      { label: 'Our codeshare partners', href: '#/our-brand' },
      { label: 'Our responsibility', href: '#/our-brand' },
      { label: 'Careers', href: 'https://careers.etihad.com', external: true },
      { label: 'Ethics and compliance', href: '#/our-brand' },
      { label: 'Accessibility statement', href: '#/help' },
    ],
  },
  {
    heading: 'Flights & Travel',
    links: [
      { label: 'Travel Requirements', href: '#/plan/essentials' },
      { label: 'Fly with Etihad', href: '#/plan/cabins' },
      { label: 'Book flights', href: '#top' },
      { label: 'International flight deals', href: '#/offers' },
      { label: 'Flight status', href: '#/flight-status' },
      { label: 'Experience Abu Dhabi', href: '#/plan/airport' },
      { label: 'Abu Dhabi Stopover', href: '#/plan/stopover' },
      { label: 'Etihad Escapes', href: '#/offers/more' },
    ],
  },
  {
    heading: 'Etihad Guest',
    links: [
      { label: 'Our programme', href: '#/loyalty' },
      { label: 'Tiers and benefits', href: '#/loyalty/tiers' },
      { label: 'Our partners', href: '#/loyalty/miles' },
      { label: 'Earn miles', href: '#/loyalty/miles' },
      { label: 'Spend miles', href: '#/loyalty/miles' },
      { label: 'Miles calculator', href: '#/loyalty/miles' },
      { label: 'Offers', href: '#/offers' },
    ],
  },
  {
    heading: 'Top Flight Destinations',
    links: [
      { label: 'Flights to London', href: '#top', external: true },
      { label: 'Flights to New York', href: '#top', external: true },
      { label: 'Flights to Paris', href: '#top', external: true },
      { label: 'Flights to Amsterdam', href: '#top', external: true },
      { label: 'Flights to Abu Dhabi', href: '#top', external: true },
      { label: 'Flights to Toronto', href: '#top', external: true },
      { label: 'Flights to Prague', href: '#top', external: true },
    ],
  },
]

export const SOCIAL_LINKS: { id: 'linkedin' | 'facebook' | 'instagram' | 'x' | 'youtube'; label: string; href: string }[] = [
  { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/company/etihadairways' },
  { id: 'facebook', label: 'Facebook', href: 'https://www.facebook.com/etihad' },
  { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/etihad' },
  { id: 'x', label: 'X', href: 'https://x.com/etihad' },
  { id: 'youtube', label: 'YouTube', href: 'https://www.youtube.com/EtihadAirways' },
]

export const AWARDS: { title: string; issuer: string; year: string }[] = [
  {
    title: "World's Safest Full-Service Airline",
    issuer: 'AIRLINE RATINGS',
    year: '2026',
  },
  {
    title: "World's Leading Airline Lounge Business Class",
    issuer: 'WORLD TRAVEL AWARDS',
    year: '2025',
  },
  {
    title: "World's Leading Airline Economy Class",
    issuer: 'WORLD TRAVEL AWARDS',
    year: '2025',
  },
  {
    title: "World's Leading Airline Customer Experience",
    issuer: 'WORLD TRAVEL AWARDS',
    year: '2025',
  },
  {
    title: 'Five Star Global Airline',
    issuer: 'APEX',
    year: '2026',
  },
]

export const LEGAL_LINKS: NavLink[] = [
  { label: 'Terms and Conditions', href: '#/help' },
  { label: 'Privacy policy', href: '#/help' },
  { label: 'Cookie policy', href: '#/help' },
  { label: 'Rules and notices', href: '#/help' },
  { label: 'Cookie Settings', href: '#/help' },
  { label: 'Tax Refund', href: '#/help/faq' },
  { label: 'GST Information', href: '#/help/faq' },
]
