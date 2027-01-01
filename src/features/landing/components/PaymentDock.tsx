import { useEffect, useRef, useState } from 'react'
import type { PaymentOption } from '@/features/landing/data/paymentOptions'

/** Authentic original payment brand marks sized for glass dock tokens and the options modal. */
export function PaymentBrandLogo({
  id,
  compact = false,
}: {
  id: PaymentOption['id']
  compact?: boolean
}) {
  switch (id) {
    case 'apple-pay':
      return (
        <svg
          viewBox="0 0 54 24"
          className={compact ? 'h-5 w-11' : 'h-6 w-12'}
          aria-hidden="true"
        >
          <path
            d="M15.8 11.4c0-1.8 1.5-2.7 1.6-2.8-.9-1.3-2.2-1.4-2.7-1.5-1.1-.1-2.2.7-2.8.7-.6 0-1.5-.7-2.4-.7-1.2 0-2.4.7-3 1.8-1.3 2.2-.3 5.5.9 7.3.6.9 1.3 1.8 2.3 1.8.9 0 1.3-.6 2.4-.6 1.1 0 1.4.6 2.4.6 1 0 1.6-.9 2.2-1.8.7-1 1-2 1-2-.1 0-1.9-.7-1.9-2.7zM14 5.9c.5-.6.9-1.5.8-2.4-.8 0-1.7.5-2.3 1.2-.5.6-.9 1.4-.8 2.3.9.1 1.8-.4 2.3-1.1z"
            fill="#111215"
          />
          <text
            x="22"
            y="16.4"
            fill="#111215"
            fontSize="12.5"
            fontWeight="600"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="-0.3"
          >
            Pay
          </text>
        </svg>
      )

    case 'visa':
      return (
        <svg
          viewBox="0 0 56 22"
          className={compact ? 'h-4.5 w-11' : 'h-5 w-12'}
          aria-hidden="true"
        >
          <path
            d="M21.4 4.2L17.9 17.8H14.9L18.4 4.2H21.4ZM34.1 12.9L35.7 8.5L36.6 12.9H34.1ZM37.5 17.8H40.3L37.8 4.2H35.3C34.7 4.2 34.2 4.5 34 5.1L29.1 17.8H32.2L32.8 16H36.9L37.5 17.8ZM29.4 13.4C29.4 9.8 24.4 9.6 24.4 8C24.4 7.5 24.9 7 26 6.9C26.5 6.8 28.1 6.8 29.8 7.5L30.5 4.7C29.6 4.4 28.4 4 27 4C24.1 4 22 5.6 22 7.8C22 9.4 23.5 10.3 24.6 10.9C25.8 11.5 26.2 11.8 26.2 12.4C26.2 13.2 25.1 13.7 24.1 13.7C22.4 13.7 21.4 13.2 20.5 12.8L19.8 15.8C20.7 16.2 22.3 16.6 24 16.6C27.3 16.6 29.4 15.1 29.4 13.4ZM17 4.2L12.2 17.8H9L6.4 7C6.2 6.3 6 6.1 5.5 5.8C4.6 5.4 3.2 4.9 2 4.7L2.1 4.2H7.2C7.9 4.2 8.5 4.7 8.7 5.5L9.9 12.1L13.5 4.2H17Z"
            fill="#1A1F71"
          />
        </svg>
      )

    case 'mastercard':
      return (
        <svg
          viewBox="0 0 42 26"
          className={compact ? 'h-5.5 w-9' : 'h-6 w-10'}
          aria-hidden="true"
        >
          <circle cx="15" cy="13" r="9.5" fill="#EB001B" />
          <circle cx="27" cy="13" r="9.5" fill="#F79E1B" />
          <path
            d="M21 5.55A9.5 9.5 0 0 0 21 20.45A9.5 9.5 0 0 0 21 5.55Z"
            fill="#FF5F00"
          />
        </svg>
      )

    case 'paypal':
      return (
        <svg
          viewBox="0 0 56 32"
          className={compact ? 'h-6.5 w-11' : 'h-7 w-12'}
          aria-hidden="true"
        >
          <path
            d="M23.2 3.5h5.2c2.5 0 4 1.2 3.6 3.7-.4 2.7-2.2 4-4.8 4h-1.5l-.8 5.1h-2.8l1.1-12.8z"
            fill="#003087"
          />
          <path
            d="M25.4 6.7h4.5c2 0 3.3 1.1 2.9 3.2-.4 2.3-2 3.5-4.3 3.5h-1.2l-.7 4.6h-2.4l1.2-11.3z"
            fill="#0079C1"
            opacity="0.92"
          />
          <text
            x="28"
            y="27.5"
            textAnchor="middle"
            fontSize="10.2"
            fontWeight="800"
            fontStyle="italic"
            fontFamily="system-ui, -apple-system, sans-serif"
            letterSpacing="-0.3"
          >
            <tspan fill="#003087">Pay</tspan>
            <tspan fill="#0079C1">Pal</tspan>
          </text>
        </svg>
      )

    case 'unionpay':
      return (
        <svg
          viewBox="0 0 50 32"
          className={compact ? 'h-6.5 w-10.5' : 'h-7 w-11.5'}
          aria-hidden="true"
        >
          <rect x="3" y="4" width="44" height="24" rx="4" fill="#FFFFFF" />
          <path d="M7.5 5h12.5l-3.4 22H4.2z" fill="#E21836" />
          <path d="M18.8 5h12.5l-3.4 22H15.4z" fill="#00447C" />
          <path d="M30.1 5h14.5l-3.4 22H26.7z" fill="#007B85" />
          <text
            x="25.8"
            y="15.2"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.2"
            fontWeight="700"
            fontStyle="italic"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            UnionPay
          </text>
          <text
            x="24.5"
            y="24.2"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.2"
            fontWeight="700"
            fontFamily="PingFang SC, Hiragino Sans GB, sans-serif"
          >
            银联
          </text>
        </svg>
      )

    case 'jcb':
      return (
        <svg
          viewBox="0 0 42 30"
          className={compact ? 'h-6 w-9' : 'h-7 w-10'}
          aria-hidden="true"
        >
          <path
            d="M4 7c0-2.5 2-4.5 4.5-4.5H14v21.5c0 2-1.5 3.5-3.5 3.5H4V7z"
            fill="#0E4C96"
          />
          <path
            d="M16 7c0-2.5 2-4.5 4.5-4.5H26v21.5c0 2-1.5 3.5-3.5 3.5H16V7z"
            fill="#C8102E"
          />
          <path
            d="M28 7c0-2.5 2-4.5 4.5-4.5H38v21.5c0 2-1.5 3.5-3.5 3.5H28V7z"
            fill="#007A3D"
          />
          <rect x="4" y="11" width="34" height="8.5" rx="1.5" fill="#FFFFFF" fillOpacity="0.16" />
          <text
            x="9.2"
            y="18.1"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.4"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            J
          </text>
          <text
            x="21.2"
            y="18.1"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.4"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            C
          </text>
          <text
            x="33.2"
            y="18.1"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="8.4"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            B
          </text>
        </svg>
      )

    case 'cb':
      return (
        <svg
          viewBox="0 0 48 30"
          className={compact ? 'h-6 w-10.5' : 'h-7 w-11.5'}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="cb-orig-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#148F64" />
              <stop offset="50%" stopColor="#0E7EB1" />
              <stop offset="100%" stopColor="#164A8D" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="44" height="26" rx="4.5" fill="url(#cb-orig-grad)" />
          {/* Official geometric CB monogram shapes */}
          <path
            d="M23.5 14c0-3.4-2.8-5.8-6.8-5.8-4.5 0-7.7 2.8-7.7 6.8s3.2 6.8 7.7 6.8c4 0 6.8-2.4 6.8-5.8h-5.8v-2h5.8z"
            fill="#FFFFFF"
          />
          <path
            d="M25 8.5h8.2c3 0 5 1.4 5 3.6 0 1.5-.9 2.5-2.3 2.9 1.6.4 2.7 1.5 2.7 3.2 0 2.4-2.1 3.8-5.4 3.8H25V8.5zm6.5 5.4c1.3 0 2-.5 2-1.3s-.7-1.3-2-1.3H28v2.6h3.5zm.3 5.2c1.4 0 2.2-.5 2.2-1.4s-.8-1.4-2.2-1.4H28v2.8h3.8z"
            fill="#FFFFFF"
          />
        </svg>
      )

    case 'ideal':
      return (
        <svg
          viewBox="0 0 46 32"
          className={compact ? 'h-6.5 w-10' : 'h-7 w-11'}
          aria-hidden="true"
        >
          <path
            d="M5 4h15.5c9.2 0 16.5 5.2 16.5 12s-7.3 12-16.5 12H5V4z"
            fill="#FFFFFF"
            stroke="#111215"
            strokeWidth="2.2"
          />
          <circle cx="11.2" cy="10.2" r="2.1" fill="#111215" />
          <rect x="9.3" y="14" width="3.8" height="9.2" rx="0.8" fill="#111215" />
          <path
            d="M16.5 7.2h4c6.8 0 12.2 3.8 12.2 8.8s-5.4 8.8-12.2 8.8h-4V7.2z"
            fill="#CC0066"
          />
          <text
            x="24.2"
            y="18.2"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="6.8"
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
            letterSpacing="0.2"
          >
            DEAL
          </text>
        </svg>
      )
  }
}

