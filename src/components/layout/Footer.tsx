import { Globe } from 'lucide-react'

const CURRENT_YEAR = new Date().getFullYear()

const FOOTER_COLUMNS = [
  {
    heading: 'Book & Manage',
    links: [
      'Search Flights',
      'Flexible Fares',
      'Flight Status',
      'Online Check-In',
      'Upgrade Cabin',
    ],
  },
  {
    heading: 'Onboard Experience',
    links: [
      'First Suites',
      'Business Studio',
      'Premium Economy',
      'Inflight Dining',
      'Connectivity',
    ],
  },
  {
    heading: 'Airports & Lounges',
    links: [
      'Global Terminal Map',
      'Meridian Flagship Lounges',
      'Biometric Express',
      'Chauffeur Transfers',
    ],
  },
  {
    heading: 'Corporation',
    links: [
      'Next-Gen Fleet',
      'Sustainable Aviation Fuel',
      'Safety Standards',
      'Press & Media',
    ],
  },
] as const

export function Footer() {
  return (
    <footer className="relative border-t border-slate-200/80 bg-[#eef3f9]/85 backdrop-blur-xl">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0071e3] text-white">
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 16.5L21 7.5L13.5 19.5L11.2 13.8L3 16.5Z"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span className="text-[14px] font-semibold tracking-[0.14em] uppercase text-slate-900">
                Meridian
              </span>
            </div>
            <p className="mt-4 text-[13px] leading-relaxed text-slate-500 max-w-xs">
              Precision commercial aviation across 48 international hubs.
              Designed for calm, uninterrupted long-haul travel.
            </p>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading}>
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.1em] text-slate-900">
                {col.heading}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((label) => (
                  <li key={label}>
                    <a
                      href="#top"
                      className="text-[13.5px] text-slate-600 hover:text-[#0071e3] transition-colors"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[12.5px] text-slate-500">
          <p>
            Copyright © {CURRENT_YEAR} Meridian Air Holdings Inc.
            All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <a href="#top" className="hover:text-slate-900 transition-colors">
              Privacy
            </a>
            <a href="#top" className="hover:text-slate-900 transition-colors">
              Conditions of Carriage
            </a>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-slate-200/80 px-3 py-1 text-slate-700 font-medium">
              <Globe className="h-3.5 w-3.5 text-[#0071e3]" />
              Global · USD
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
