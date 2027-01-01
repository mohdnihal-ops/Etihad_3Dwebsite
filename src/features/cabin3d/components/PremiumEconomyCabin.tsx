import { useEffect, useMemo, useState } from 'react'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import PREMIUM_SEAT_POSES from '@/features/cabin3d/premiumSeatPoses.json'
import type { PremiumSeatPose } from '@/features/cabin3d/cabinLayout'
import { DRACO_DECODER_PATH } from '@/features/cabin3d/cabinModelAsset'

export interface PremiumEconomyCabinProps {
  modelUrl: string
  rotationY: number
  bookedSeatIds: Set<string>
  selectedSeats: string[]
  inspectedSeatId: string | null
  /** Position of the inspected seat; every other seat stays upright */
  seatPose: PremiumSeatPose
  onInspectSeat: (seatId: string) => void
  /** Part positions exported with the model */
  poses?: SeatPoseSet
  /** True for 3-3 Economy layout (skips 2-3-2 Premium center shift & applies narrowbody wall clearance) */
  isEconomy?: boolean
}

const RECLINING_PARTS = [
  'SeatPan',
  'Backrest',
  'Headrest',
  'Screen',
  'LegRest',
  'FootRest',
] as const

type PartPose = { position: number[]; rx: number }
type ReclinePose = Partial<Record<(typeof RECLINING_PARTS)[number], PartPose>>

export interface SeatPoseSet {
  Upright: ReclinePose
  Recline: ReclinePose
  TrayStowed: PartPose
  TrayOpen: PartPose
}

/** Per-seat tint, multiplied over the baked textures. Values above 1 lift the dark fabric. */
const SEAT_TINTS: Record<string, Record<'selected' | 'hovered' | 'booked', THREE.Color>> = {
  PE_Surround: {
    selected: new THREE.Color(0.62, 1.05, 1.2),
    hovered: new THREE.Color(1.22, 1.22, 1.22),
    booked: new THREE.Color(0.45, 0.45, 0.46),
  },
  PE_Centre: {
    selected: new THREE.Color(0.6, 1.5, 1.75),
    hovered: new THREE.Color(1.5, 1.5, 1.5),
    booked: new THREE.Color(0.55, 0.55, 0.57),
  },
  PE_Headrest: {
    selected: new THREE.Color(0.75, 1.7, 2.1),
    hovered: new THREE.Color(1.4, 1.4, 1.4),
    booked: new THREE.Color(0.5, 0.5, 0.52),
  },
  EC_Fabric: {
    selected: new THREE.Color(0.55, 1.5, 1.3),
    hovered: new THREE.Color(1.3, 1.3, 1.3),
    booked: new THREE.Color(0.5, 0.5, 0.52),
  },
  Head_Cover: {
    selected: new THREE.Color(0.5, 0.88, 0.95),
    hovered: new THREE.Color(1.08, 1.08, 1.08),
    booked: new THREE.Color(0.4, 0.4, 0.41),
  },
}
const NEUTRAL = new THREE.Color(1, 1, 1)

interface InstanceSlot {
  mesh: THREE.InstancedMesh
  index: number
  source: THREE.Object3D
}

interface PremiumSeat {
  id: string
  root: THREE.Object3D
  parts: Map<string, THREE.Object3D>
  slots: InstanceSlot[]
}

interface PremiumModel {
  group: THREE.Group
  seats: Map<string, PremiumSeat>
}

const noRaycast = () => null

function findSeatId(node: THREE.Object3D): string | null {
  let current: THREE.Object3D | null = node
  while (current) {
    if (current.userData.type === 'seat') return String(current.userData.seatId)
    current = current.parent
  }
  return null
}

/** Shift remaining center seats (D/E/F) by one half-seat pitch after hiding G so 2-3-2 centers symmetrically. */
const CENTER_232_SHIFT_X = -0.2875
/** Inward nudge on 3-3 Economy columns so outer armrests/headrests clear the curved fuselage sidewall. */
const ECONOMY_SEAT_INSET_X = 0.04

