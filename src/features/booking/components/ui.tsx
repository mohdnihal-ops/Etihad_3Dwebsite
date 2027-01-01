import type { ReactNode } from 'react'

export const PRIMARY_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-full bg-[#181A1F] hover:bg-[#2A3945] px-6 py-3 text-[13.5px] font-medium text-white transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default'
export const SECONDARY_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-full border border-slate-500/40 bg-white/55 hover:bg-white px-5 py-3 text-[13.5px] font-medium text-[#181A1F] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-default'
export const LINK_CLASS =
  'text-[13px] font-semibold text-[#181A1F] border-b border-[#B68B4E]/80 hover:border-[#181A1F] pb-0.5 transition-colors cursor-pointer'

export function StepTitle({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children?: ReactNode
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[28px] sm:text-[34px] font-medium tracking-[-0.03em] leading-[1.12] text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 max-w-[62ch] text-[13.5px] leading-relaxed text-slate-600">
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </div>
  )
}
