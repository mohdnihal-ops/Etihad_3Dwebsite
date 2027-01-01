interface SectionSelectorBarProps {
  activeSection: 1 | 2 | 3
  onSelectSection: (section: 1 | 2 | 3) => void
  /** Shows only the active section */
  locked: boolean
  routeLabel: string
}

export function SectionSelectorBar({
  activeSection,
  onSelectSection,
  locked,
  routeLabel,
}: SectionSelectorBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <span className="text-[13px] font-medium tracking-[-0.01em] text-[#4A505C]">
          {locked ? 'Your section' : 'Sections'}
        </span>

        {/* Architectural Fuselage Capsule Frame */}
        <div
          role="tablist"
          aria-label="Aircraft cabin sections"
          className="relative inline-flex items-center gap-2 rounded-full studio-glass-panel px-4 py-1.5"
        >
          {/* Subtle Nose-Cone & Aft Arc Accents */}
          <span
            aria-hidden="true"
            className="hidden sm:block h-5 w-2.5 rounded-l-full border-l border-y border-slate-400/40 mr-0.5"
          />

          {(locked ? [activeSection] : ([1, 2, 3] as const)).map((num) => {
            const isActive = activeSection === num
            return (
              <button
                key={num}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectSection(num)}
                className={`h-8 min-w-[48px] px-4 rounded-full text-[13px] font-semibold tabular-nums transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                  isActive
                    ? 'bg-[#2A3945] text-white shadow-[0_6px_16px_-4px_rgba(42,57,69,0.42)]'
                    : 'bg-white/75 text-[#4A505C] hover:bg-white hover:text-[#181A1F] border border-white/80'
                }`}
              >
                {num}
              </button>
            )
          })}

          <span
            aria-hidden="true"
            className="hidden sm:block h-5 w-2.5 rounded-r-full border-r border-y border-slate-400/40 ml-0.5"
          />
        </div>
      </div>

      {/* Restrained Aircraft Spec Pill */}
      <div className="hidden sm:inline-flex items-center gap-2.5 rounded-full studio-glass-pill px-3.5 py-1.5 text-[12px] font-medium text-[#4A505C]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#2A3945]" />
        <span>{routeLabel}</span>
      </div>
    </div>
  )
}
