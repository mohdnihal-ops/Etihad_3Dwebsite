import { Check, Plane, Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { DARK_BUTTON_CLASS, FIELD_BOX_CLASS, FIELD_CLASS, HashLink, PillTabs } from './primitives'
import { LANDING_AIRPORTS } from '@/features/landing/data/landingData'

const LABEL_CLASS = 'text-[11.5px] font-medium text-slate-600'

function formatDay(offset: number) {
  const day = new Date()
  day.setDate(day.getDate() + offset)
  return day.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

function RouteLine({
  from,
  to,
  depart,
  arrive,
  progress,
}: {
  from: { city: string; code: string }
  to: { city: string; code: string }
  depart: string
  arrive: string
  progress: number
}) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 sm:gap-6">
      <div>
        <p className="text-[26px] sm:text-[32px] font-medium tracking-[-0.03em] tabular-nums">
          {depart}
        </p>
        <p className="text-[12.5px] text-slate-600">
          {from.city} ({from.code})
        </p>
      </div>
      <div className="relative h-px bg-slate-500/40" aria-hidden="true">
        <span
          className="absolute inset-y-0 left-0 bg-[#B68B4E]"
          style={{ width: `${progress * 100}%` }}
        />
        <Plane
          className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rotate-45 fill-[#181A1F] text-[#181A1F]"
          style={{ left: `${progress * 100}%` }}
        />
      </div>
      <div className="text-right">
        <p className="text-[26px] sm:text-[32px] font-medium tracking-[-0.03em] tabular-nums">
          {arrive}
        </p>
        <p className="text-[12.5px] text-slate-600">
          {to.city} ({to.code})
        </p>
      </div>
    </div>
  )
}

/** Booking lookup for Manage and Check-in. Works on sample data and sends nothing. */
export function TripLookup({ mode }: { mode: 'manage' | 'check-in' }) {
  const [reference, setReference] = useState('')
  const [lastName, setLastName] = useState('')
  const [found, setFound] = useState(false)
  const [checkedIn, setCheckedIn] = useState(false)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setFound(true)
  }

  return (
    <div className="studio-glass-panel rounded-[24px] p-4 sm:p-5 text-[#181A1F]">
      {!found ? (
        <>
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3"
          >
            <label className={FIELD_BOX_CLASS}>
              <span className={LABEL_CLASS}>Booking reference</span>
              <input
                value={reference}
                onChange={(event) => setReference(event.target.value.toUpperCase())}
                required
                pattern="[A-Z0-9]{6}"
                maxLength={6}
                title="Six letters or numbers"
                autoComplete="off"
                placeholder="6 characters"
                className={FIELD_CLASS}
              />
            </label>
            <label className={FIELD_BOX_CLASS}>
              <span className={LABEL_CLASS}>Last name</span>
              <input
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                required
                autoComplete="off"
                placeholder="As on your ticket"
                className={FIELD_CLASS}
              />
            </label>
            <button type="submit" className={DARK_BUTTON_CLASS}>
              <Search className="h-4 w-4" />
              {mode === 'manage' ? 'Find trip' : 'Check in'}
            </button>
          </form>
          <p className="mt-3 px-1 text-[12px] text-slate-600">
            Demo: any six characters open a sample trip. Nothing you type leaves this page.
          </p>
        </>
      ) : (
        <div role="status" className="p-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-[13px] text-slate-600">
              Sample trip <strong className="font-semibold text-[#181A1F]">{reference}</strong> ·{' '}
              {lastName} · {formatDay(1)}
            </p>
            {checkedIn && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B6E71] px-3 py-1 text-[12px] font-medium text-white">
                <Check className="h-3.5 w-3.5" /> Checked in
              </span>
            )}
          </div>
          <div className="mt-5">
            <RouteLine
              from={LANDING_AIRPORTS[0]}
              to={LANDING_AIRPORTS[3]}
              depart="04:20"
              arrive="08:05"
              progress={0}
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-2.5">
            {mode === 'check-in' && !checkedIn && (
              <button type="button" onClick={() => setCheckedIn(true)} className={DARK_BUTTON_CLASS}>
                Confirm check-in
              </button>
            )}
            <HashLink
              href="#/seats"
              className={
                mode === 'manage'
                  ? DARK_BUTTON_CLASS
                  : 'inline-flex items-center rounded-[16px] bg-white/70 hover:bg-white border border-white px-6 py-3 text-[13.5px] font-medium transition-colors'
              }
            >
              Choose seats
            </HashLink>
            <button
              type="button"
              onClick={() => {
                setFound(false)
                setCheckedIn(false)
              }}
              className="rounded-[16px] px-4 py-3 text-[13.5px] font-medium text-slate-700 hover:bg-white/50 transition-colors cursor-pointer"
            >
              Another booking
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const DAYS = [
  { id: '-1', label: 'Yesterday' },
  { id: '0', label: 'Today' },
  { id: '1', label: 'Tomorrow' },
] as const
type DayId = (typeof DAYS)[number]['id']

const DAY_STATUS: Record<DayId, { label: string; progress: number }> = {
  '-1': { label: 'Landed', progress: 1 },
  '0': { label: 'In the air', progress: 0.58 },
  '1': { label: 'Scheduled', progress: 0 },
}

export function FlightStatusTool() {
  const [by, setBy] = useState<'number' | 'route'>('number')
  const [day, setDay] = useState<DayId>('0')
  const [flightNumber, setFlightNumber] = useState('')
  const [from, setFrom] = useState('CCU')
  const [to, setTo] = useState('AUH')
  const [result, setResult] = useState<{ title: string; from: string; to: string } | null>(null)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setResult(
      by === 'number'
        ? { title: `EY ${flightNumber}`, from: 'CCU', to: 'AUH' }
        : { title: `${from} to ${to}`, from, to },
    )
  }
  const airport = (code: string) =>
    LANDING_AIRPORTS.find((option) => option.code === code) ?? LANDING_AIRPORTS[0]
  const status = DAY_STATUS[day]

  const select = (label: string, value: string, other: string, onChange: (code: string) => void) => (
    <label className={FIELD_BOX_CLASS}>
      <span className={LABEL_CLASS}>{label}</span>
      <select
        value={value}
        onChange={(event) => {
          onChange(event.target.value)
          setResult(null)
        }}
        className={FIELD_CLASS}
      >
        {LANDING_AIRPORTS.filter((option) => option.code !== other).map((option) => (
          <option key={option.code} value={option.code}>
            {option.city}, {option.code}
          </option>
        ))}
      </select>
    </label>
  )

  return (
    <div className="studio-glass-panel rounded-[24px] p-4 sm:p-5 text-[#181A1F]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Search by"
          options={[
            { id: 'number', label: 'Flight number' },
            { id: 'route', label: 'Route' },
          ]}
          value={by}
          onChange={(next) => {
            setBy(next)
            setResult(null)
          }}
        />
        <PillTabs label="Day" options={[...DAYS]} value={day} onChange={setDay} />
      </div>
      <form
        onSubmit={handleSubmit}
        className={`mt-4 grid grid-cols-1 gap-3 ${
          by === 'number' ? 'md:grid-cols-[1fr_auto]' : 'md:grid-cols-[1fr_1fr_auto]'
        }`}
      >
        {by === 'number' ? (
          <label className={FIELD_BOX_CLASS}>
            <span className={LABEL_CLASS}>Flight number</span>
            <span className="flex items-baseline gap-1.5">
              <span className="text-[14px] font-medium">EY</span>
              <input
                value={flightNumber}
                onChange={(event) => {
                  setFlightNumber(event.target.value.replace(/\D/g, ''))
                  setResult(null)
                }}
                required
                maxLength={4}
                inputMode="numeric"
                placeholder="Digits only"
                className={FIELD_CLASS}
              />
            </span>
          </label>
        ) : (
          <>
            {select('From', from, to, setFrom)}
            {select('To', to, from, setTo)}
          </>
        )}
        <button type="submit" className={DARK_BUTTON_CLASS}>
          <Search className="h-4 w-4" /> Show status
        </button>
      </form>

      {result && (
        <div role="status" className="mt-4 rounded-[20px] bg-white/60 border border-white p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[15px] font-medium">
              {result.title}{' '}
              <span className="font-normal text-slate-600">· {formatDay(Number(day))}</span>
            </p>
            <span className="rounded-full bg-[#2A3945] px-3 py-1 text-[12px] font-medium text-white">
              {status.label}
            </span>
          </div>
          <RouteLine
            from={airport(result.from)}
            to={airport(result.to)}
            depart="04:20"
            arrive="08:05"
            progress={status.progress}
          />
        </div>
      )}
      <p className="mt-3 px-1 text-[12px] text-slate-600">
        Sample times, not live data. For a real flight, use{' '}
        <a
          href="https://www.etihad.com/en-in/manage/flight-status"
          target="_blank"
          rel="noreferrer"
          className="font-medium text-[#181A1F] underline underline-offset-2"
        >
          Etihad&apos;s flight status page
        </a>
        .
      </p>
    </div>
  )
}