const CABIN_MATERIAL_TUNING: Record<
  string,
  { aoIntensity?: number; roughness?: number; envIntensity?: number; emissiveIntensity?: number }
> = {
  Cabin_Wall: { aoIntensity: 0.6, roughness: 0.3, envIntensity: 1.32 },
  Bulkhead_Panel: { aoIntensity: 0.64, roughness: 0.36, envIntensity: 1.15 },
  Cabin_Ceiling: { aoIntensity: 0.42, roughness: 0.42, envIntensity: 1.24 },
  Bin_Shell: { aoIntensity: 0.62, roughness: 0.24, envIntensity: 1.38 },
  Window_Shade: { aoIntensity: 0.56, roughness: 0.36, envIntensity: 1.28 },
  Shell_Light: { aoIntensity: 0.68, roughness: 0.28, envIntensity: 1.32 },
  Shell_Grey: { aoIntensity: 0.72, roughness: 0.34, envIntensity: 1.25 },
  Bulkhead_Charcoal: { aoIntensity: 0.78, roughness: 0.42, envIntensity: 1.05 },
  Curtain: { aoIntensity: 0.72 },
  PE_Surround: { aoIntensity: 0.8, envIntensity: 1.08 },
  PE_Centre: { aoIntensity: 0.8, envIntensity: 1.08 },
  PE_Headrest: { aoIntensity: 0.76, roughness: 0.44, envIntensity: 1.24 },
  EC_Fabric: { aoIntensity: 0.8, envIntensity: 1.08 },
  Head_Cover: { aoIntensity: 0.7, roughness: 0.88, envIntensity: 1.06 },
  PE_Charcoal: { aoIntensity: 0.76, roughness: 0.32, envIntensity: 1.28 },
  EC_Arm: { aoIntensity: 0.76, roughness: 0.3, envIntensity: 1.32 },
  EC_Spreader: { aoIntensity: 0.74, roughness: 0.36, envIntensity: 1.22 },
  Carpet: { aoIntensity: 0.88 },
  Window_Sky: { emissiveIntensity: 1.95, envIntensity: 2.6 },
}

function tuneCabinMaterials(scene: THREE.Object3D) {
  const tuned = new Set<THREE.Material>()
  scene.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return
    const mat = node.material as THREE.MeshStandardMaterial
    if (!mat || tuned.has(mat)) return
    tuned.add(mat)
    const cfg = CABIN_MATERIAL_TUNING[mat.name]
    if (!cfg) return
    if (mat.name === 'Window_Sky') mat.emissive.set('#e4f0ff')
    if (cfg.aoIntensity !== undefined && mat.aoMap) mat.aoMapIntensity = cfg.aoIntensity
    if (cfg.roughness !== undefined) mat.roughness = cfg.roughness
    if (cfg.envIntensity !== undefined) mat.envMapIntensity = cfg.envIntensity
    if (cfg.emissiveIntensity !== undefined) mat.emissiveIntensity = cfg.emissiveIntensity
  })
}

