import type { HTMLAttributes, ReactNode } from 'react'

type GlassVariant = 'subtle' | 'medium' | 'strong'

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  variant?: GlassVariant
  interactive?: boolean
}

const VARIANT_CLASSES: Record<GlassVariant, string> = {
  subtle: 'glass-surface-subtle',
  medium: 'glass-surface',
  strong: 'glass-surface-strong',
}

export function GlassCard({
  children,
  variant = 'medium',
  interactive = false,
  className = '',
  ...props
}: GlassCardProps) {
  const interactiveClasses = interactive
    ? 'transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_24px_60px_-14px_rgba(15,23,42,0.14)] hover:border-white/95'
    : ''

  return (
    <div
      className={`rounded-[24px] ${VARIANT_CLASSES[variant]} ${interactiveClasses} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  )
}
