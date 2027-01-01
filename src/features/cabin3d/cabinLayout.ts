import type { HeroCabinClass } from '@/features/hero/data/seatHeroData'

export const SECTION_START_Z: Record<1 | 2 | 3, number> = {
  1: -2.9,
  2: 7.4,
  3: 7.7,
}

export type StudioSeatPose = 'Upright' | 'Recline' | 'Bed'
export type PremiumSeatPose = 'Upright' | 'Recline' | 'Tray'
export type SeatPose = StudioSeatPose | PremiumSeatPose

/** Seated eye height, shift towards the headrest, and resting look angle for each Business seat position. */
const BUSINESS_POSE_VIEW: Record<StudioSeatPose, { eye: number; back: number; pitch: number }> = {
  Upright: { eye: 1.13, back: 0, pitch: -0.05 },
  Recline: { eye: 1.05, back: 0.03, pitch: 0.06 },
  Bed: { eye: 0.82, back: 0.1, pitch: 0.24 },
}

/** Economy equivalents. */
const ECONOMY_POSE_VIEW: Record<PremiumSeatPose, { eye: number; back: number; pitch: number }> = {
  Upright: { eye: 1.17, back: -0.04, pitch: -0.1 },
  Recline: { eye: 1.13, back: 0.07, pitch: -0.05 },
  Tray: { eye: 1.18, back: -0.02, pitch: -0.44 },
}

/** Premium Economy equivalents, plus a glance down at the open tray table. */
const PREMIUM_POSE_VIEW: Record<PremiumSeatPose, { eye: number; back: number; pitch: number }> = {
  Upright: { eye: 1.16, back: -0.08, pitch: -0.1 },
  Recline: { eye: 1.1, back: 0.12, pitch: -0.04 },
  Tray: { eye: 1.18, back: -0.04, pitch: -0.42 },
}

export function getSeatedPitch(cabinClass: HeroCabinClass, pose: SeatPose = 'Upright'): number {
  if (cabinClass !== 'business' && pose !== 'Bed') {
    return (cabinClass === 'premium' ? PREMIUM_POSE_VIEW : ECONOMY_POSE_VIEW)[pose].pitch
  }
  return BUSINESS_POSE_VIEW[pose === 'Tray' ? 'Upright' : pose].pitch
}

/** How the aisle camera frames an inspected seat. Offsets run from the seat towards its feet. */
export interface SeatFocusView {
  zOffset: number
  aimZOffset: number
  eyeHeight: number
  pitch: number
}

/** Looks down over the pod so the whole flat bed is visible. */
export const BUSINESS_BED_FOCUS_VIEW: SeatFocusView = {
  zOffset: -1.45,
  aimZOffset: -0.45,
  eyeHeight: 2,
  pitch: -0.84,
}

export interface CabinLayoutConfig {
  eyeHeight: number
  seatedEyeHeight: number
  seatedZOffset: number
  aisleHalfWidth: number
  zMin: number
  zMax: number
  focusCameraZOffset: number
  focusCameraPitch: number
  /** X of each walkable aisle. Defaults to a single centre aisle. */
  aisleCenters?: number[]
  /** Opening camera pose; defaults to the aisle at SECTION_START_Z looking forward. */
  startPose?: { position: [number, number, number]; yaw: number; pitch: number }
  /** Walk buttons follow the direction the viewer is looking. */
  viewRelativeWalk?: boolean
}

/** Economy: 3-3 single aisle, floor at y = 0, nose towards -Z. */
const ECONOMY_LAYOUT: CabinLayoutConfig = {
  eyeHeight: 1.56,
  seatedEyeHeight: 1.17,
  seatedZOffset: -0.04,
  aisleHalfWidth: 0.12,
  zMin: -0.5,
  zMax: 15.9,
  focusCameraZOffset: -0.84,
  focusCameraPitch: -0.5,
  startPose: { position: [-0.1, 1.55, 0.3], yaw: -2.72, pitch: -0.24 },
  viewRelativeWalk: true,
}

/** Business Studio: twin aisles, floor at y = 0, nose towards -Z. */
const BUSINESS_LAYOUT: CabinLayoutConfig = {
  eyeHeight: 1.6,
  seatedEyeHeight: 1.13,
  seatedZOffset: 0,
  aisleHalfWidth: 0.1,
  aisleCenters: [-1.41, 1.41],
  zMin: -0.5,
  zMax: 13.5,
  focusCameraZOffset: -1.15,
  focusCameraPitch: -0.42,
  startPose: { position: [-0.62, 1.78, -0.35], yaw: -2.597, pitch: -0.296 },
  viewRelativeWalk: true,
}

const BUSINESS_SEAT_X = {
  window: { forward: 1.995, aft: 2.505 },
  centre: { forward: 0.315, aft: 0.825 },
}

/** Odd Business Studio rows face forward, even rows face aft. */
function isAftFacing(row: number, cabinClass: HeroCabinClass): boolean {
  return cabinClass === 'business' && row % 2 === 0
}

function parseSeat(seatId: string): { row: number; letter: string } {
  const match = seatId.match(/^(\d+)([A-HK])$/)
  return { row: match ? Number(match[1]) : 4, letter: match ? match[2] : 'D' }
}

