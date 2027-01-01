import { Check } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import {
  EXTRA_INSPIRED_DESTINATIONS,
  KOLKATA_DESTINATIONS,
  type InspiredDestination,
} from '@/features/landing/data/landingData'
import type { HeroCabinClass } from '@/features/hero/data/seatHeroData'
import {
  AIRPORT_POINTS,
  BRAND_PILLARS,
  CABINS,
  CHECK_IN_TIMES,
  CHECK_IN_WAYS,
  CONTACT_WAYS,
  ESSENTIALS,
  EXTRAS,
  HELP_TOPICS,
  MILES_WAYS,
  OFFER_EXTRAS,
  ON_BOARD,
  PAGE_HEROES,
  PREPARE,
  STOPOVER_PLACES,
  TIERS,
} from '@/features/site/data/content'
import type { PageId } from '@/lib/hashRoute'
import {
  DARK_BUTTON_CLASS,
  GoldLink,
  HashLink,
  PillTabs,
  QuestionList,
  SectionTitle,
  TileGrid,
} from './primitives'
import { FlightStatusTool, TripLookup } from './TripTools'

interface InnerPageProps {
  page: PageId
  onOpenCabin: (cabin: HeroCabinClass) => void
  onSelectDestination: (destination: InspiredDestination) => void
}

function Block({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-14 scroll-mt-6 px-2 sm:px-6 lg:px-8">
      {children}
    </section>
  )
}

export function InnerPage({ page, onOpenCabin, onSelectDestination }: InnerPageProps) {
  const hero = PAGE_HEROES[page]

  const tool =
    page === 'manage' || page === 'check-in' ? (
      <TripLookup mode={page} />
    ) : page === 'flight-status' ? (
      <FlightStatusTool />
    ) : null

  return (
    <div className="page-enter pb-6">
      <header
        className="relative flex min-h-[300px] sm:min-h-[340px] items-center overflow-hidden rounded-[28px] border border-white/45 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.34)]"
      >
        <img
          src={hero.imageUrl}
          alt={hero.imageAlt}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#10161D]/75 via-[#10161D]/40 to-[#10161D]/10" />
        <div className={`relative px-6 sm:px-12 py-14 text-white ${tool ? 'pb-24' : ''}`}>
          <h1 className="max-w-[16ch] text-[32px] sm:text-[46px] font-medium tracking-[-0.03em] leading-[1.06] text-balance">
            {hero.title}
          </h1>
          <p className="mt-3 max-w-[46ch] text-[14.5px] sm:text-[15.5px] leading-relaxed text-white/90">
            {hero.subtitle}
          </p>
        </div>
      </header>
      {tool && (
        <div className="relative z-10 -mt-14 px-3 sm:px-10">
          {tool}
        </div>
      )}
      <div>
        {page === 'manage' && <ManageContent />}
        {page === 'check-in' && <CheckInContent />}
        {page === 'flight-status' && <FlightStatusContent />}
        {page === 'plan' && <PlanContent onOpenCabin={onOpenCabin} />}
        {page === 'offers' && <OffersContent onSelectDestination={onSelectDestination} />}
        {page === 'loyalty' && <LoyaltyContent />}
        {page === 'help' && <HelpContent />}
        {page === 'our-brand' && <BrandContent />}
      </div>
    </div>
  )
}

function ManageContent() {
  return (
    <>
      <Block id="extras">
        <SectionTitle lead="Make it" gold="yours" subtitle="Add what you need now, or any time before you fly." />
        <TileGrid tiles={EXTRAS} />
      </Block>
      <Block id="prepare">
        <SectionTitle lead="Before you" gold="fly" />
        <TileGrid tiles={PREPARE} />
      </Block>
    </>
  )
}

