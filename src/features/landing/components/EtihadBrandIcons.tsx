import { useId, type SVGProps } from 'react'

export interface BrandIconProps extends SVGProps<SVGSVGElement> {
  strokeWidth?: number | string
}

/** Crisp geometric wireframe tailfin matching the Etihad "Our brand" emblem. */
export function EtihadTailfinWireframeIcon({
  className = 'h-[17px] w-[17px]',
  strokeWidth = 1.6,
  ...props
}: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Tailfin outer silhouette */}
      <path d="M5 3.5 L9.2 3.5 L19.5 20.5 L8.4 20.5 Z" />
      {/* Internal geometric Facets of Abu Dhabi lines */}
      <path d="M6.1 9.2 L12.6 8.9" />
      <path d="M6.1 9.2 L15.2 20.5" />
      <path d="M9.2 3.5 L10.7 14.3 L15.7 14.2" />
      <path d="M7.2 14.7 L10.7 14.3 L11.5 20.5" />
      <path d="M14.7 12.6 L15.4 20.5" />
    </svg>
  )
}

/** Circular faceted gold/amber/ivory tailfin crest for the minimized sidebar and loading ring. */
export function EtihadCrestColorIcon({
  className = 'h-9 w-9',
  showOuterRing = true,
}: {
  className?: string
  showOuterRing?: boolean
}) {
  const clipId = useId()

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {showOuterRing && (
        <circle
          cx="20"
          cy="20"
          r="19"
          fill="rgba(255, 255, 255, 0.06)"
          stroke="rgba(255, 255, 255, 0.16)"
          strokeWidth="1"
        />
      )}
      {/* Faceted tailfin emblem silhouette tilted cleanly inside the circle */}
      <g clipPath={`url(#${clipId})`}>
        {/* Upper gold tip */}
        <polygon points="10,7 16,8 17,15 11.5,14" fill="#C99634" />
        {/* Warm bronze facet */}
        <polygon points="16,8 21.5,13.5 17,15" fill="#A56B22" />
        {/* Rich amber & sienna mid facets */}
        <polygon points="11.5,14 17,15 19,22 13,20" fill="#B57A28" />
        <polygon points="17,15 21.5,13.5 25.5,19 19,22" fill="#7D411D" />
        {/* Cream / sand highlights */}
        <polygon points="13,20 19,22 16.5,29 14.5,26.5" fill="#F2E8D5" />
        <polygon points="19,22 25.5,19 29,24.5 22.5,27" fill="#D5B483" />
        {/* Base copper & ivory bottom facets */}
        <polygon points="16.5,29 19,22 22.5,27 20,32.5 16.8,31.8" fill="#FAF6EE" />
        <polygon points="22.5,27 29,24.5 30.8,28.5 25,31.5" fill="#68371A" />
        <polygon points="20,32.5 22.5,27 25,31.5" fill="#C8A26C" />
      </g>
      <defs>
        <clipPath id={clipId}>
          <path d="M10.2 7.2 Q13.5 6.8 16.4 8.2 L30.6 26.8 Q31.2 28.4 29.2 29.6 L21.4 32.6 Q17.6 33.4 16.2 30.2 L10.2 9.4 Q9.8 7.6 10.2 7.2 Z" />
        </clipPath>
      </defs>
    </svg>
  )
}