/** Yaw a seated passenger looks along: 0 = forward (-Z), PI = aft. */
export function getSeatYaw(
  seatId: string | null,
  cabinClass: HeroCabinClass = 'economy',
): number {
  return seatId && isAftFacing(parseSeat(seatId).row, cabinClass) ? Math.PI : 0
}

/** Premium Economy: 2-3-2 wide-body, twin aisles, floor at y = 0, nose towards -Z. */
const PREMIUM_LAYOUT: CabinLayoutConfig = {
  eyeHeight: 1.58,
  seatedEyeHeight: 1.16,
  seatedZOffset: -0.08,
  aisleHalfWidth: 0.1,
  aisleCenters: [-1.415, 1.415],
  zMin: -0.55,
  zMax: 7.5,
  focusCameraZOffset: -0.86,
  focusCameraPitch: -0.54,
  startPose: { position: [-1.415, 1.6, -0.3], yaw: -2.537, pitch: -0.25 },
  viewRelativeWalk: true,
}

export function getCabinLayoutConfig(cabinClass: HeroCabinClass): CabinLayoutConfig {
  if (cabinClass === 'premium') return PREMIUM_LAYOUT
  if (cabinClass === 'business') return BUSINESS_LAYOUT
  return ECONOMY_LAYOUT
}

/** 38-inch pitch, measured at each seat's recline hinge. */
const PREMIUM_FIRST_ROW_Z = 0.45
const PREMIUM_PITCH = 0.97
const PREMIUM_SEAT_X: Record<string, number> = {
  A: -2.545,
  C: -1.97,
  D: -0.575,
  E: 0,
  F: 0.575,
  H: 1.97,
  K: 2.545,
}

/** 32-inch pitch, with extra legroom ahead of row 14. */
const ECONOMY_FIRST_ROW_Z = 0.35
const ECONOMY_PITCH = 0.81
const ECONOMY_EXIT_ROW = 14
const ECONOMY_EXIT_ROW_GAP = 0.3
const ECONOMY_SEAT_X: Record<string, number> = {
  A: -1.535,
  B: -1.035,
  C: -0.535,
  D: 0.535,
  E: 1.035,
  F: 1.535,
}

/**
 * World-space seat Z coordinate inside the active cabin GLB scene.
 */
export function getRowZ(row: number, cabinClass: HeroCabinClass = 'economy'): number {
  if (cabinClass === 'business') {
    // Rows 1+2, 3+4, ... sit back to back every 3 m
    const shellZ = 2.2 + 3 * Math.floor((row - 1) / 2)
    return shellZ + (isAftFacing(row, cabinClass) ? 0.36 : -0.36)
  }
  if (cabinClass === 'premium') {
    return PREMIUM_FIRST_ROW_Z + PREMIUM_PITCH * (row - 1)
  }
  return (
    ECONOMY_FIRST_ROW_Z +
    ECONOMY_PITCH * (row - 1) +
    (row >= ECONOMY_EXIT_ROW ? ECONOMY_EXIT_ROW_GAP : 0)
  )
}

/**
 * World-space seat X coordinate inside the active cabin GLB scene.
 */
export function getSeatX(
  letter: string,
  cabinClass: HeroCabinClass = 'economy',
  row = 1,
): number {
  if (cabinClass === 'business') {
    const bank = BUSINESS_SEAT_X[letter === 'A' || letter === 'K' ? 'window' : 'centre']
    const x = isAftFacing(row, cabinClass) ? bank.aft : bank.forward
    return letter === 'A' || letter === 'D' ? -x : x
  }
  if (cabinClass === 'premium') {
    return PREMIUM_SEAT_X[letter] ?? PREMIUM_SEAT_X.D
  }
  return ECONOMY_SEAT_X[letter] ?? ECONOMY_SEAT_X.D
}

export function getSeatWorldPosition(
  seatId: string,
  cabinClass: HeroCabinClass = 'economy',
): [number, number, number] {
  const { row, letter } = parseSeat(seatId)
  return [getSeatX(letter, cabinClass, row), 0.6, getRowZ(row, cabinClass)]
}

/**
 * Seated passenger eye-level coordinates inside a specific seat (aligned with window & armrests).
 */
export function getSeatedCameraPosition(
  seatId: string,
  cabinClass: HeroCabinClass = 'economy',
  pose: SeatPose = 'Upright',
): [number, number, number] {
  const { row, letter } = parseSeat(seatId)
  if (cabinClass === 'business') {
    const view = BUSINESS_POSE_VIEW[pose === 'Tray' ? 'Upright' : pose]
    return [
      getSeatX(letter, cabinClass, row),
      view.eye,
      getRowZ(row, cabinClass) + view.back * Math.cos(getSeatYaw(seatId, cabinClass)),
    ]
  }
  const views = cabinClass === 'premium' ? PREMIUM_POSE_VIEW : ECONOMY_POSE_VIEW
  const view = views[pose === 'Bed' ? 'Upright' : pose]
  return [getSeatX(letter, cabinClass, row), view.eye, getRowZ(row, cabinClass) + view.back]
}
