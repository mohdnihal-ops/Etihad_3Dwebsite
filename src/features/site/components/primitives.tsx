import { ChevronDown, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { navigate } from '@/lib/hashRoute'
import type { ImageTile, Question, Tile } from '@/features/site/data/content'

export const FIELD_CLASS =
  'mt-1 w-full bg-transparent text-[14px] font-medium text-[#181A1F] placeholder:text-slate-500 placeholder:font-normal focus:outline-none'
export const FIELD_BOX_CLASS =
  'block rounded-[16px] bg-white/75 border border-white px-4 py-3 transition-shadow focus-within:shadow-[0_0_0_2px_#2A3945]'
export const DARK_BUTTON_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-[16px] bg-[#181A1F] hover:bg-[#2A3945] px-6 py-3 text-[13.5px] font-medium text-white transition-colors cursor-pointer'

/** In-site link that also works when its page is already open. */
export function HashLink({
  href,
  className,
  children,
  onNavigate,
}: {
  href: string
  className?: string
  children: ReactNode
  onNavigate?: () => void
}) {
  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return
        event.preventDefault()
        onNavigate?.()
        navigate(href)
      }}
    >
      {children}
    </a>
  )
}

export function GoldLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <HashLink
      href={href}
      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#181A1F] border-b border-[#B68B4E]/80 pb-0.5 hover:border-[#181A1F] transition-colors"
    >
      {children}
      <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
    </HashLink>
  )
}

/** Section title in the site's style: ink text with one gold, underlined word. */
export function SectionTitle({
  lead,
  gold,
  subtitle,
}: {
  lead: string
  gold: string
  subtitle?: string
}) {
  return (
    <div>
      <h2 className="text-[26px] sm:text-[32px] font-medium tracking-[-0.025em] leading-[1.15] text-[#181A1F] text-balance">
        {lead}{' '}
        <span className="text-[#8E6936] border-b-[1.5px] border-[#B68B4E]/80 pb-0.5">{gold}</span>
      </h2>
      {subtitle && (
        <p className="mt-2 max-w-[60ch] text-[13.5px] leading-relaxed text-slate-600">{subtitle}</p>
      )}
    </div>
  )
}

export function GlassTile({ tile }: { tile: Tile }) {
  const Icon = tile.icon
  return (
    <div className="studio-glass-panel rounded-[22px] p-5 flex flex-col items-start">
      <span className="h-10 w-10 rounded-full bg-white/80 border border-white flex items-center justify-center text-[#2A3945]">
        <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
      </span>
      <h3 className="mt-4 text-[16px] font-medium tracking-[-0.01em] text-[#181A1F]">
        {tile.title}
      </h3>
      <p className="mt-1.5 mb-4 text-[13px] leading-relaxed text-slate-600">{tile.body}</p>
      {tile.cta && (
        <div className="mt-auto">
          <GoldLink href={tile.cta.href}>{tile.cta.label}</GoldLink>
        </div>
      )}
    </div>
  )
}

export function TileGrid({ tiles }: { tiles: Tile[] }) {
  const columns = tiles.length === 4 ? 'xl:grid-cols-4' : 'xl:grid-cols-3'
  return (
    <div className={`mt-6 grid grid-cols-1 sm:grid-cols-2 ${columns} gap-4`}>
      {tiles.map((tile) => (
        <GlassTile key={tile.title} tile={tile} />
      ))}
    </div>
  )
}

export function ImageCard({ card }: { card: ImageTile }) {
  return (
    <HashLink
      href={card.href}
      className="group relative block aspect-[4/4.4] w-[240px] sm:w-[270px] shrink-0 snap-start overflow-hidden rounded-[22px] border border-white/60 shadow-[0_8px_18px_-10px_rgba(15,23,42,0.4)]"
    >
      <img
        src={card.imageUrl}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />
      <span className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0C1118]/10 to-[#0C1118]/80" />
      <span className="absolute inset-x-5 bottom-5 text-white">
        <span className="block text-[18px] font-medium tracking-[-0.015em] leading-tight">
          {card.title}
        </span>
        <span className="mt-1.5 inline-block text-[13px] font-medium border-b border-[#D8B986]/90 pb-0.5">
          {card.cta}
        </span>
      </span>
    </HashLink>
  )
}

export function QuestionList({ questions }: { questions: Question[] }) {
  return (
    <div className="studio-glass-panel rounded-[22px] divide-y divide-white/70 overflow-hidden">
      {questions.map(({ q, a }) => (
        <details key={q} className="group px-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[14px] font-medium text-[#181A1F] [&::-webkit-details-marker]:hidden">
            {q}
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-600 transition-transform group-open:rotate-180" />
          </summary>
          <p className="max-w-[68ch] pb-5 text-[13.5px] leading-relaxed text-slate-600">{a}</p>
        </details>
      ))}
    </div>
  )
}

export function PillTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="studio-glass-pill no-scrollbar inline-flex max-w-full overflow-x-auto rounded-full p-1"
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id)}
          className={`whitespace-nowrap rounded-full px-4 py-2 text-[12.5px] font-medium transition-colors cursor-pointer ${
            option.id === value
              ? 'bg-[#181A1F] text-white'
              : 'text-slate-700 hover:text-[#181A1F] hover:bg-white/50'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
