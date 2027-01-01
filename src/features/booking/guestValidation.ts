import { todayIso } from './engine'

export type GuestType = 'adult' | 'child' | 'infant'

export interface GuestDetails {
  type: GuestType
  title: string
  first: string
  last: string
  dob: string
}

export interface ContactDetails {
  email: string
  phone: string
}

export interface CountryCodeOption {
  iso: string
  name: string
  dial: string
  minDigits: number
  maxDigits: number
}

export const COUNTRY_CODES: readonly CountryCodeOption[] = [
  { iso: 'IN', name: 'India', dial: '+91', minDigits: 10, maxDigits: 10 },
  { iso: 'AE', name: 'United Arab Emirates', dial: '+971', minDigits: 9, maxDigits: 9 },
  { iso: 'GB', name: 'United Kingdom', dial: '+44', minDigits: 10, maxDigits: 10 },
  { iso: 'US', name: 'United States', dial: '+1', minDigits: 10, maxDigits: 10 },
  { iso: 'CA', name: 'Canada', dial: '+1', minDigits: 10, maxDigits: 10 },
  { iso: 'AU', name: 'Australia', dial: '+61', minDigits: 9, maxDigits: 9 },
  { iso: 'FR', name: 'France', dial: '+33', minDigits: 9, maxDigits: 9 },
  { iso: 'DE', name: 'Germany', dial: '+49', minDigits: 10, maxDigits: 11 },
  { iso: 'IT', name: 'Italy', dial: '+39', minDigits: 9, maxDigits: 10 },
  { iso: 'JP', name: 'Japan', dial: '+81', minDigits: 10, maxDigits: 10 },
  { iso: 'LU', name: 'Luxembourg', dial: '+352', minDigits: 9, maxDigits: 9 },
  { iso: 'NL', name: 'Netherlands', dial: '+31', minDigits: 9, maxDigits: 9 },
  { iso: 'OM', name: 'Oman', dial: '+968', minDigits: 8, maxDigits: 8 },
  { iso: 'QA', name: 'Qatar', dial: '+974', minDigits: 8, maxDigits: 8 },
  { iso: 'SA', name: 'Saudi Arabia', dial: '+966', minDigits: 9, maxDigits: 9 },
  { iso: 'SG', name: 'Singapore', dial: '+65', minDigits: 8, maxDigits: 8 },
  { iso: 'ES', name: 'Spain', dial: '+34', minDigits: 9, maxDigits: 9 },
  { iso: 'SE', name: 'Sweden', dial: '+46', minDigits: 9, maxDigits: 9 },
  { iso: 'CH', name: 'Switzerland', dial: '+41', minDigits: 9, maxDigits: 9 },
  { iso: 'BH', name: 'Bahrain', dial: '+973', minDigits: 8, maxDigits: 8 },
  { iso: 'KW', name: 'Kuwait', dial: '+965', minDigits: 8, maxDigits: 8 },
  { iso: 'GH', name: 'Ghana', dial: '+233', minDigits: 9, maxDigits: 9 },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function ageOn(dob: string, day: string): number {
  const years = Number(day.slice(0, 4)) - Number(dob.slice(0, 4))
  return day.slice(5) < dob.slice(5) ? years - 1 : years
}

/** Age counts on the last travel day, so a child who turns two mid-trip needs a seat. */
export function ageProblem(guest: GuestDetails, lastDay: string): string | null {
  if (!guest.dob) return null
  if (guest.dob > todayIso()) return 'This date is in the future.'
  const age = ageOn(guest.dob, lastDay)
  if (guest.type === 'adult' && age < 12) return 'Adults must be 12 or over when they travel.'
  if (guest.type === 'child' && (age < 2 || age > 11)) {
    return 'Children must be 2 to 11 on the last day of travel.'
  }
  if (guest.type === 'infant' && age > 1) {
    return 'Infants must be under 2 for the whole trip. Add a child instead.'
  }
  return null
}

export function resolveCountry(phone: string, countryIso?: string): CountryCodeOption {
  if (countryIso) {
    const byIso = COUNTRY_CODES.find((c) => c.iso === countryIso)
    if (byIso) return byIso
  }
  const byDial = COUNTRY_CODES.find((c) => phone.startsWith(`${c.dial} `))
  return byDial ?? COUNTRY_CODES[0]
}

export function extractLocalDigits(phone: string, country: CountryCodeOption): string {
  const rawLocal = phone.startsWith(`${country.dial} `)
    ? phone.slice(country.dial.length + 1)
    : phone.replace(/^\+\d+\s*/, '')
  return rawLocal.replace(/\D/g, '')
}

export function formatDigitRule(country: CountryCodeOption): string {
  return country.minDigits === country.maxDigits
    ? `${country.minDigits}`
    : `${country.minDigits}–${country.maxDigits}`
}

export function emailProblem(email: string): string | null {
  const trimmed = email.trim()
  if (!trimmed) return 'Please enter your email address.'
  if (!EMAIL_PATTERN.test(trimmed)) return 'Please enter a valid email address.'
  return null
}

export function phoneProblem(phone: string, countryIso?: string): string | null {
  const country = resolveCountry(phone, countryIso)
  const digits = extractLocalDigits(phone, country)
  const expected = formatDigitRule(country)
  if (!digits.length) {
    return `Please enter your ${expected}-digit phone number.`
  }
  if (digits.length < country.minDigits || digits.length > country.maxDigits) {
    return `Please enter a valid ${expected}-digit phone number again.`
  }
  return null
}

export function isGuestsStepValid(
  guests: GuestDetails[],
  contact: ContactDetails,
  lastDay: string,
): boolean {
  const allGuestsValid = guests.every(
    (guest) =>
      guest.first.trim().length > 0 &&
      guest.last.trim().length > 0 &&
      guest.dob.length > 0 &&
      ageProblem(guest, lastDay) === null,
  )
  return (
    allGuestsValid &&
    emailProblem(contact.email) === null &&
    phoneProblem(contact.phone) === null
  )
}