/** Removes the reading lamp stalk/shade/base (`y >= 0.82`) baked into Premium Backrest Hardware (`y <= 0.73`). */
function stripPremiumReadingLamp(geometry: THREE.BufferGeometry) {
  if (geometry.userData.lampStripped) return
  geometry.userData.lampStripped = true
  const pos = geometry.getAttribute('position')
  const idx = geometry.getIndex()
  if (!pos || !idx) return

  const LAMP_CUTOFF_Y = 0.78
  const kept: number[] = []
  for (let i = 0; i < idx.count; i += 3) {
    const a = idx.getX(i)
    const b = idx.getX(i + 1)
    const c = idx.getX(i + 2)
    if (
      pos.getY(a) > LAMP_CUTOFF_Y ||
      pos.getY(b) > LAMP_CUTOFF_Y ||
      pos.getY(c) > LAMP_CUTOFF_Y
    ) {
      continue
    }
    kept.push(a, b, c)
  }
  geometry.setIndex(kept)
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

/** Contours the flat Premium Economy backrest, cushion, and headrest into ergonomic bucket bolsters without altering colors or rear hardware. */
function shapePremiumBucketSeat(
  geometry: THREE.BufferGeometry,
  part: string,
  matName: string,
) {
  if (geometry.userData.bucketShaped) return
  geometry.userData.bucketShaped = true

  const pos = geometry.getAttribute('position')
  if (!pos) return

  if (
    part === 'Backrest' &&
    (matName === 'PE_Surround' ||
      matName === 'PE_Centre' ||
      matName === 'Shell_Light' ||
      matName === 'Hardware')
  ) {
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)
      const absX = Math.abs(x)
      const signX = Math.sign(x)
      const xRatio = clamp01(absX / 0.242)
      // Keep rear mounting planes (Screen, TrayTable, Shell_Grey) completely flat
      const frontWeight = 1 - smoothstep(0.082, 0.132, z)
      const yCup = Math.sin(clamp01((y - 0.01) / 0.78) * Math.PI)

      const bolster = smoothstep(0.36, 0.96, xRatio)
      const centerPocket = 1 - smoothstep(0, 0.52, xRatio)
      const shoulderTaper = smoothstep(0.55, 1, xRatio) * smoothstep(0.52, 0.84, y)
      const shoulderRoundY = smoothstep(0.62, 1, xRatio) * smoothstep(0.66, 0.84, y)

      const nextX =
        x -
        signX * (0.014 * smoothstep(0.55, 1, xRatio) * (0.2 + 0.8 * yCup) * frontWeight) -
        signX * (0.016 * shoulderTaper)
      const nextY = y - 0.016 * shoulderRoundY
      const nextZ =
        z -
        0.052 * bolster * (0.35 + 0.65 * yCup) * frontWeight +
        0.016 * centerPocket * yCup * frontWeight

      pos.setXYZ(i, nextX, nextY, nextZ)
    }
  } else if (part === 'SeatPan' && (matName === 'PE_Centre' || matName === 'Hardware')) {
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)
      const absX = Math.abs(x)
      const signX = Math.sign(x)
      const xRatio = clamp01(absX / 0.239)
      const zSpan = clamp01(-z / 0.5)
      const topMask = smoothstep(-0.045, 0.025, y)
      const thighCurve =
        smoothstep(0.08, 0.35, zSpan) * (1 - 0.38 * smoothstep(0.82, 1, zSpan))

      const thighWingY = 0.042 * smoothstep(0.42, 0.98, xRatio) * thighCurve * topMask
      const centerScoopY =
        0.015 *
        (1 - smoothstep(0, 0.52, xRatio)) *
        smoothstep(0.12, 0.55, zSpan) *
        (1 - smoothstep(0.75, 0.98, zSpan)) *
        topMask
      const frontWaterfallY = 0.01 * smoothstep(-0.43, -0.502, z) * smoothstep(-0.01, 0.058, y)
      const rimInwardX =
        0.012 * smoothstep(0.6, 1, xRatio) * smoothstep(0.01, 0.06, y) * signX

      pos.setXYZ(i, x - rimInwardX, y + thighWingY - centerScoopY - frontWaterfallY, z)
    }
  } else if (part === 'Headrest' && (matName === 'PE_Headrest' || matName === 'Hardware')) {
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)
      const absX = Math.abs(x)
      const signX = Math.sign(x)
      const xRatio = clamp01(absX / 0.2325)

      const wingWrapZ = 0.046 * smoothstep(0.42, 0.98, xRatio)
      const wingTaperX = 0.01 * smoothstep(0.6, 1, xRatio) * signX
      const wingRoundY = 0.014 * smoothstep(0.62, 1, xRatio) * smoothstep(0.02, 0.104, y)

      pos.setXYZ(i, x - wingTaperX, y - wingRoundY, z - wingWrapZ)
    }
  } else {
    return
  }

  pos.needsUpdate = true
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
}

