import { Check, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  DirectFareTagIcon,
  FlexiblePayCardIcon,
  GuestMilesCardIcon,
} from '@/features/landing/components/BenefitCardIcons'
import {
  PaymentBrandLogo,
  PaymentDock,
} from '@/features/landing/components/PaymentDock'
import {
  PAYMENT_OPTIONS,
  type PaymentOption,
} from '@/features/landing/data/paymentOptions'
import {
  GoldLink,
  SectionTitle,
} from '@/features/site/components/primitives'
import { gsap } from '@/lib/gsap'

const FLEX_PILLS = [
  { id: 'miles-cash', label: 'Miles + Cash', paymentId: 'visa' },
  { id: 'emi', label: '0% Installments', paymentId: 'mastercard' },
  { id: 'hold', label: '48h Fare Hold', paymentId: 'apple-pay' },
] as const

export function BookWithUsSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const [activePayment, setActivePayment] = useState<PaymentOption>(
    PAYMENT_OPTIONS[0],
  )
  const [optionsModalOpen, setOptionsModalOpen] = useState(false)
  const [activeFlexId, setActiveFlexId] = useState<string>('miles-cash')
  const [cardHovered, setCardHovered] = useState(false)
  const [mobileRevealed, setMobileRevealed] = useState(false)

  useEffect(() => {
    if (!sectionRef.current) return

    const ctx = gsap.context(() => {
      gsap.from('[data-book-reveal]', {
        y: 24,
        opacity: 0,
        duration: 0.72,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 92%',
          once: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="book-with-us"
      aria-labelledby="book-with-us-heading"
      className="mt-14 sm:mt-16 px-2 sm:px-6 lg:px-8 pb-8"
    >
      {/* Editorial Section Header matching Website Typography */}
      <div data-book-reveal id="book-with-us-heading">
        <SectionTitle
          lead="Book with us for"
          gold="exclusive benefits"
          subtitle="Enjoy more freedom and flexibility when you book directly with Etihad. Easily manage your booking online or speak to us 24/7. We're with you, every step of the way."
        />
      </div>

      {/* 6-Tile Apple Frosted-Glass Texture Bento Grid */}
      <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {/* 1. Best-value fares and discounts (Smoked Frosted Glass Tile) */}
        <article
          data-book-reveal
          className="group relative overflow-hidden rounded-[22px] p-5 md:h-[208px] flex flex-col justify-between bg-white/54 hover:bg-white/70 backdrop-blur-[28px] border border-white/85 shadow-[0_20px_48px_-18px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.92)] transition-all duration-300"
        >
          <div>
            <div className="flex items-center">
              <DirectFareTagIcon className="h-8 w-8" />
            </div>

            <h3 className="mt-3.5 text-[17px] font-medium tracking-[-0.015em] text-[#181A1F]">
              Best-value fares and discounts
            </h3>
            <p className="mt-1 text-[12.5px] leading-snug text-slate-600">
              Enjoy exclusive discounts you won&apos;t find anywhere else.
            </p>
          </div>

          <div className="pt-2.5 border-t border-slate-300/40 flex items-center justify-between">
            <GoldLink href="#/offers/deals">Explore deals</GoldLink>
            <span className="text-[11px] font-medium text-slate-500">
              Zero booking fee
            </span>
          </div>
        </article>

        {/* 2. Pure Clean Lifestyle Photo (Online Management & Planning) */}
        <article
          data-book-reveal
          className="group relative overflow-hidden rounded-[22px] h-[200px] md:h-[208px] border border-white/80 shadow-[0_20px_48px_-18px_rgba(15,23,42,0.2)]"
        >
          <img
            src="/images/benefit-booking-couple.jpg"
            alt="Travelers booking flights online together at home"
            className="h-full w-full object-cover object-[center_20%] transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          />
        </article>

        {/* 3. Earn & Spend Etihad Guest Miles */}
        <article
          data-book-reveal
          className="group relative overflow-hidden rounded-[22px] p-5 md:h-[208px] flex flex-col justify-between bg-white/54 hover:bg-white/70 backdrop-blur-[28px] border border-white/85 shadow-[0_20px_48px_-18px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.92)] transition-all duration-300"
        >
          <div>
            <div className="flex items-center">
              <GuestMilesCardIcon className="h-8 w-8" />
            </div>

            <h3 className="mt-3.5 text-[17px] font-medium tracking-[-0.015em] text-[#181A1F]">
              Earn &amp; Spend Etihad Guest Miles
            </h3>
            <p className="mt-1 text-[12.5px] leading-snug text-slate-600">
              Turn your journey into even more rewards.
            </p>
          </div>

          <div className="pt-2.5 border-t border-slate-300/40 flex items-center justify-between">
            <GoldLink href="#/loyalty/miles">Spend &amp; earn</GoldLink>
            <span className="text-[11px] font-medium text-slate-500">
              Instant tier credit
            </span>
          </div>
        </article>

        {/* 4. Pure Clean Lifestyle Photo (Global Group Travel) */}
        <article
          data-book-reveal
          className="group relative overflow-hidden rounded-[22px] h-[200px] md:h-[208px] border border-white/80 shadow-[0_20px_48px_-18px_rgba(15,23,42,0.2)]"
        >
          <img
            src="/images/benefit-travel-friends.jpg"
            alt="Friends checking trip details together in front of landmark arches"
            className="h-full w-full object-cover object-[center_20%] transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          />
        </article>

        {/* 5. Flexible Payment Options (Interactive Pills synced with Pay your way) */}
        <article
          data-book-reveal
          className="group relative overflow-hidden rounded-[22px] p-5 md:h-[208px] flex flex-col justify-between bg-white/54 hover:bg-white/70 backdrop-blur-[28px] border border-white/85 shadow-[0_20px_48px_-18px_rgba(15,23,42,0.14),inset_0_1px_0_rgba(255,255,255,0.92)] transition-all duration-300"
        >
          <div>
            <div className="flex items-center">
              <FlexiblePayCardIcon className="h-8 w-8" />
            </div>

            <h3 className="mt-3.5 text-[17px] font-medium tracking-[-0.015em] text-[#181A1F]">
              Flexible payment options
            </h3>
            <p className="mt-1 text-[12.5px] leading-snug text-slate-600">
              Choose how you&apos;d like to pay.
            </p>
          </div>

          <div className="pt-2 flex flex-wrap gap-1.5">
            {FLEX_PILLS.map((pill) => {
              const active = activeFlexId === pill.id
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => {
                    setActiveFlexId(pill.id)
                    const found = PAYMENT_OPTIONS.find(
                      (p) => p.id === pill.paymentId,
                    )
                    if (found) setActivePayment(found)
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2A3945] text-white'
                      : 'bg-white/75 text-slate-700 border border-white hover:bg-white'
                  }`}
                >
                  {pill.label}
                </button>
              )
            })}
          </div>
        </article>

        {/* 6. Pure Clean Lifestyle Photo (Travel Memories) */}
        <article
          data-book-reveal
          className="group relative overflow-hidden rounded-[22px] h-[200px] md:h-[208px] border border-white/80 shadow-[0_20px_48px_-18px_rgba(15,23,42,0.2)]"
        >
          <img
            src="/images/benefit-boat-selfie.jpg"
            alt="Travelers taking a sunny holiday selfie together on the water"
            className="h-full w-full object-cover object-[center_20%] transition-transform duration-700 ease-out group-hover:scale-[1.045]"
          />
        </article>
      </div>

      {/* Bottom "Pay your way" Frosted Champagne-Glass Card + Magnetic Payment Dock */}
      <div
        data-book-reveal
        onMouseEnter={() => setCardHovered(true)}
        onMouseLeave={() => setCardHovered(false)}
        onClick={() => {
          if (window.matchMedia('(max-width: 1023px)').matches) {
            setMobileRevealed(true)
          }
        }}
        className="mt-5 rounded-[24px] p-6 sm:p-7 border border-white/90 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.16),inset_0_1px_0_rgba(255,255,255,0.92)] backdrop-blur-[28px]"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,251,244,0.78) 0%, rgba(245,236,220,0.66) 52%, rgba(235,241,248,0.74) 100%)',
        }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Left Copy & View Options CTA */}
          <div className="max-w-md">
            <h3 className="text-[22px] sm:text-[25px] font-medium tracking-[-0.02em] text-[#181A1F]">
              Pay your way
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
              We make booking easy. Learn about all the payment options
              available for you while booking on our website.
            </p>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setOptionsModalOpen(true)
              }}
              className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-[#181A1F] border-b border-[#B68B4E]/85 pb-0.5 hover:border-[#181A1F] transition-colors cursor-pointer"
            >
              View options
            </button>
          </div>

          {/* Right Magnetic macOS Reaction-Style Payment Dock */}
          <div className="lg:shrink-0">
            <PaymentDock
              options={PAYMENT_OPTIONS}
              activePayment={activePayment}
              cardHovered={cardHovered}
              mobileRevealed={mobileRevealed}
              onRevealMobile={() => setMobileRevealed(true)}
              onSelectPayment={setActivePayment}
            />
          </div>
        </div>
      </div>

      {/* Frosted All Payment Options Modal */}
      {optionsModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/35 backdrop-blur-sm"
          onClick={() => setOptionsModalOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-[26px] p-6 bg-white/90 backdrop-blur-[28px] border border-white shadow-[0_32px_80px_-20px_rgba(15,23,42,0.38)] text-[#181A1F]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8E6936]">
                  Etihad Direct Checkout
                </span>
                <h3 className="mt-1 text-[22px] font-semibold tracking-tight">
                  All Supported Payment Methods
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setOptionsModalOpen(false)}
                aria-label="Close payment options"
                className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[440px] overflow-y-auto pr-1">
              {PAYMENT_OPTIONS.map((opt) => {
                const selected = opt.id === activePayment.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setActivePayment(opt)}
                    className={`rounded-[16px] p-3.5 text-left border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#2A3945]/8 border-[#2A3945]'
                        : 'bg-white/70 border-slate-200/80 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <PaymentBrandLogo id={opt.id} />
                      {selected && (
                        <Check className="h-4 w-4 text-[#2A3945]" />
                      )}
                    </div>
                    <p className="mt-2 text-[12px] text-slate-600 leading-snug">
                      {opt.detail}
                    </p>
                  </button>
                )
              })}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setOptionsModalOpen(false)}
                className="px-5 py-2 rounded-full bg-[#2A3945] hover:bg-[#181A1F] text-white text-[12.5px] font-medium transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
