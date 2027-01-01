import { Pause, Play, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  A380_SHOWCASE_VIDEO_SRC,
  A380_VIDEO_SEGMENTS,
} from '@/features/landing/data/a380ShowcaseData'
import { gsap } from '@/lib/gsap'

export function EtihadA380Showcase() {
  const sectionRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  const [activeIndex, setActiveIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [userPaused, setUserPaused] = useState(false)
  const [isSeeking, setIsSeeking] = useState(false)
  const [hasError, setHasError] = useState(false)

  const pendingSeekRef = useRef<number | null>(A380_VIDEO_SEGMENTS[0].startSec)
  const isTransitioningRef = useRef(false)

  const jumpToSegment = useCallback((index: number, forcePlay = true) => {
    const target = A380_VIDEO_SEGMENTS[index]
    if (!target) return

    setActiveIndex(index)
    setHasError(false)
    if (forcePlay) {
      setUserPaused(false)
    }

    const vid = videoRef.current
    if (!vid) {
      pendingSeekRef.current = target.startSec
      return
    }

    vid.muted = true
    isTransitioningRef.current = true
    setIsSeeking(true)

    if (vid.readyState >= 1) {
      pendingSeekRef.current = null
      vid.currentTime = target.startSec
      if (forcePlay) {
        void vid.play().catch(() => {
          setIsPlaying(false)
        })
      }
    } else {
      pendingSeekRef.current = target.startSec
    }
  }, [])

  // GSAP ScrollTrigger subtle reveal on viewport entry
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const ctx = gsap.context(() => {
      gsap.from('[data-a380-reveal]', {
        y: 24,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      })
    }, sectionRef)

    return () => ctx.revert()
  }, [])

  // Ensure muted audio at all times and pause when scrolled well offscreen
  useEffect(() => {
    const el = sectionRef.current
    const vid = videoRef.current
    if (!el || !vid) return

    vid.muted = true

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        if (entry.isIntersecting) {
          vid.muted = true
          if (!userPaused && vid.paused && vid.readyState >= 2) {
            void vid.play().catch(() => {
              setIsPlaying(false)
            })
          }
        } else if (!vid.paused) {
          vid.pause()
        }
      },
      { threshold: 0.2 },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [userPaused])

  const handleLoadedMetadata = () => {
    const vid = videoRef.current
    if (!vid) return
    vid.muted = true
    const targetStart =
      pendingSeekRef.current ?? A380_VIDEO_SEGMENTS[activeIndex].startSec
    pendingSeekRef.current = null
    if (Math.abs(vid.currentTime - targetStart) > 0.15) {
      vid.currentTime = targetStart
    }
    if (!userPaused) {
      void vid.play().catch(() => {
        setIsPlaying(false)
      })
    }
  }

  const handleSeeked = () => {
    isTransitioningRef.current = false
    window.setTimeout(() => {
      setIsSeeking(false)
    }, 90)
  }

  const handleTimeUpdate = () => {
    const vid = videoRef.current
    if (!vid || isTransitioningRef.current) return
    if (!vid.muted) vid.muted = true

    const seg = A380_VIDEO_SEGMENTS[activeIndex]
    if (vid.currentTime >= seg.endSec) {
      // Loop within the active segment cleanly; only change chapter on user click
      isTransitioningRef.current = true
      vid.currentTime = seg.startSec
      if (!userPaused && vid.paused) {
        void vid.play().catch(() => {
          setIsPlaying(false)
        })
      }
    }
  }

  const togglePlayPause = () => {
    const vid = videoRef.current
    if (!vid) return
    vid.muted = true
    if (vid.paused) {
      setUserPaused(false)
      void vid.play().catch(() => {
        setIsPlaying(false)
      })
    } else {
      setUserPaused(true)
      vid.pause()
    }
  }

  return (
    <section
      ref={sectionRef}
      id="a380-showcase"
      aria-labelledby="a380-showcase-heading"
      className="mt-14 sm:mt-16 px-2 sm:px-6 lg:px-8 pb-4"
      style={{
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', sans-serif",
      }}
    >
      {/* Balanced Apple-Style Headline proportioned to match surrounding site headings */}
      <h2
        id="a380-showcase-heading"
        data-a380-reveal
        className="text-[24px] sm:text-[28px] lg:text-[30px] font-medium tracking-[-0.025em] leading-[1.15] text-[#1D1D1F]"
      >
        Discover the Etihad A380.
      </h2>

      {/* Borderless Rounded Cinema Video Stage (cropped 2.14:1 eliminates all black letterbox bars) */}
      <div
        data-a380-reveal
        className="relative mt-6 aspect-[2.14/1] w-full overflow-hidden rounded-[24px] sm:rounded-[28px]"
      >
        <video
          ref={videoRef}
          src={A380_SHOWCASE_VIDEO_SRC}
          autoPlay
          muted
          playsInline
          preload="metadata"
          onLoadedMetadata={handleLoadedMetadata}
          onSeeked={handleSeeked}
          onTimeUpdate={handleTimeUpdate}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onError={() => {
            setHasError(true)
            setIsSeeking(false)
          }}
          className={`h-full w-full object-cover transition-opacity duration-200 ${
            isSeeking ? 'opacity-50' : 'opacity-100'
          }`}
        />

        {/* Graceful Playback Error Recovery */}
        {hasError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#1D1D1F]/75 backdrop-blur-md text-white px-4 text-center">
            <p className="text-[14px] font-medium">
              Unable to load the A380 video right now.
            </p>
            <button
              type="button"
              onClick={() => {
                setHasError(false)
                videoRef.current?.load()
                jumpToSegment(activeIndex, true)
              }}
              className="inline-flex items-center gap-2 rounded-full bg-white/20 hover:bg-white/30 px-4 py-2 text-[12.5px] font-medium transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Apple-Style Light Frosted Circular Pause / Play Button (Bottom-Right Only) */}
        <button
          type="button"
          onClick={togglePlayPause}
          aria-label={isPlaying ? 'Pause A380 video' : 'Play A380 video'}
          className="absolute bottom-3.5 right-3.5 sm:bottom-5 sm:right-5 z-20 h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-[#E8E8ED]/80 hover:bg-white/95 backdrop-blur-md text-[#1D1D1F] shadow-[0_2px_10px_rgba(0,0,0,0.16)] flex items-center justify-center transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1F]/40"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 fill-current" strokeWidth={0} />
          ) : (
            <Play className="h-3.5 w-3.5 fill-current ml-0.5" strokeWidth={0} />
          )}
        </button>
      </div>

      {/* Centered Borderless Pill Navigation Bar Below Video */}
      <div data-a380-reveal className="mt-5 flex justify-center">
        <div
          role="tablist"
          aria-label="Etihad A380 video scenes"
          className="inline-flex flex-wrap sm:flex-nowrap items-center justify-center gap-1 rounded-full p-1.5 bg-[#F5F5F7]/86 backdrop-blur-xl shadow-[0_8px_28px_-10px_rgba(15,23,42,0.14)] max-w-full"
        >
          {A380_VIDEO_SEGMENTS.map((seg, idx) => {
            const active = idx === activeIndex
            return (
              <button
                key={seg.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => jumpToSegment(idx, true)}
                className={`rounded-full px-4 sm:px-5 py-2 text-[13px] font-medium tracking-[-0.01em] transition-all duration-200 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1F]/35 ${
                  active
                    ? 'bg-[#1D1D1F] text-white'
                    : 'text-[#1D1D1F]/78 hover:text-[#1D1D1F]'
                }`}
              >
                {seg.label}
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
