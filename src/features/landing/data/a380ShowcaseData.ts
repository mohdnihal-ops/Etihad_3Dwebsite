export interface A380VideoSegment {
  id: 'aircraft' | 'suites' | 'dining' | 'lobby' | 'hospitality'
  label: string
  title: string
  caption: string
  startSec: number
  endSec: number
}

export const A380_SHOWCASE_VIDEO_SRC = '/videos/etihad-a380.mp4'
export const A380_SHOWCASE_POSTER_SRC = '/images/etihad-a380-poster.jpg'

export const A380_VIDEO_SEGMENTS: A380VideoSegment[] = [
  {
    id: 'aircraft',
    label: 'The A380',
    title: 'Double-deck icon in the sky',
    caption:
      'Sweeping aerial poise clad in the geometric Facets of Abu Dhabi livery.',
    startSec: 0,
    endSec: 6.2,
  },
  {
    id: 'suites',
    label: 'Private Suites',
    title: 'The Residence & First Apartments',
    caption:
      'Private leather seating, an ensuite onboard shower spa, and a full flat-bed suite.',
    startSec: 6.4,
    endSec: 18.8,
  },
  {
    id: 'dining',
    label: 'Dining',
    title: 'Culinary craft at 40,000 feet',
    caption:
      'Fresh seasonal plates curated onboard and served in private Apartment dining.',
    startSec: 19.2,
    endSec: 27.6,
  },
  {
    id: 'lobby',
    label: 'The Lobby',
    title: 'An upper-deck lounge above the clouds',
    caption:
      'Gather in semi-circular leather seating with traditional Arabic coffee service.',
    startSec: 39.6,
    endSec: 48.2,
  },
  {
    id: 'hospitality',
    label: 'Hospitality',
    title: 'Warmth that stays with you',
    caption:
      'Signature Etihad cabin crew care paired with spacious dual-deck cabins.',
    startSec: 60.2,
    endSec: 75.2,
  },
]
