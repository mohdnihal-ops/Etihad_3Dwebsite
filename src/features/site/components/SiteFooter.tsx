import { ExternalLink } from 'lucide-react'
import { useState } from 'react'
import {
  AWARDS,
  FOOTER_COLUMNS,
  LEGAL_LINKS,
  SOCIAL_LINKS,
} from '@/features/site/data/navigation'
import { HashLink } from './primitives'

const LINK_CLASS = 'text-[12.5px] sm:text-[13px] leading-snug text-white/78 hover:text-white transition-colors'
const OUTLINE_BUTTON_CLASS =
  'inline-flex items-center justify-center rounded-full border border-white/55 hover:bg-white/10 px-7 py-2.5 text-[13px] font-medium text-white transition-colors cursor-pointer'

function LaurelWreathSvg() {
  return (
    <svg
      viewBox="0 0 184 96"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none h-full w-full text-white/65"
    >
      {/* Left faceted laurel leaves curving up-inward */}
      <g fill="currentColor">
        <polygon points="36,78 24,72 30,84" />
        <polygon points="27,66 15,61 21,72" />
        <polygon points="21,52 10,48 16,58" />
        <polygon points="20,37 10,33 15,43" />
        <polygon points="25,23 16,18 20,28" />
        <polygon points="35,13 27,8 30,17" />
        <polygon points="48,86 38,83 45,91" />
        {/* Right faceted laurel leaves (mirrored cleanly) */}
        <polygon points="148,78 160,72 154,84" />
        <polygon points="157,66 169,61 163,72" />
        <polygon points="163,52 174,48 168,58" />
        <polygon points="164,37 174,33 169,43" />
        <polygon points="159,23 168,18 164,28" />
        <polygon points="149,13 157,8 154,17" />
        <polygon points="136,86 146,83 139,91" />
      </g>
    </svg>
  )
}

function SocialGlyph({
  id,
}: {
  id: 'linkedin' | 'facebook' | 'instagram' | 'x' | 'youtube'
}) {
  switch (id) {
    case 'linkedin':
      return (
        <span className="text-[12.5px] font-bold tracking-tight leading-none">
          in
        </span>
      )
    case 'facebook':
      return (
        <span className="text-[14px] font-bold leading-none">f</span>
      )
    case 'instagram':
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4 stroke-current fill-none" strokeWidth="1.6" aria-hidden="true">
          <rect x="3" y="3" width="14" height="14" rx="4" />
          <circle cx="10" cy="10" r="3.2" />
          <circle cx="14.2" cy="5.8" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'x':
      return (
        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
          <path d="M15.2 3h2.4l-5.2 5.9L18.5 17h-4.8l-3.7-4.9L5.7 17H3.3l5.5-6.3L3 3h4.9l3.4 4.5L15.2 3zm-.8 12.6h1.3L6.8 4.3H5.4l9 11.3z" />
        </svg>
      )
    case 'youtube':
      return (
        <svg viewBox="0 0 20 20" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M17.6 6.2a2.1 2.1 0 0 0-1.5-1.5C14.8 4.3 10 4.3 10 4.3s-4.8 0-6.1.4a2.1 2.1 0 0 0-1.5 1.5C2 7.5 2 10 2 10s0 2.5.4 3.8a2.1 2.1 0 0 0 1.5 1.5c1.3.4 6.1.4 6.1.4s4.8 0 6.1-.4a2.1 2.1 0 0 0 1.5-1.5c.4-1.3.4-3.8.4-3.8s0-2.5-.4-3.8zM8.4 12.4V7.6L12.6 10l-4.2 2.4z" />
        </svg>
      )
  }
}