/**
 * Draws every repeated mesh as one InstancedMesh, so hundreds of detailed seats cost a few dozen draw calls.
 * The named GLB nodes (Premium_4D, Premium_4D_Backrest, ...) stay as the hierarchy that drives the instances.
 */
function buildModel(scene: THREE.Object3D, isEconomy: boolean): PremiumModel {
  tuneCabinMaterials(scene)
  const shellScaleX = isEconomy ? 1.08 : 1.05
  for (const child of scene.children) {
    if (child.userData.type === 'seat' || child.userData.shellAdjusted) continue
    child.scale.x *= shellScaleX
    child.position.x *= shellScaleX
    child.userData.shellAdjusted = true
  }

  scene.traverse((node) => {
    if (node.userData.type !== 'seat') return
    const col = String(node.userData.seatId).slice(-1)
    if (isEconomy) {
      if (!node.userData.insetAdjusted) {
        if (col === 'A' || col === 'B' || col === 'C') node.position.x -= ECONOMY_SEAT_INSET_X
        else if (col === 'D' || col === 'E' || col === 'F') node.position.x += ECONOMY_SEAT_INSET_X
        node.userData.insetAdjusted = true
      }
      return
    }
    if (!node.userData.adjusted232 && (col === 'D' || col === 'E' || col === 'F')) {
      node.position.x += CENTER_232_SHIFT_X
      node.userData.adjusted232 = true
    }
  })

  scene.updateMatrixWorld(true)
  const seats = new Map<string, PremiumSeat>()
  const batches = new Map<string, THREE.Mesh[]>()

  scene.traverse((node) => {
    if (node.userData.type === 'seat') {
      const id = String(node.userData.seatId)
      if (!isEconomy && id.endsWith('G')) return
      seats.set(id, { id, root: node, parts: new Map(), slots: [] })
    }
    if (node.userData.part) {
      const id = String(node.userData.seatId)
      if (!isEconomy && id.endsWith('G')) return
      seats.get(id)?.parts.set(String(node.userData.part), node)
    }
    if (node instanceof THREE.Mesh) {
      const seatId = findSeatId(node)
      if (!isEconomy && seatId?.endsWith('G')) return
      const part = String(node.userData.part ?? node.parent?.userData.part ?? '')
      const matName = (node.material as THREE.Material).name
      if (!isEconomy) {
        if (part === 'Backrest') {
          if (matName === 'LED_Warm') return
          if (matName === 'Hardware') stripPremiumReadingLamp(node.geometry)
        }
        shapePremiumBucketSeat(node.geometry, part, matName)
      }
      const key = `${node.geometry.uuid}:${(node.material as THREE.Material).uuid}`
      const batch = batches.get(key)
      if (batch) batch.push(node)
      else batches.set(key, [node])
    }
  })

  const group = new THREE.Group()
  for (const sources of batches.values()) {
    const material = sources[0].material as THREE.MeshStandardMaterial
    const mesh = new THREE.InstancedMesh(sources[0].geometry, material, sources.length)
    mesh.name = `Batch_${sources[0].name}`
    const isEmitter =
      material.name === 'Window_Sky' ||
      material.name === 'LED_Warm' ||
      material.name === 'Exit_Sign'
    mesh.castShadow = !isEmitter
    mesh.receiveShadow = !isEmitter
    mesh.frustumCulled = false
    // Pointer events use the light proxy boxes below
    mesh.raycast = noRaycast
    sources.forEach((source, index) => {
      mesh.setMatrixAt(index, source.matrixWorld)
      if (SEAT_TINTS[material.name]) mesh.setColorAt(index, NEUTRAL)
      const seatId = findSeatId(source)
      if (seatId) seats.get(seatId)?.slots.push({ mesh, index, source })
    })
    group.add(mesh)
  }
  return { group, seats }
}

