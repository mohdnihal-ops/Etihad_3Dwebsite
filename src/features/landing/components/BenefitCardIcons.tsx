interface IconProps {
  className?: string
}

/**
 * Tilted wireframe discount tag icon with a warm Etihad gold eyelet accent,
 * inspired by Etihad's direct booking benefits iconography.
 */
export function DirectFareTagIcon({ className = 'h-8 w-8' }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Tilted chamfered price tag wireframe */}
      <path
        d="M15.8 5.2H7.6C6.27452 5.2 5.2 6.27452 5.2 7.6V15.8C5.2 16.5956 5.51607 17.3587 6.07868 17.9213L18.5787 30.4213C19.7503 31.5929 21.6497 31.5929 22.8213 30.4213L30.4213 22.8213C31.5929 21.6497 31.5929 19.7503 30.4213 18.5787L17.9213 6.07868C17.3587 5.51607 16.5956 5.2 15.8 5.2Z"
        stroke="#2A3945"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Warm Etihad gold punched eyelet ring */}
      <circle
        cx="11"
        cy="11"
        r="2.1"
        stroke="#B68B4E"
        strokeWidth="1.4"
      />
      {/* Angled percentage sign inside the tag */}
      <path
        d="M16.2 21.2L22.6 14.8"
        stroke="#2A3945"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <circle
        cx="16.6"
        cy="15.8"
        r="1.35"
        stroke="#2A3945"
        strokeWidth="1.3"
      />
      <circle
        cx="22.1"
        cy="20.6"
        r="1.35"
        stroke="#B68B4E"
        strokeWidth="1.3"
      />
    </svg>
  )
}

/**
 * Etihad Guest rewards card wireframe with dual 4-point sparkles above,
 * accented in warm Etihad champagne gold.
 */
export function GuestMilesCardIcon({ className = 'h-8 w-8' }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Large top-left 4-point sparkle */}
      <path
        d="M13 4.2L14.2 8.2L18.2 9.4L14.2 10.6L13 14.6L11.8 10.6L7.8 9.4L11.8 8.2L13 4.2Z"
        stroke="#B68B4E"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      {/* Smaller upper-right sparkle */}
      <path
        d="M21.8 5.2L22.4 7L24.2 7.6L22.4 8.2L21.8 10L21.2 8.2L19.4 7.6L21.2 7L21.8 5.2Z"
        stroke="#2A3945"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Rounded rewards card */}
      <rect
        x="6.5"
        y="15.5"
        width="23"
        height="15"
        rx="2.6"
        stroke="#2A3945"
        strokeWidth="1.4"
      />
      {/* Card magnetic stripe / inner line */}
      <path
        d="M6.8 20.5H29.2"
        stroke="#2A3945"
        strokeWidth="1.3"
      />
      {/* Gold card tier corner accent */}
      <path
        d="M21.5 26H25.5"
        stroke="#B68B4E"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <circle cx="11.2" cy="25.8" r="1.1" fill="#B68B4E" />
    </svg>
  )
}

/**
 * Minimalist wireframe payment card icon with champagne gold chip & corner accent.
 */
export function FlexiblePayCardIcon({ className = 'h-8 w-8' }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Main rounded payment card wireframe */}
      <rect
        x="4.5"
        y="9"
        width="27"
        height="18"
        rx="2.8"
        stroke="#2A3945"
        strokeWidth="1.4"
      />
      {/* Top magnetic stripe bar */}
      <path
        d="M4.8 14.5H31.2"
        stroke="#2A3945"
        strokeWidth="1.35"
      />
      {/* Warm gold EMV chip detail */}
      <rect
        x="8.2"
        y="18.2"
        width="4.4"
        height="3.4"
        rx="0.8"
        stroke="#B68B4E"
        strokeWidth="1.3"
      />
      {/* Subtle card number strokes */}
      <path
        d="M19.5 21.6H27.2"
        stroke="#2A3945"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  )
}
