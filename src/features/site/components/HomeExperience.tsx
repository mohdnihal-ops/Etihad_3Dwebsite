import { ChevronLeft, ChevronRight, FileCheck } from 'lucide-react'
import { useRef } from 'react'
import { BookWithUsSection } from '@/features/landing/components/BookWithUsSection'
import { EXPERIENCE_CARDS } from '@/features/site/data/content'
import { GoldLink, ImageCard, SectionTitle } from './primitives'

/** Travel notice and the "Experience" card row that close the home page column. */
export function HomeExperience() {
  const railRef = useRef<HTMLDivElement>(null)
  const scroll = (direction: 1 | -1) =>
    railRef.current?.scrollBy({ left: direction * 286, behavior: 'smooth' })

  return (
    <>
      <aside className="studio-glass-panel mx-2 sm:mx-6 lg:mx-8 mt-10 rounded-[22px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <span className="h-11 w-11 shrink-0 rounded-full bg-[#2A3945] text-white flex items-center justify-center">
          <FileCheck className="h-5 w-5" strokeWidth={1.7} />
        </span>
        <div className="flex-1">
          <h2 className="text-[16px] font-medium tracking-[-0.01em] text-[#181A1F]">
            Flying to the US? Prepare your entry form early
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600">
            Have your confirmation ready to show at US Preclearance in Abu Dhabi.
          </p>
        </div>
        <div>
          <GoldLink href="#/plan/essentials">What to bring</GoldLink>
        </div>
      </aside>

      <section
        id="experience"
        className="mt-14 sm:mt-16 px-2 sm:px-6 lg:px-8 pb-6 grid grid-cols-1 xl:grid-cols-[minmax(0,240px)_minmax(0,1fr)] gap-7"
      >
        <div>
          <SectionTitle
            lead="Experience"
            gold="Etihad"
            subtitle="The journey starts long before take-off. Settle in at our Abu Dhabi home, then let the crew take care of the rest."
          />
          <div className="mt-6 flex gap-2.5">
            {([-1, 1] as const).map((direction) => (
              <button
                key={direction}
                type="button"
                onClick={() => scroll(direction)}
                aria-label={direction < 0 ? 'Previous experiences' : 'More experiences'}
                className="h-9 w-9 rounded-full border border-slate-500/40 bg-white/48 hover:bg-white/85 backdrop-blur-md text-[#181A1F] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
              >
                {direction < 0 ? (
                  <ChevronLeft className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            ))}
          </div>
        </div>
        <div
          ref={railRef}
          className="no-scrollbar flex snap-x gap-4 overflow-x-auto rounded-[22px] pb-6"
        >
          {EXPERIENCE_CARDS.map((card) => (
            <ImageCard key={card.title} card={card} />
          ))}
        </div>
      </section>

      <BookWithUsSection />

      <p className="px-2 sm:px-6 lg:px-8 text-[12px] text-slate-600">
        *Sample fares for this concept. They include taxes but are not live prices.
      </p>
    </>
  )
}
