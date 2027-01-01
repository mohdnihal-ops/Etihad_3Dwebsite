import { EtihadCrestColorIcon } from '@/features/landing/components/EtihadBrandIcons'

interface EtihadStepLoaderProps {
  visible: boolean
  label?: string
}

/**
 * Centered Etihad geometric crest spinner displayed briefly when transitioning
 * between booking steps or opening the 3D cabin experience.
 */
export function EtihadStepLoader({
  visible,
  label = 'Loading next booking step',
}: EtihadStepLoaderProps) {
  if (!visible) return null

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-white/52 backdrop-blur-[4px] transition-opacity duration-200"
    >
      <div className="relative flex h-[78px] w-[78px] items-center justify-center rounded-full bg-white/95 shadow-[0_20px_50px_-14px_rgba(15,23,42,0.32),0_0_0_1px_rgba(255,255,255,0.9)]">
        {/* Rotating champagne-gold circular progress arc around the crest */}
        <svg
          viewBox="0 0 78 78"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full motion-safe:animate-[spin_0.95s_cubic-bezier(0.55,0.2,0.35,0.9)_infinite]"
        >
          <circle
            cx="39"
            cy="39"
            r="34"
            fill="none"
            stroke="rgba(182, 139, 78, 0.2)"
            strokeWidth="3.2"
          />
          <circle
            cx="39"
            cy="39"
            r="34"
            fill="none"
            stroke="#9D763D"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="62 152"
          />
        </svg>

        {/* Dark slate-navy core circle framing the faceted geometric Etihad tailfin */}
        <div className="relative flex h-[60px] w-[60px] items-center justify-center rounded-full bg-[#1E2B37] shadow-inner">
          <EtihadCrestColorIcon className="h-[46px] w-[46px]" showOuterRing={false} />
        </div>
      </div>
    </div>
  )
}