interface PaymentDockProps {
  options: PaymentOption[]
  activePayment: PaymentOption
  cardHovered: boolean
  mobileRevealed: boolean
  onRevealMobile: () => void
  onSelectPayment: (opt: PaymentOption) => void
}

const SPRING_STIFFNESS = 340
const SPRING_DAMPING = 24
const MAGNET_RADIUS = 132

export function PaymentDock({
  options,
  activePayment,
  cardHovered,
  mobileRevealed,
  onRevealMobile,
  onSelectPayment,
}: PaymentDockProps) {
  const dockRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const [focusedIdx, setFocusedIdx] = useState<number | null>(null)
  const [focusWithin, setFocusWithin] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)

  // Spring physics states outside React render loop for 60fps magnetic magnification
  const pointerXRef = useRef<number | null>(null)
  const scalesRef = useRef<number[]>(options.map(() => 1))
  const scaleVelsRef = useRef<number[]>(options.map(() => 0))
  const liftsRef = useRef<number[]>(options.map(() => 0))
  const liftVelsRef = useRef<number[]>(options.map(() => 0))
  const rafRef = useRef<number | null>(null)
  const lastTimeRef = useRef<number>(0)

  const isRevealed = cardHovered || mobileRevealed || focusWithin
  const highlightedIdx = hoveredIdx ?? focusedIdx

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReducedMotion(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  const applyTargetsAndStep = () => {
    const startLoop = (now: number) => {
      const dt = lastTimeRef.current
        ? Math.min(0.032, (now - lastTimeRef.current) / 1000)
        : 0.016
      lastTimeRef.current = now

      let stillMoving = false
      const pointerX = pointerXRef.current

      options.forEach((_, idx) => {
        const btn = itemRefs.current[idx]
        if (!btn) return

        let targetScale = 1
        let targetLift = 0

        if (!reducedMotion && isRevealed && pointerX !== null) {
          const rect = btn.getBoundingClientRect()
          const centerX = rect.left + rect.width * 0.5
          const dist = Math.abs(pointerX - centerX)
          if (dist < MAGNET_RADIUS) {
            const influence = Math.cos((dist / MAGNET_RADIUS) * (Math.PI * 0.5))
            const smooth = influence * influence
            targetScale = 1 + 0.5 * smooth
            targetLift = -11 * smooth
          }
        } else if (!reducedMotion && isRevealed && focusedIdx === idx) {
          targetScale = 1.24
          targetLift = -6
        }

        const scaleForce = (targetScale - scalesRef.current[idx]) * SPRING_STIFFNESS
        scaleVelsRef.current[idx] =
          (scaleVelsRef.current[idx] + scaleForce * dt) *
          Math.exp(-SPRING_DAMPING * dt)
        scalesRef.current[idx] += scaleVelsRef.current[idx] * dt

        const liftForce = (targetLift - liftsRef.current[idx]) * SPRING_STIFFNESS
        liftVelsRef.current[idx] =
          (liftVelsRef.current[idx] + liftForce * dt) *
          Math.exp(-SPRING_DAMPING * dt)
        liftsRef.current[idx] += liftVelsRef.current[idx] * dt

        if (
          Math.abs(targetScale - scalesRef.current[idx]) > 0.002 ||
          Math.abs(scaleVelsRef.current[idx]) > 0.004 ||
          Math.abs(targetLift - liftsRef.current[idx]) > 0.04 ||
          Math.abs(liftVelsRef.current[idx]) > 0.04
        ) {
          stillMoving = true
        } else {
          scalesRef.current[idx] = targetScale
          liftsRef.current[idx] = targetLift
          scaleVelsRef.current[idx] = 0
          liftVelsRef.current[idx] = 0
        }

        btn.style.transform = `translate3d(0, ${liftsRef.current[idx].toFixed(2)}px, 0) scale(${scalesRef.current[idx].toFixed(4)})`
      })

      if (stillMoving) {
        rafRef.current = requestAnimationFrame(startLoop)
      } else {
        rafRef.current = null
        lastTimeRef.current = 0
      }
    }

    if (rafRef.current === null) {
      lastTimeRef.current = 0
      rafRef.current = requestAnimationFrame(startLoop)
    }
  }

  useEffect(() => {
    applyTargetsAndStep()
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRevealed, focusedIdx, reducedMotion])

  return (
    <div
      className="relative flex flex-col items-center lg:items-end justify-center min-h-[120px] w-full"
      onFocusCapture={() => setFocusWithin(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocusWithin(false)
          setFocusedIdx(null)
        }
      }}
    >
      {/* Fixed-height slot prevents any layout shift between compact resting & revealed dock */}
      <div className="relative flex flex-col items-center lg:items-end justify-center w-full">
        {/* Subtle mobile-only tap cue (zero pill border/background, completely hidden on desktop) */}
        {!isRevealed && (
          <button
            type="button"
            onClick={onRevealMobile}
            className="lg:hidden mb-2 text-[11px] font-medium text-[#2A3945]/80 cursor-pointer"
          >
            Tap to explore payment options
          </button>
        )}

        {/* Floating Frosted Glass Dock Rail (single row on desktop, tidy 4x2 grid on narrow phones) */}
        <div
          ref={dockRef}
          role="listbox"
          aria-label="Magnetic payment methods dock"
          onMouseMove={(e) => {
            pointerXRef.current = e.clientX
            applyTargetsAndStep()
          }}
          onMouseLeave={() => {
            pointerXRef.current = null
            setHoveredIdx(null)
            applyTargetsAndStep()
          }}
          className={`relative rounded-[26px] border px-3 py-2.5 backdrop-blur-[28px] transition-all duration-500 ${
            isRevealed
              ? 'bg-white/76 border-white/95 shadow-[0_22px_50px_-16px_rgba(15,23,42,0.22),inset_0_1px_0_rgba(255,255,255,0.95)] scale-100'
              : 'bg-white/44 border-white/70 shadow-[0_10px_28px_-14px_rgba(15,23,42,0.12)] scale-[0.94] opacity-75'
          }`}
        >
          <div className="grid grid-cols-4 sm:flex sm:flex-nowrap items-center gap-2">
            {options.map((opt, idx) => {
              const isSelected = activePayment.id === opt.id
              const isHoveredOrFocused = highlightedIdx === idx
              const showTooltip =
                isRevealed &&
                (isHoveredOrFocused ||
                  (mobileRevealed && isSelected && hoveredIdx === null))

              return (
                <div
                  key={opt.id}
                  style={{
                    transitionDelay:
                      reducedMotion || !isRevealed ? '0ms' : `${idx * 34}ms`,
                  }}
                  className={`relative flex flex-col items-center transition-[opacity,transform] duration-300 ease-out ${
                    isRevealed
                      ? 'opacity-100 translate-y-0 scale-100'
                      : 'opacity-45 translate-y-1.5 scale-[0.84]'
                  }`}
                >
                  {/* Clean borderless text label with clear ~9px gap above max 1.5x zoomed card */}
                  <div
                    role="tooltip"
                    className={`pointer-events-none absolute -top-[58px] left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-medium tracking-[0.01em] text-[#2A3945]/90 transition-all duration-200 z-30 ${
                      showTooltip
                        ? 'opacity-100 translate-y-0 scale-100'
                        : 'opacity-0 translate-y-1.5 scale-95'
                    }`}
                  >
                    {opt.name}
                  </div>

                  {/* Magnetic Floating Glass Card Token */}
                  <button
                    ref={(el) => {
                      itemRefs.current[idx] = el
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    aria-label={opt.name}
                    onMouseEnter={() => {
                      setHoveredIdx(idx)
                      onSelectPayment(opt)
                    }}
                    onFocus={() => setFocusedIdx(idx)}
                    onClick={() => {
                      onRevealMobile()
                      onSelectPayment(opt)
                    }}
                    className={`relative h-10 w-[52px] sm:h-[42px] sm:w-[56px] rounded-[12px] flex items-center justify-center origin-bottom transition-[opacity,background-color,box-shadow,filter] duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2A3945]/40 ${
                      isRevealed
                        ? 'opacity-100 saturate-100'
                        : 'opacity-65 saturate-50'
                    } ${
                      isSelected
                        ? 'bg-white shadow-[0_14px_28px_-8px_rgba(15,23,42,0.26)] z-20'
                        : 'bg-white/92 hover:bg-white shadow-[0_6px_16px_-8px_rgba(15,23,42,0.16)] z-10'
                    }`}
                  >
                    <PaymentBrandLogo id={opt.id} compact />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
