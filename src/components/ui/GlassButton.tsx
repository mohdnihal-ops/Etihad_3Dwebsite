import type { ButtonHTMLAttributes, ReactNode } from 'react'

type ButtonVariant = 'primary' | 'glass' | 'dark' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: ButtonVariant
  size?: ButtonSize
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#0071e3] text-white shadow-[0_10px_24px_-6px_rgba(0,113,227,0.45),inset_0_1px_0_rgba(255,255,255,0.28)] hover:bg-[#0062c4] hover:shadow-[0_14px_30px_-6px_rgba(0,113,227,0.52)] active:scale-[0.985]',
  glass:
    'glass-surface-strong text-slate-900 hover:bg-white/95 hover:border-white active:scale-[0.985]',
  dark:
    'bg-slate-900 text-white shadow-[0_10px_24px_-6px_rgba(15,23,42,0.35)] hover:bg-slate-800 active:scale-[0.985]',
  ghost:
    'bg-transparent text-slate-700 hover:bg-white/60 hover:text-slate-950 active:scale-[0.985]',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[13px] font-medium gap-1.5',
  md: 'h-11 px-5 text-[14px] font-medium gap-2',
  lg: 'h-[52px] px-7 text-[15px] font-medium gap-2.5',
}

export function GlassButton({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: GlassButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center rounded-full tracking-[-0.01em] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  )
}
