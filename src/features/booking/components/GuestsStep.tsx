import { useState, type FormEvent } from 'react'
import { FIELD_BOX_CLASS, FIELD_CLASS } from '@/features/site/components/primitives'
import { todayIso } from '@/features/booking/engine'
import {
  COUNTRY_CODES,
  ageProblem,
  emailProblem,
  extractLocalDigits,
  formatDigitRule,
  isGuestsStepValid,
  phoneProblem,
  resolveCountry,
  type ContactDetails,
  type GuestDetails,
  type GuestType,
} from '@/features/booking/guestValidation'
import { LINK_CLASS, StepTitle } from './ui'

export type { ContactDetails, GuestDetails, GuestType }

export const GUEST_FORM_ID = 'guest-details'
const GUEST_LABEL: Record<GuestType, string> = {
  adult: 'Adult',
  child: 'Child',
  infant: 'Infant',
}

const SAMPLE_NAMES = ['Aarav', 'Meera', 'Kabir', 'Anaya', 'Rohan', 'Isha', 'Dev', 'Tara', 'Neel']
const SAMPLE_AGE: Record<GuestType, number> = { adult: 32, child: 7, infant: 1 }

interface GuestsStepProps {
  guests: GuestDetails[]
  contact: ContactDetails
  lastDay: string
  onChangeGuests: (guests: GuestDetails[]) => void
  onChangeContact: (contact: ContactDetails) => void
  onDone: () => void
}

