import { useEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'

/**
 * Plays the unblurred aerial Etihad aircraft clip and then transitions into a slowed-down,
 * custom diagonal-white Etihad Airways emblem reveal that rests cleanly on the logo.
 * Mount with a key per flight/cabin so each selection replays cleanly from the aerial pass.
 */
export function FareEtihadOutroCard() {
  const containerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [revealStarted, setRevealStarted] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  // Gentle horizontal camera pan across the crisp 1920x1080 aerial aircraft without blurry bars
  useEffect(() => {
    const video = videoRef.current
    if (!video || revealStarted) return
    video.currentTime = 0
    video.playbackRate = 0.9
    void video.play().catch(() => {})

    const ctx = gsap.context(() => {
      gsap.fromTo(
        video,
        { objectPosition: '32% 50%' },
        { objectPosition: '68% 50%', duration: 2.4, ease: 'sine.inOut' },
      )
    }, containerRef)

    return () => ctx.revert()
  }, [revealStarted])

  // Slowed-down diagonal white wipe + staggered Arabic / ETIHAD / AIRWAYS emblem reveal
  useEffect(() => {
    const container = containerRef.current
    if (!revealStarted || !container) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const ctx = gsap.context(() => {
      const wipe = container.querySelector('[data-etihad-wipe]')
      const facet = container.querySelector('[data-etihad-facet]')
      const arabic = container.querySelector('[data-etihad-arabic]')
      const wordmark = container.querySelector('[data-etihad-wordmark]')
      const airways = container.querySelector('[data-etihad-airways]')
      if (!wipe || !facet || !arabic || !wordmark || !airways) return

      if (reduced) {
        gsap.set([wipe, facet, arabic, wordmark, airways], { clearProps: 'all', opacity: 1 })
        return
      }

      const tl = gsap.timeline()
      tl.fromTo(
        wipe,
        { clipPath: 'polygon(-35% 0%, 0% 0%, -55% 100%, -90% 100%)' },
        {
          clipPath: 'polygon(0% 0%, 160% 0%, 125% 100%, -35% 100%)',
          duration: 1.15,
          ease: 'power3.inOut',
        },
      )
        .fromTo(
          facet,
          { opacity: 0 },
          { opacity: 1, duration: 0.9, ease: 'power2.out' },
          '-=0.55',
        )
        .fromTo(
          arabic,
          { opacity: 0, clipPath: 'inset(0 100% 0 0)', y: 8 },
          { opacity: 1, clipPath: 'inset(0 0% 0 0)', y: 0, duration: 0.95, ease: 'power2.out' },
          '-=0.45',
        )
        .fromTo(
          wordmark,
          { opacity: 0, clipPath: 'inset(0 100% 0 0)', y: 6 },
          { opacity: 1, clipPath: 'inset(0 0% 0 0)', y: 0, duration: 1.05, ease: 'power2.out' },
          '-=0.45',
        )
        .fromTo(
          airways,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out' },
          '-=0.4',
        )
    }, containerRef)

    return () => ctx.revert()
  }, [revealStarted])

  return (
    <div
      ref={containerRef}
      className="relative min-h-[260px] sm:min-h-[340px] overflow-hidden rounded-[20px] border border-white/85 bg-[#FFFFFF] shadow-[0_18px_40px_-18px_rgba(15,23,42,0.24)]"
    >
      {/* Pure unblurred 1920x1080 aerial Etihad aircraft video */}
      <video
        ref={videoRef}
        src="/videos/fare-etihad-flight.mp4"
        aria-label="Etihad Airways aircraft flying over mountains before the Etihad Airways emblem reveal"
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={(event) => {
          event.currentTarget.pause()
          setRevealStarted(true)
        }}
        className="h-full w-full object-cover"
      />

      {/* Recreated slowed diagonal white curtain & staggered Etihad Airways emblem reveal */}
      {revealStarted && (
        <div
          data-etihad-wipe
          className="absolute inset-0 flex items-center justify-center bg-white"
        >
          {/* Architectural diagonal facet sheen matching the Etihad studio end-card */}
          <div
            data-etihad-facet
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(120deg, rgba(255,255,255,0) 53%, rgba(236,239,244,0.88) 53.3%, rgba(246,247,250,0.65) 100%)',
            }}
          />

          <div className="relative z-10 flex w-full max-w-[196px] sm:max-w-[228px] flex-col items-center px-4 select-none">
            <img
              data-etihad-arabic
              src="/images/etihad-outro-arabic.png"
              alt="Etihad Arabic calligraphy"
              className="w-[62%] h-auto object-contain"
            />
            <img
              data-etihad-wordmark
              src="/images/etihad-outro-wordmark.png"
              alt="ETIHAD"
              className="mt-2.5 w-full h-auto object-contain"
            />
            <img
              data-etihad-airways
              src="/images/etihad-outro-airways.png"
              alt="AIRWAYS"
              className="mt-2.5 w-[58%] h-auto object-contain opacity-90"
            />
          </div>
        </div>
      )}
    </div>
  )
}