export function SiteFooter() {
  const [subscribeMode, setSubscribeMode] = useState<'idle' | 'form' | 'done'>(
    'idle',
  )
  const [feedbackMode, setFeedbackMode] = useState<'idle' | 'form' | 'done'>(
    'idle',
  )

  return (
    <footer className="mx-auto w-full max-w-[1440px] px-3 sm:px-5 lg:px-6 pb-5 pt-10">
      <div
        className="rounded-[28px] border border-white/15 px-6 py-9 sm:px-10 text-white shadow-[0_24px_54px_-18px_rgba(15,23,42,0.45)]"
        style={{
          background:
            'linear-gradient(180deg, #2A3945 0%, #2A3945 12%, #1F2A33 34%, #181B20 70%, #14171B 100%)',
        }}
      >
        {/* Preserved Site Brand Logo */}
        <img
          src="/images/etihad-logo.png"
          alt="Etihad Beyond Borders"
          className="h-[42px] w-auto"
        />

        {/* Top 4 Link Columns (Matching Official Etihad Structure) */}
        <nav
          aria-label="Footer"
          className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8"
        >
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.heading}>
              <h2 className="text-[14px] font-semibold text-white">
                {column.heading}
              </h2>
              <ul className="mt-3.5 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.href.startsWith('http') ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className={`${LINK_CLASS} inline-flex items-center gap-1`}
                      >
                        <span>{link.label}</span>
                        {link.external && (
                          <ExternalLink className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />
                        )}
                      </a>
                    ) : (
                      <HashLink
                        href={link.href}
                        className={`${LINK_CLASS} inline-flex items-center gap-1`}
                      >
                        <span>{link.label}</span>
                        {link.external && (
                          <ExternalLink className="h-3 w-3 shrink-0 opacity-80" aria-hidden="true" />
                        )}
                      </HashLink>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {/* Middle Row: Awards & Recognition with Etihad Laurel Wreath Emblems */}
        <div className="mt-9 border-t border-white/12 pt-7">
          <h2 className="text-[14px] font-semibold text-white">
            Awards &amp; recognition
          </h2>
          <p className="mt-1 text-[13px] text-white/75">
            Award-winning airline, year after year.
          </p>

          <ul className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 items-center">
            {AWARDS.map((award) => (
              <li
                key={award.title}
                className="relative flex items-center justify-center h-[100px] sm:h-[104px] px-2 sm:px-4 text-center"
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  <LaurelWreathSvg />
                </div>
                <div className="relative z-10 max-w-[104px] sm:max-w-[116px] px-1">
                  <p className="text-[9.5px] sm:text-[10.5px] font-medium leading-[1.2] text-white/95">
                    {award.title}
                  </p>
                  <p className="mt-1 text-[7.5px] font-semibold uppercase tracking-[0.06em] text-white/65">
                    {award.issuer}
                  </p>
                  <p className="mt-0.5 text-[10.5px] font-semibold text-white tabular-nums">
                    {award.year}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Lower 4-Column Actions & Social Connect Row */}
        <div className="mt-8 border-t border-white/12 pt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 items-start">
          {/* 1. Need help? Get in touch */}
          <div>
            <h2 className="text-[14px] font-semibold text-white">
              Need help? Get in touch
            </h2>
            <p className="mt-1.5 mb-5 text-[13px] leading-relaxed text-white/72">
              If you need some assistance and you need to contact us, you can do
              so here.
            </p>
            <HashLink href="#/help" className={OUTLINE_BUTTON_CLASS}>
              Contact us
            </HashLink>
          </div>

          {/* 2. Subscribe to our offers */}
          <div>
            <h2 className="text-[14px] font-semibold text-white">
              Subscribe to our offers
            </h2>
            <p className="mt-1.5 mb-5 text-[13px] leading-relaxed text-white/72">
              Subscribe now for exclusive flight deals delivered straight to
              your inbox.
            </p>
            {subscribeMode === 'idle' && (
              <button
                type="button"
                onClick={() => setSubscribeMode('form')}
                className={OUTLINE_BUTTON_CLASS}
              >
                Subscribe
              </button>
            )}
            {subscribeMode === 'form' && (
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  setSubscribeMode('done')
                }}
              >
                <input
                  type="email"
                  required
                  aria-label="Email address"
                  placeholder="Email address"
                  className="min-w-0 flex-1 rounded-full bg-white/10 border border-white/30 px-3.5 py-2 text-[12.5px] text-white placeholder:text-white/55 focus:outline-none focus:border-white"
                />
                <button
                  type="submit"
                  className="rounded-full border border-white/55 hover:bg-white/10 px-4 py-2 text-[12.5px] font-medium text-white cursor-pointer"
                >
                  Join
                </button>
              </form>
            )}
            {subscribeMode === 'done' && (
              <p role="status" className="text-[12.5px] text-[#E5C68D]">
                Subscribed for offer updates.
              </p>
            )}
          </div>

          {/* 3. We love hearing from you */}
          <div>
            <h2 className="text-[14px] font-semibold text-white">
              We love hearing from you
            </h2>
            <p className="mt-1.5 mb-5 text-[13px] leading-relaxed text-white/72">
              Your feedback is really important, and we love hearing what you
              think.
            </p>
            {feedbackMode === 'idle' && (
              <button
                type="button"
                onClick={() => setFeedbackMode('form')}
                className={OUTLINE_BUTTON_CLASS}
              >
                Give feedback
              </button>
            )}
            {feedbackMode === 'form' && (
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  setFeedbackMode('done')
                }}
              >
                <input
                  type="text"
                  required
                  aria-label="Share your feedback"
                  placeholder="Your thoughts..."
                  className="min-w-0 flex-1 rounded-full bg-white/10 border border-white/30 px-3.5 py-2 text-[12.5px] text-white placeholder:text-white/55 focus:outline-none focus:border-white"
                />
                <button
                  type="submit"
                  className="rounded-full border border-white/55 hover:bg-white/10 px-4 py-2 text-[12.5px] font-medium text-white cursor-pointer"
                >
                  Send
                </button>
              </form>
            )}
            {feedbackMode === 'done' && (
              <p role="status" className="text-[12.5px] text-[#E5C68D]">
                Thank you for sharing your feedback.
              </p>
            )}
          </div>

          {/* 4. Connect with us (5 Circular Social Icon Buttons) */}
          <div>
            <h2 className="text-[14px] font-semibold text-white">
              Connect with us
            </h2>
            <p className="mt-1.5 mb-5 text-[13px] leading-relaxed text-white/72">
              Follow us on social media and keep up with the latest news and
              updates.
            </p>
            <ul className="flex flex-wrap items-center gap-2.5">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={link.label}
                    className="h-9 w-9 rounded-full border border-white/55 hover:bg-white/12 text-white flex items-center justify-center transition-colors"
                  >
                    <SocialGlyph id={link.id} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Legal Links & Copyright Bar */}
        <div className="mt-9 border-t border-white/12 pt-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-[12px] text-white/75">
          <ul className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {LEGAL_LINKS.map((item) => (
              <li key={item.label}>
                <HashLink
                  href={item.href}
                  className="hover:text-white transition-colors"
                >
                  {item.label}
                </HashLink>
              </li>
            ))}
          </ul>

          <p className="shrink-0 text-white/75">
            Copyright 2026 Etihad Airways. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