const modelCache = new WeakMap<THREE.Object3D, PremiumModel>()

function getModel(scene: THREE.Object3D, isEconomy: boolean): PremiumModel {
  let model = modelCache.get(scene)
  if (!model) {
    model = buildModel(scene, isEconomy)
    modelCache.set(scene, model)
  }
  return model
}

function paintSeats(
  model: PremiumModel,
  selectedSeats: string[],
  bookedSeatIds: Set<string>,
  highlightedIds: (string | null)[],
) {
  for (const seat of model.seats.values()) {
    const state = selectedSeats.includes(seat.id)
      ? 'selected'
      : bookedSeatIds.has(seat.id)
        ? 'booked'
        : highlightedIds.includes(seat.id)
          ? 'hovered'
          : null
    for (const { mesh, index } of seat.slots) {
      const tints = SEAT_TINTS[(mesh.material as THREE.Material).name]
      if (!tints) continue
      mesh.setColorAt(index, state ? tints[state] : NEUTRAL)
      mesh.instanceColor!.needsUpdate = true
    }
  }
}

/** The tray and screen a passenger uses are built into the seat one row ahead. */
function getSeatAhead(seatId: string): string {
  return `${Number.parseInt(seatId, 10) - 1}${seatId.slice(-1)}`
}

/** Eases a part towards its pose. Returns true while it is still moving. */
function easePart(node: THREE.Object3D | undefined, pose: PartPose, dt: number): boolean {
  if (!node) return false
  const [x, y, z] = pose.position
  const offset =
    Math.abs(node.position.x - x) +
    Math.abs(node.position.y - y) +
    Math.abs(node.position.z - z) +
    Math.abs(node.rotation.x - pose.rx)
  if (offset === 0) return false
  if (offset < 5e-4) {
    node.position.set(x, y, z)
    node.rotation.x = pose.rx
    return true
  }
  node.position.set(
    THREE.MathUtils.damp(node.position.x, x, 3.2, dt),
    THREE.MathUtils.damp(node.position.y, y, 3.2, dt),
    THREE.MathUtils.damp(node.position.z, z, 3.2, dt),
  )
  node.rotation.x = THREE.MathUtils.damp(node.rotation.x, pose.rx, 3.2, dt)
  return true
}

