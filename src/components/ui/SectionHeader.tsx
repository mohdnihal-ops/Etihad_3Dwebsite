interface SectionHeaderProps {
  eyebrow: string
  title: string
  description?: string
  align?: 'left' | 'center'
  className?: string
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}: SectionHeaderProps) {
  const alignment =
    align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start'

  return (
    <div className={`flex flex-col max-w-2xl ${alignment} ${className}`.trim()}>
      <span className="inline-flex items-center gap-2 rounded-full bg-white/75 backdrop-blur-md border border-white/80 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0071e3] shadow-[0_2px_10px_-2px_rgba(15,23,42,0.06)]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#0071e3]" />
        {eyebrow}
      </span>
      <h2 className="mt-4 text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-[-0.03em] leading-[1.08] text-slate-900 text-balance">
        {title}
      </h2>
      {description ? (
        <p className="mt-4 text-[16px] sm:text-[17px] leading-[1.55] text-slate-600 text-balance">
          {description}
        </p>
      ) : null}
    </div>
  )
}
