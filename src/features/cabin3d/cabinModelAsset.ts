import { useGLTF } from '@react-three/drei'
import economyInteriorUrl from '../../../economy_cabin.glb?url'
import premiumEconomyInteriorUrl from '../../../premium_economy_cabin.glb?url'
import businessStudioInteriorUrl from '../../../business_studio_interior.glb?url'
import type { HeroCabinClass } from '@/features/hero/data/seatHeroData'

/** Self-hosted Draco decoder (public/draco) used by the compressed cabin models. */
export const DRACO_DECODER_PATH = '/draco/'

export interface CabinModelDescriptor {
  url: string
  isDedicatedModel: boolean
  label: string
  rotationY: number
}

/**
 * Per-cabin 3D GLB model registry.
 * Every cabin class has its own dedicated GLB.
 */
const CABIN_MODEL_REGISTRY: Record<HeroCabinClass, CabinModelDescriptor> = {
  economy: {
    url: economyInteriorUrl,
    isDedicatedModel: true,
    label: 'Economy Cabin 3D',
    rotationY: Math.PI,
  },
  premium: {
    url: premiumEconomyInteriorUrl,
    isDedicatedModel: true,
    label: 'Premium Economy Cabin 3D',
    rotationY: Math.PI,
  },
  business: {
    url: businessStudioInteriorUrl,
    isDedicatedModel: true,
    label: 'Business Studio Cabin 3D',
    rotationY: Math.PI,
  },
}

export function getCabinModelAsset(cabinClass: HeroCabinClass): CabinModelDescriptor {
  return CABIN_MODEL_REGISTRY[cabinClass]
}

export function preloadAeroplaneGLBCabin() {
  useGLTF.preload(businessStudioInteriorUrl, DRACO_DECODER_PATH)
  useGLTF.preload(economyInteriorUrl, DRACO_DECODER_PATH)
  useGLTF.preload(premiumEconomyInteriorUrl, DRACO_DECODER_PATH)
}