function animateSeats(
  model: PremiumModel,
  poses: SeatPoseSet,
  activeSeatId: string | null,
  seatPose: PremiumSeatPose,
  dt: number,
) {
  const traySeatId = activeSeatId && seatPose === 'Tray' ? getSeatAhead(activeSeatId) : null
  for (const seat of model.seats.values()) {
    const pose =
      poses[seat.id === activeSeatId && seatPose === 'Recline' ? 'Recline' : 'Upright']
    const tray = seat.id === traySeatId ? poses.TrayOpen : poses.TrayStowed
    let moved = easePart(seat.parts.get('TrayTable'), tray, dt)
    for (const part of RECLINING_PARTS) {
      const target = pose[part]
      if (target && easePart(seat.parts.get(part), target, dt)) moved = true
    }
    if (!moved) continue
    seat.root.updateMatrixWorld(true)
    for (const { mesh, index, source } of seat.slots) {
      mesh.setMatrixAt(index, source.matrixWorld)
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}

export function PremiumEconomyCabin({
  modelUrl,
  rotationY,
  bookedSeatIds,
  selectedSeats,
  inspectedSeatId,
  seatPose,
  onInspectSeat,
  poses = PREMIUM_SEAT_POSES,
  isEconomy = false,
}: PremiumEconomyCabinProps) {
  const { scene } = useGLTF(modelUrl, DRACO_DECODER_PATH)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const model = useMemo(() => getModel(scene, isEconomy), [scene, isEconomy])
  const seats = useMemo(() => [...model.seats.values()], [model])

  useEffect(() => {
    paintSeats(model, selectedSeats, bookedSeatIds, [hoveredId, inspectedSeatId])
  }, [model, selectedSeats, bookedSeatIds, hoveredId, inspectedSeatId])

  useFrame((_, delta) =>
    animateSeats(model, poses, inspectedSeatId, seatPose, Math.min(delta, 0.05)),
  )

  return (
    <group rotation={[0, rotationY, 0]}>
      <primitive object={model.group} />
      {seats.map((seat) => {
        const isBooked = bookedSeatIds.has(seat.id)
        const handlers = {
          onClick: (e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation()
            // Ignore the click that ends a drag-to-look gesture
            if (e.delta > 6 || isBooked) return
            onInspectSeat(seat.id)
          },
          onPointerOver: (e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation()
            setHoveredId(seat.id)
            document.body.style.cursor = isBooked ? 'not-allowed' : 'pointer'
          },
          onPointerOut: () => {
            setHoveredId((prev) => (prev === seat.id ? null : prev))
            document.body.style.cursor = 'auto'
          },
        }
        return (
          <group
            key={seat.id}
            name={`${seat.root.name}_HitArea`}
            position={seat.root.position}
            quaternion={seat.root.quaternion}
          >
            <mesh {...handlers} position={[0, 0.85, 0.12]} rotation={[-0.19, 0, 0]}>
              <boxGeometry args={[0.55, 0.86, 0.24]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
            </mesh>
            <mesh {...handlers} position={[0, 0.36, -0.2]}>
              <boxGeometry args={[0.57, 0.6, 0.62]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

/** Bright daylight-balanced illumination for Premium Economy and Economy with sunlit window specular sheen. */
export function PremiumEconomyLighting() {
  const sunTarget = useMemo(() => new THREE.Object3D(), [])

  return (
    <>
      <primitive object={sunTarget} position={[0, 0.35, 7.5]} />
      <hemisphereLight args={['#f5f8fd', '#8e98a6', 0.32]} />
      <directionalLight
        target={sunTarget}
        position={[-14, 3.8, 7.5]}
        color="#fff2dc"
        intensity={3.15}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
        shadow-radius={3}
      />
      <Environment key="env-premium-economy-v6" resolution={256} frames={1}>
        <color attach="background" args={['#5c6572']} />
        {/* Soft matte ceiling coves */}
        <Lightformer intensity={2.7} color="#fffaf2" position={[-2.6, 3.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.55, 14, 1]} />
        <Lightformer intensity={2.6} color="#fffaf2" position={[2.6, 3.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.55, 14, 1]} />
        <Lightformer intensity={2.25} color="#fff8ed" position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[2.4, 14, 1]} />
        {/* Strong daylight bank + crisp solar hotspot on the port window side for glossy sheen */}
        <Lightformer intensity={3.8} color="#f5f9ff" position={[-6, 1.4, 0]} rotation={[0, Math.PI / 2, 0]} scale={[14, 2.2, 1]} />
        <Lightformer intensity={7.5} color="#fff0d4" position={[-7.5, 2.3, 3.5]} rotation={[0, Math.PI / 2.2, 0]} scale={[6.5, 1.6, 1]} />
        <Lightformer intensity={0.85} color="#9aa4b2" position={[6, 1.4, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[14, 1.8, 1]} />
        {/* End fills & upward floor bounce so the downward-facing cabin ceiling stays clean off-white */}
        <Lightformer intensity={1.3} color="#dce2ea" position={[0, 1.6, 7]} rotation={[0, Math.PI, 0]} scale={[8, 1.5, 1]} />
        <Lightformer intensity={1.3} color="#dce2ea" position={[0, 1.6, -7]} scale={[8, 1.5, 1]} />
        <Lightformer intensity={1.85} color="#d6dde6" position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[14, 14, 1]} />
      </Environment>
    </>
  )
}