export function GuestsStep({
  guests,
  contact,
  lastDay,
  onChangeGuests,
  onChangeContact,
  onDone,
}: GuestsStepProps) {
  const [submitted, setSubmitted] = useState(false)
  const [emailTouched, setEmailTouched] = useState(false)
  const [phoneTouched, setPhoneTouched] = useState(false)
  const [countryIso, setCountryIso] = useState<string>(() => {
    const matched = COUNTRY_CODES.find((c) => contact.phone.startsWith(`${c.dial} `))
    return matched?.iso ?? 'IN'
  })

  const selectedCountry = resolveCountry(contact.phone, countryIso)
  const localDigits = extractLocalDigits(contact.phone, selectedCountry)
  const expectedDigits = formatDigitRule(selectedCountry)
  const emailError = emailProblem(contact.email)
  const phoneError = phoneProblem(contact.phone, selectedCountry.iso)
  const showEmailError = (emailTouched || submitted) && emailError !== null
  const showPhoneError = (phoneTouched || submitted) && phoneError !== null

  const handleCountryChange = (nextIso: string) => {
    setCountryIso(nextIso)
    const nextCountry = resolveCountry('', nextIso)
    const clamped = localDigits.slice(0, nextCountry.maxDigits)
    onChangeContact({
      ...contact,
      phone: clamped ? `${nextCountry.dial} ${clamped}` : '',
    })
  }

  const handleLocalPhoneChange = (nextLocal: string) => {
    const dialDigits = selectedCountry.dial.slice(1)
    let digits = nextLocal.replace(/\D/g, '')
    // Support pasting full international format such as "+91 9876543210"
    if (
      (nextLocal.trim().startsWith('+') || digits.length > selectedCountry.maxDigits) &&
      digits.startsWith(dialDigits)
    ) {
      digits = digits.slice(dialDigits.length)
    }
    digits = digits.slice(0, selectedCountry.maxDigits)
    onChangeContact({
      ...contact,
      phone: digits ? `${selectedCountry.dial} ${digits}` : '',
    })
  }

  const update = (index: number, change: Partial<GuestDetails>) =>
    onChangeGuests(guests.map((guest, i) => (i === index ? { ...guest, ...change } : guest)))

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    if (isGuestsStepValid(guests, contact, lastDay)) {
      onDone()
    }
  }

  const fillSample = () => {
    onChangeGuests(
      guests.map((guest, index) => ({
        ...guest,
        title: index % 2 ? 'Ms' : 'Mr',
        first: SAMPLE_NAMES[index % SAMPLE_NAMES.length],
        last: 'Sample',
        dob: `${Number(lastDay.slice(0, 4)) - SAMPLE_AGE[guest.type]}-01-01`,
      })),
    )
    setCountryIso('IN')
    onChangeContact({ email: 'guest@example.com', phone: '+91 9876543210' })
  }

  const field = (
    label: string,
    value: string,
    onChange: (value: string) => void,
    options: { type?: string; max?: string; placeholder?: string; missingMessage?: string } = {},
  ) => {
    const showMissing = submitted && !value.trim()
    return (
      <div>
        <label
          className={`${FIELD_BOX_CLASS} ${
            showMissing ? '!border-[#A33A1B]/75 focus-within:!shadow-[0_0_0_2px_#A33A1B]' : ''
          }`}
        >
          <span className="text-[11.5px] font-medium text-slate-600">{label}</span>
          <input
            required
            autoComplete="off"
            type={options.type ?? 'text'}
            max={options.max}
            placeholder={options.placeholder}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className={FIELD_CLASS}
          />
        </label>
        {showMissing && options.missingMessage && (
          <p role="alert" className="mt-1.5 px-1 text-[12.5px] font-medium text-[#A33A1B]">
            {options.missingMessage}
          </p>
        )}
      </div>
    )
  }

  return (
    <form id={GUEST_FORM_ID} noValidate onSubmit={handleSubmit} className="page-enter">
      <StepTitle
        title="Who is travelling?"
        subtitle="Names must match the passport. Details stay on this page and are not sent or saved."
      >
        <button type="button" onClick={fillSample} className={LINK_CLASS}>
          Fill with sample details
        </button>
      </StepTitle>

      <div className="space-y-3">
        {guests.map((guest, index) => {
          const problem = submitted || guest.dob ? ageProblem(guest, lastDay) : null
          return (
            <fieldset key={index} className="studio-glass-panel rounded-[22px] p-4 sm:p-5">
              <legend className="sr-only">
                Guest {index + 1}, {GUEST_LABEL[guest.type]}
              </legend>
              <p aria-hidden="true" className="mb-3 text-[15px] font-medium">
                Guest {index + 1}
                <span className="font-normal text-slate-600">, {GUEST_LABEL[guest.type]}</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[110px_1fr_1fr_1fr] gap-3">
                <label className={FIELD_BOX_CLASS}>
                  <span className="text-[11.5px] font-medium text-slate-600">Title</span>
                  <select
                    value={guest.title}
                    onChange={(event) => update(index, { title: event.target.value })}
                    className={FIELD_CLASS}
                  >
                    {['Mr', 'Ms', 'Mrs', 'Mx', 'Dr'].map((title) => (
                      <option key={title}>{title}</option>
                    ))}
                  </select>
                </label>
                {field('First name', guest.first, (first) => update(index, { first }), {
                  missingMessage: 'Please enter first name.',
                })}
                {field('Last name', guest.last, (last) => update(index, { last }), {
                  missingMessage: 'Please enter last name.',
                })}
                {field('Date of birth', guest.dob, (dob) => update(index, { dob }), {
                  type: 'date',
                  max: todayIso(),
                  missingMessage: 'Please enter date of birth.',
                })}
              </div>
              {problem && (
                <p role="alert" className="mt-3 text-[13px] font-medium text-[#A33A1B]">
                  {problem}
                </p>
              )}
            </fieldset>
          )
        })}

        <fieldset className="studio-glass-panel rounded-[22px] p-4 sm:p-5">
          <legend className="sr-only">Contact details</legend>
          <p aria-hidden="true" className="mb-3 text-[15px] font-medium">
            Contact
            <span className="font-normal text-slate-600">, for flight updates</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
            <div>
              <label
                className={`${FIELD_BOX_CLASS} ${
                  showEmailError
                    ? '!border-[#A33A1B]/75 focus-within:!shadow-[0_0_0_2px_#A33A1B]'
                    : ''
                }`}
              >
                <span className="text-[11.5px] font-medium text-slate-600">Email</span>
                <input
                  required
                  autoComplete="off"
                  type="email"
                  placeholder="Enter your email address"
                  value={contact.email}
                  aria-invalid={showEmailError}
                  aria-describedby={showEmailError ? 'guest-email-error' : undefined}
                  onChange={(event) => onChangeContact({ ...contact, email: event.target.value })}
                  onBlur={() => setEmailTouched(true)}
                  className={FIELD_CLASS}
                />
              </label>
              {showEmailError && (
                <p
                  id="guest-email-error"
                  role="alert"
                  className="mt-1.5 px-1 text-[12.5px] font-medium text-[#A33A1B]"
                >
                  {emailError}
                </p>
              )}
            </div>

            <div>
              <div
                className={`${FIELD_BOX_CLASS} ${
                  showPhoneError
                    ? '!border-[#A33A1B]/75 focus-within:!shadow-[0_0_0_2px_#A33A1B]'
                    : ''
                }`}
              >
                <label
                  htmlFor="guest-mobile-input"
                  className="block text-[11.5px] font-medium text-slate-600"
                >
                  Mobile
                </label>
                <div className="mt-1 flex flex-wrap sm:flex-nowrap items-center gap-x-2.5 gap-y-2">
                  <select
                    aria-label="Country"
                    value={selectedCountry.iso}
                    onChange={(event) => handleCountryChange(event.target.value)}
                    className="bg-transparent text-[13.5px] font-medium text-[#181A1F] focus:outline-none cursor-pointer max-w-[160px] sm:max-w-[148px] truncate shrink-0"
                  >
                    {COUNTRY_CODES.map((country) => (
                      <option key={country.iso} value={country.iso}>
                        {country.name} ({country.dial})
                      </option>
                    ))}
                  </select>
                  <span aria-hidden="true" className="h-4 w-px bg-slate-300/90 shrink-0" />
                  <span className="text-[14px] font-semibold text-[#2A3945] tabular-nums shrink-0">
                    {selectedCountry.dial}
                  </span>
                  <input
                    id="guest-mobile-input"
                    required
                    autoComplete="off"
                    type="tel"
                    inputMode="numeric"
                    maxLength={selectedCountry.maxDigits + 4}
                    placeholder={`${expectedDigits}-digit mobile number`}
                    value={localDigits}
                    aria-invalid={showPhoneError}
                    aria-describedby={showPhoneError ? 'guest-mobile-error' : undefined}
                    onChange={(event) => handleLocalPhoneChange(event.target.value)}
                    onBlur={() => setPhoneTouched(true)}
                    className="flex-1 basis-[145px] min-w-[145px] bg-transparent text-[14px] font-medium text-[#181A1F] placeholder:text-slate-500 placeholder:font-normal focus:outline-none tabular-nums"
                  />
                </div>
              </div>
              {showPhoneError && (
                <p
                  id="guest-mobile-error"
                  role="alert"
                  className="mt-1.5 px-1 text-[12.5px] font-medium text-[#A33A1B]"
                >
                  {phoneError}
                </p>
              )}
            </div>
          </div>
        </fieldset>
      </div>
    </form>
  )
}