function CheckInContent() {
  return (
    <>
      <Block>
        <SectionTitle lead="Times to" gold="remember" />
        <dl className="studio-glass-panel mt-6 grid grid-cols-2 xl:grid-cols-4 rounded-[22px] p-2">
          {CHECK_IN_TIMES.map((time) => (
            <div key={time.label} className="flex flex-col-reverse justify-end p-4">
              <dt className="mt-1 text-[13px] leading-snug text-slate-700">{time.label}</dt>
              <dd className="text-[30px] font-medium tracking-[-0.03em] text-[#181A1F] tabular-nums">
                {time.value}
                <span className="block text-[12px] font-normal tracking-normal text-slate-600">
                  {time.note}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </Block>
      <Block id="ways">
        <SectionTitle lead="Four ways to" gold="check in" />
        <TileGrid tiles={CHECK_IN_WAYS} />
      </Block>
    </>
  )
}

function FlightStatusContent() {
  return (
    <Block>
      <SectionTitle lead="If plans" gold="change" />
      <div className="mt-6">
        <QuestionList questions={HELP_TOPICS[0].questions} />
      </div>
    </Block>
  )
}

function PlanContent({ onOpenCabin }: { onOpenCabin: (cabin: HeroCabinClass) => void }) {
  const [topicId, setTopicId] = useState(ESSENTIALS[0].id)
  const topic = ESSENTIALS.find((item) => item.id === topicId) ?? ESSENTIALS[0]
  return (
    <>
      <Block id="cabins">
        <SectionTitle
          lead="Find your"
          gold="cabin"
          subtitle="Compare the three cabins, then step inside any of them in 3D."
        />
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {CABINS.map((cabin) => (
            <article
              key={cabin.id}
              className="studio-glass-panel flex flex-col overflow-hidden rounded-[22px]"
            >
              <img
                src={cabin.imageUrl}
                alt={`${cabin.title} cabin`}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-[18px] font-medium tracking-[-0.015em]">{cabin.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">{cabin.body}</p>
                <ul className="mt-4 mb-5 space-y-2 text-[13px] text-slate-700">
                  {cabin.points.map((point) => (
                    <li key={point} className="flex items-center gap-2">
                      <Check className="h-3.5 w-3.5 text-[#8E6936]" strokeWidth={2.4} />
                      {point}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => onOpenCabin(cabin.id)}
                  className={`${DARK_BUTTON_CLASS} mt-auto`}
                >
                  View {cabin.title} seats
                </button>
              </div>
            </article>
          ))}
        </div>
        <TileGrid tiles={ON_BOARD} />
      </Block>

      <Block id="essentials">
        <SectionTitle lead="Travel" gold="essentials" />
        <div className="mt-5">
          <PillTabs label="Topic" options={ESSENTIALS} value={topicId} onChange={setTopicId} />
        </div>
        <div className="studio-glass-panel mt-4 rounded-[22px] p-6">
          <h3 className="text-[18px] font-medium tracking-[-0.015em]">{topic.title}</h3>
          <ul className="mt-4 space-y-3">
            {topic.points.map((point) => (
              <li key={point} className="flex gap-3 text-[14px] leading-relaxed text-slate-700">
                <Check className="mt-1 h-4 w-4 shrink-0 text-[#8E6936]" strokeWidth={2.2} />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </Block>

      <Block id="airport">
        <div className="studio-glass-panel grid grid-cols-1 xl:grid-cols-2 overflow-hidden rounded-[26px]">
          <img
            src="/images/terminal-lounge.jpg"
            alt="Bright terminal seating beside tall windows"
            loading="lazy"
            className="h-56 xl:h-full w-full object-cover"
          />
          <div className="p-6 sm:p-8">
            <SectionTitle
              lead="Zayed"
              gold="International"
              subtitle="Our home in Abu Dhabi is designed for short walks and easy connections."
            />
            <dl className="mt-6 space-y-4">
              {AIRPORT_POINTS.map((point) => (
                <div key={point.value}>
                  <dt className="text-[14px] font-medium">{point.value}</dt>
                  <dd className="text-[13px] text-slate-600">{point.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Block>

      <Block id="stopover">
        <SectionTitle
          lead="Stay a while in"
          gold="Abu Dhabi"
          subtitle="Connecting through Abu Dhabi? Etihad's stopover offers up to two complimentary hotel nights on eligible trips."
        />
        <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-8">
          {STOPOVER_PLACES.map((place) => (
            <li key={place.title} className="border-t border-slate-500/30 py-4">
              <h3 className="text-[15px] font-medium">{place.title}</h3>
              <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{place.body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <GoldLink href="#top">Search flights</GoldLink>
        </div>
      </Block>
    </>
  )
}

const DEALS = [...KOLKATA_DESTINATIONS, ...EXTRA_INSPIRED_DESTINATIONS]

function OffersContent({
  onSelectDestination,
}: {
  onSelectDestination: (destination: InspiredDestination) => void
}) {
  const [cabin, setCabin] = useState<'all' | HeroCabinClass>('all')
  const deals = DEALS.filter((deal) => cabin === 'all' || deal.cabin === cabin)
  return (
    <>
      <Block id="deals">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle lead="Flight deals from" gold="Kolkata" />
          <PillTabs
            label="Cabin"
            options={[
              { id: 'all', label: 'All' },
              { id: 'economy', label: 'Economy' },
              { id: 'premium', label: 'Premium' },
              { id: 'business', label: 'Business' },
            ]}
            value={cabin}
            onChange={setCabin}
          />
        </div>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {deals.map((deal) => (
            <button
              key={deal.id}
              type="button"
              onClick={() => onSelectDestination(deal)}
              className="group studio-glass-panel overflow-hidden rounded-[22px] text-left cursor-pointer"
            >
              <span className="block aspect-[16/9] overflow-hidden">
                <img
                  src={deal.imageUrl}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </span>
              <span className="flex items-end justify-between gap-3 p-4">
                <span>
                  <span className="block text-[17px] font-medium tracking-[-0.015em]">
                    {deal.city}
                  </span>
                  <span className="text-[12px] text-slate-600">{deal.tripTag}</span>
                </span>
                <span className="text-right">
                  <span className="block text-[14px] font-semibold tabular-nums">
                    {deal.fareInr}
                  </span>
                  <span className="text-[12px] text-slate-600 tabular-nums">
                    or {deal.milesNumeric}
                  </span>
                </span>
              </span>
            </button>
          ))}
        </div>
        <p className="mt-4 text-[12px] text-slate-600">
          *Sample fares for this concept, not live prices.
        </p>
      </Block>
      <Block id="more">
        <SectionTitle lead="More from every" gold="trip" />
        <TileGrid tiles={OFFER_EXTRAS} />
      </Block>
    </>
  )
}

function LoyaltyContent() {
  const [miles, setMiles] = useState(32000)
  const tierIndex = TIERS.reduce((best, tier, index) => (miles >= tier.miles ? index : best), 0)
  const next = TIERS[tierIndex + 1]
  return (
    <>
      <Block id="tiers">
        <SectionTitle
          lead="Which tier are"
          gold="you?"
          subtitle="Move the slider to the Tier Miles you expect to earn in a year."
        />
        <div className="studio-glass-panel mt-6 rounded-[24px] p-5 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[28px] font-medium tracking-[-0.03em] tabular-nums">
              {miles.toLocaleString('en-US')}{' '}
              <span className="text-[14px] font-normal tracking-normal text-slate-600">
                Tier Miles
              </span>
            </p>
            <p role="status" className="text-[13.5px] text-slate-700">
              {next
                ? `${TIERS[tierIndex].name}. ${(next.miles - miles).toLocaleString('en-US')} more for ${next.name}`
                : `${TIERS[tierIndex].name}, our highest tier earned with miles`}
            </p>
          </div>
          <input
            type="range"
            min={0}
            max={140000}
            step={1000}
            value={miles}
            onChange={(event) => setMiles(Number(event.target.value))}
            aria-label="Tier Miles in a year"
            className="mt-4 w-full accent-[#8E6936] cursor-pointer"
          />
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {TIERS.map((tier, index) => (
              <div
                key={tier.name}
                className={`rounded-[20px] p-4 transition-colors duration-300 ${
                  index === tierIndex
                    ? 'bg-white shadow-[0_18px_40px_-18px_rgba(15,23,42,0.35)]'
                    : 'bg-white/40'
                }`}
              >
                <span
                  className="block h-20 rounded-[14px] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]"
                  style={{ background: tier.tone }}
                />
                <h3 className="mt-3 text-[16px] font-medium">{tier.name}</h3>
                <p className="text-[12.5px] text-slate-600 tabular-nums">
                  {tier.miles
                    ? `${tier.miles.toLocaleString('en-US')} Tier Miles, ${tier.rule}`
                    : tier.rule}
                </p>
                <ul className="mt-3 space-y-1.5 text-[12.5px] text-slate-700">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="flex gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8E6936]" />
                      {perk}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[12px] text-slate-600">
            Example benefits. The top tier, Emerald, is based on yearly spend instead.
          </p>
        </div>
      </Block>
      <Block id="miles">
        <SectionTitle lead="Earn it, then" gold="enjoy it" />
        <TileGrid tiles={MILES_WAYS} />
      </Block>
    </>
  )
}

function HelpContent() {
  const [topicId, setTopicId] = useState(HELP_TOPICS[0].id)
  const topic = HELP_TOPICS.find((item) => item.id === topicId) ?? HELP_TOPICS[0]
  return (
    <>
      <Block id="faq">
        <SectionTitle lead="Common" gold="questions" />
        <div className="mt-5 mb-4">
          <PillTabs label="Topic" options={HELP_TOPICS} value={topicId} onChange={setTopicId} />
        </div>
        <QuestionList key={topic.id} questions={topic.questions} />
      </Block>
      <Block id="contact">
        <SectionTitle lead="Talk to" gold="us" />
        <TileGrid tiles={CONTACT_WAYS} />
        <p className="mt-4 text-[13px] text-slate-700">
          This site is a design concept. For help with a real booking, use{' '}
          <a
            href="https://www.etihad.com/en-in/help"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-[#181A1F] underline underline-offset-2"
          >
            Etihad&apos;s help centre
          </a>
          .
        </p>
      </Block>
    </>
  )
}

function BrandContent() {
  return (
    <>
      <Block>
        <p className="max-w-[24ch] text-[28px] sm:text-[38px] font-medium tracking-[-0.03em] leading-[1.15] text-balance">
          Some journeys end at an airport. The best ones keep going.
        </p>
        <p className="mt-5 max-w-[62ch] text-[15px] leading-relaxed text-slate-700">
          Beyond Borders is about what travel opens up: a new idea, a new friend, a different way of
          seeing home. The cabin, the crew and the welcome are there to give you room for it.
        </p>
        <TileGrid tiles={BRAND_PILLARS} />
      </Block>
      <Block>
        <div className="relative overflow-hidden rounded-[26px] border border-white/60">
          <img
            src="/images/cabin-business.jpg"
            alt="Business cabin with warm reading lights"
            loading="lazy"
            className="h-[320px] w-full object-cover"
          />
          <div className="studio-glass-panel absolute inset-x-4 bottom-4 rounded-[20px] p-5 sm:right-auto sm:max-w-sm">
            <h2 className="text-[18px] font-medium tracking-[-0.015em]">Step inside</h2>
            <p className="mt-1 mb-4 text-[13px] leading-relaxed text-slate-700">
              Walk the aisle and try a seat in the 3D cabin.
            </p>
            <HashLink href="#/seats" className={DARK_BUTTON_CLASS}>
              Explore the cabins
            </HashLink>
          </div>
        </div>
      </Block>
    </>
  )
}
