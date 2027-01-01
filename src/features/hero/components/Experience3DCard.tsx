import { ArrowUpRight } from 'lucide-react'
import { EtihadCrestColorIcon } from '@/features/landing/components/EtihadBrandIcons'

interface Experience3DCardProps {
  is3DActive: boolean
  onToggle3D: () => void
}

/** Dark frosted card that previews the Etihad emblem and launches the 3D cabin loader. */
export function Experience3DCard({ is3DActive, onToggle3D }: Experience3DCardProps) {
  return (
    <button
      type="button"
      onClick={onToggle3D}
      className="group w-full h-full text-left studio-glass-dark rounded-[26px] p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-white/25 cursor-pointer"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="relative h-14 w-14 flex items-center justify-center shrink-0">
          <EtihadCrestColorIcon
            showOuterRing
            className="h-14 w-14 transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
          />
        </div>

        <span
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 ${
            is3DActive
              ? 'bg-[#2A3945] border-[#4A6375] text-white'
              : 'bg-white/[0.06] border-white/15 text-white/80 group-hover:bg-white/15 group-hover:text-white'
          }`}
        >
          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>

      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-[20px] font-medium tracking-[-0.02em] text-white">
            3D Rendering
          </h2>
          {is3DActive ? (
            <span className="rounded-full bg-[#2A3945]/80 border border-[#5D7A8F]/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#d5e3ed]">
              Active
            </span>
          ) : null}
        </div>
        <p className="mt-2 text-[13px] leading-[1.5] text-white/68">
          Walk through the cabin of your aircraft with interactive 3D
          visualization and inspect every seat sightline.
        </p>
      </div>
    </button>
  )
}
