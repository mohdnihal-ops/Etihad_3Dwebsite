import { useEffect, useMemo, useState } from 'react'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import SEAT_POSES from '@/features/cabin3d/businessSeatPoses.json'
import type { StudioSeatPose } from '@/features/cabin3d/cabinLayout'
import { DRACO_DECODER_PATH } from '@/features/cabin3d/cabinModelAsset'

interface BusinessStudioCabinProps {
  modelUrl: string
  rotationY: number
  bookedSeatIds: Set<string>
  selectedSeats: string[]
  inspectedSeatId: string | null
  /** Optional per-seat position, e.g. { '4D': 'Bed' }. Seats animate to it. */
  seatPoses?: Record<string, StudioSeatPose>
  onInspectSeat: (seatId: string) => void
}

const MOVING_PARTS = ['Backrest', 'SeatPan', 'LegRest', 'Pillow', 'Table'] as const
const UPHOLSTERY = ['Upholstery_Fabric', 'Upholstery_Leather']
const STATUS_COLORS = {
  available: '#d7a75c',
  inspected: '#f0d9ae',
  selected: '#35c98b',
  booked: '#6f747d',
}

/**
 * The baked upholstery shading was captured upright, where the cushion hides the lower backrest.
 * It fades as the seat opens so that hidden shadow never shows on the bed.
 */
/** Baked upright occlusion factor scaled down so crevices look natural without dark muddiness. */
const BAKED_SHADE: Record<StudioSeatPose, number> = { Upright: 0.78, Recline: 0.28, Bed: 0.1 }

/** Reading sconce, in seat space (metres). X is mirrored for left-hand pods. */
const LAMP = { x: 0.87, y: 0.948, z: -0.2, bottom: 0.81, top: 1.09 }
/** The shell wall unrolled onto the console top, so one glow texture covers both. */
const GLOW = { left: 0.05, right: 1.04, wallTop: 1.165, consoleY: 0.632, low: 0.06, wallZ: -0.0625 }

/** The pair of crystal lamps on each end wall, in bulkhead space (metres), mirrored in X. */
const WALL_LAMP = { x: 0.88, z: -0.075, bottom: 1.475, top: 1.8, radius: 0.0172 }
/** Glow sits just proud of the wall panels and behind the framed artwork. */
const WALL_GLOW = { left: 0, right: 1.054, top: 2.29, bottom: 0.72, z: -0.0405 }
const BULKHEADS = ['Bulkhead_Forward', 'Bulkhead_Aft']

type PartPose = { y: number; z: number; rx: number }
type StudioMaterial = THREE.MeshStandardMaterial

interface StudioSeat {
  id: string
  root: THREE.Object3D
  parts: Partial<Record<(typeof MOVING_PARTS)[number], THREE.Object3D>>
  /** Seat-owned copies, so tint and shading can change per seat */
  upholstery: { material: StudioMaterial; map: THREE.Texture | null }[]
  status: THREE.Mesh[]
}

const noRaycast = () => null

interface Finish {
  roughness: number
  clearcoat?: number
  clearcoatRoughness?: number
  /** Above 1.5 gives a denser, more mirror-like lacquer */
  ior?: number
  /** Reflection strength, used where the surface stands in for glass */
  reflection?: number
  /** Softens baked ambient-occlusion wall/shell shading for cleaner studio illumination */
  aoIntensity?: number
}

/** Lacquered panels, polished tables, tactile leathers and glass. Eliminates muddy wall shading. */
const FINISHES: Record<string, Finish> = {
  Shell_Cream: { roughness: 0.24, clearcoat: 0.2, clearcoatRoughness: 0.24, ior: 1.75, reflection: 0.96, aoIntensity: 0.42 },
  Bin_Shell: { roughness: 0.28, clearcoat: 0.75, clearcoatRoughness: 0.2, ior: 1.85, reflection: 0.92, aoIntensity: 0.46 },
  Table_Dark: { roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, aoIntensity: 0.65 },
  Divider_Cream: { roughness: 0.26, reflection: 0.94, aoIntensity: 0.42 },
  Bulkhead_Panel: { roughness: 0.3, reflection: 0.94, aoIntensity: 0.44 },
  Cabin_Wall: { roughness: 0.36, reflection: 0.95, aoIntensity: 0.42 },
  Cabin_Ceiling: { roughness: 0.42, reflection: 0.92, aoIntensity: 0.46 },
  Console_Tan: { roughness: 0.36, clearcoat: 0.08, clearcoatRoughness: 0.42, reflection: 0.9, aoIntensity: 0.72 },
  Curtain: { roughness: 0.92, aoIntensity: 0.68 },
  Carpet: { roughness: 0.95, aoIntensity: 0.88 },
  Window_Shade: { roughness: 0.64, reflection: 0.95 },
  Artwork: { roughness: 0.14 },
  Screen_UI: { roughness: 0.05, reflection: 1.4 },
  Window_Sky: { roughness: 0.03, reflection: 3.4 },
  Decal_Controls: { roughness: 0.1 },
  Decal_Outlets: { roughness: 0.18 },
}

function applyFinishes(scene: THREE.Object3D) {
  scene.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return
    const material = getBaseMaterial(obj)
    const isWindowSky = material.name === 'Window_Sky'
    const isEmitter = isWindowSky || material.name === 'LED_Warm' || material.name === 'Exit_Sign' || material.name === 'Crystal_Lamp'
    obj.castShadow = !isEmitter
    obj.receiveShadow = !isEmitter
    if (isWindowSky) {
      material.emissive.set('#e8f2ff')
      material.emissiveIntensity = 1.65
    }
    const finish = FINISHES[material.name]
    if (!finish) return
    material.roughness = finish.roughness
    material.envMapIntensity = finish.reflection ?? 1
    if (finish.aoIntensity !== undefined && material.aoMap) {
      material.aoMapIntensity = finish.aoIntensity
    }
    if (material instanceof THREE.MeshPhysicalMaterial) {
      material.clearcoat = finish.clearcoat ?? 0
      material.ior = finish.ior ?? 1.5
      material.clearcoatRoughness = finish.clearcoatRoughness ?? 0.1
    }
  })
}

/** The GLTF scene is cached between mounts, so the untouched material is remembered on the mesh. */
function getBaseMaterial(mesh: THREE.Mesh): StudioMaterial {
  mesh.userData.baseMaterial ??= mesh.material
  return mesh.userData.baseMaterial as StudioMaterial
}

function collectSeats(scene: THREE.Object3D) {
  const seats: StudioSeat[] = []
  const bulkheads: THREE.Object3D[] = []
  let crystal: StudioMaterial | null = null
  applyFinishes(scene)

  scene.traverse((obj) => {
    // Pointer events use the light proxy boxes below instead of ~1.7M triangles
    if (obj instanceof THREE.Mesh) obj.raycast = noRaycast
    if (BULKHEADS.includes(obj.name)) {
      bulkheads.push(obj)
      obj.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return
        const base = getBaseMaterial(child)
        if (base.name !== 'Crystal_Lamp') return
        // Its facets are stretched; WallLamps draws the same cut crystal as the seat lamps
        child.visible = false
        crystal = base
      })
    }
    if (obj.userData.type !== 'seat') return
    const id = String(obj.userData.seatId)
    const seat: StudioSeat = { id, root: obj, parts: {}, upholstery: [], status: [] }
    for (const part of MOVING_PARTS) {
      seat.parts[part] = scene.getObjectByName(`Business_${id}_${part}`)
    }
    const owned = new Map<string, StudioMaterial>()
    obj.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      const base = getBaseMaterial(child)
      if (UPHOLSTERY.includes(base.name)) {
        let material = owned.get(base.name)
        if (!material) {
          material = base.clone()
          owned.set(base.name, material)
          seat.upholstery.push({ material, map: base.map })
        }
        child.material = material
      } else if (base.name === 'Status_Light') {
        child.material = base.clone()
        seat.status.push(child)
      } else if (base.name === 'Crystal_Lamp') {
        base.color.set('#ffc266')
        base.emissive.set('#ffb04a')
        base.emissiveIntensity = 3.4
      }
    })
    seats.push(seat)
  })

  return { seats, bulkheads, crystal: crystal as StudioMaterial | null }
}

type StudioModel = ReturnType<typeof collectSeats>

const modelCache = new WeakMap<THREE.Object3D, StudioModel>()

/** Seats own material copies assigned onto the cached scene, so they must be built once per scene. */
function getStudioModel(scene: THREE.Object3D): StudioModel {
  let model = modelCache.get(scene)
  if (!model) {
    model = collectSeats(scene)
    modelCache.set(scene, model)
  }
  return model
}

function paintSeats(
  model: StudioModel,
  state: {
    selectedSeats: string[]
    bookedSeatIds: Set<string>
    inspectedSeatId: string | null
    hoveredId: string | null
  },
) {
  for (const seat of model.seats) {
    const isSelected = state.selectedSeats.includes(seat.id)
    const isBooked = state.bookedSeatIds.has(seat.id)
    const isHovered = state.hoveredId === seat.id && !isBooked
    for (const { material, map } of seat.upholstery) {
      // Selected seats switch from navy to champagne-gold leather
      const nextMap = isSelected ? null : map
      if (material.map !== nextMap) {
        material.map = nextMap
        material.needsUpdate = true
      }
      if (isSelected) material.color.set('#b98a45')
      else material.color.setScalar(isHovered ? 1.35 : 1)
    }
    const isInspected = state.inspectedSeatId === seat.id
    const status = isSelected
      ? 'selected'
      : isBooked
        ? 'booked'
        : isInspected
          ? 'inspected'
          : 'available'
    for (const mesh of seat.status) {
      const material = mesh.material as StudioMaterial
      material.color.set(STATUS_COLORS[status])
      material.emissive.set(STATUS_COLORS[status])
    }
  }
}

function animateSeats(
  model: StudioModel,
  seatPoses: Record<string, StudioSeatPose> | undefined,
  dt: number,
) {
  for (const seat of model.seats) {
    const poseName = seatPoses?.[seat.id] ?? 'Upright'
    const pose = SEAT_POSES[poseName]
    for (const { material } of seat.upholstery) {
      material.aoMapIntensity = THREE.MathUtils.damp(
        material.aoMapIntensity,
        BAKED_SHADE[poseName],
        3.2,
        dt,
      )
    }
    for (const part of MOVING_PARTS) {
      const node = seat.parts[part]
      if (!node) continue
      const target: PartPose = pose[part]
      node.position.y = THREE.MathUtils.damp(node.position.y, target.y, 2.4, dt)
      node.position.z = THREE.MathUtils.damp(node.position.z, target.z, 2.4, dt)
      if (Math.abs(node.rotation.x - target.rx) > 1e-4) {
        node.rotation.x = THREE.MathUtils.damp(node.rotation.x, target.rx, 2.4, dt)
      }
    }
  }
}

interface GlowArea {
  lamp: { x: number; bottom: number; top: number }
  left: number
  right: number
  top: number
  bottom: number
  /** Fade the upper edge too, where the glow ends on open wall */
  fadeTop?: boolean
}

/** Warm falloff around a lamp, painted across the given wall area. */
function createLampGlowTexture({ lamp, left, right, top, bottom, fadeTop }: GlowArea) {
  const width = 128
  const height = 144
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(width, height)
  for (let py = 0; py < height; py += 1) {
    const y = THREE.MathUtils.lerp(top, bottom, py / (height - 1))
    for (let px = 0; px < width; px += 1) {
      const x = THREE.MathUtils.lerp(left, right, px / (width - 1))
      const dy = y - THREE.MathUtils.clamp(y, lamp.bottom, lamp.top)
      const distance = Math.hypot(x - lamp.x, dy)
      const glow = 0.35 * Math.exp(-distance / 0.08) + 0.65 * Math.exp(-((distance / 0.42) ** 2))
      const edge = Math.min(px, height - 1 - py, fadeTop ? py : 12, 12) / 12
      const i = (py * width + px) * 4
      // Pale gold at the lamp, deepening to amber as it falls off
      const near = Math.exp(-distance / 0.08)
      image.data.set(
        [255, 158 + 66 * near, 34 + 100 * near, 255 * glow * edge * 0.92],
        i,
      )
    }
  }
  ctx.putImageData(image, 0, 0)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** One mesh holding every pod's lamp glow, so all 32 lamps cost a single draw call. */
function createLampGlowGeometry(seats: StudioSeat[]) {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const vMid = (GLOW.consoleY - GLOW.low) / (GLOW.wallTop - GLOW.low)
  const consoleTop = GLOW.consoleY + 0.008
  const consoleFront = GLOW.wallZ - (GLOW.consoleY - GLOW.low)
  // The console starts beside the seat; the wall runs the full pod width
  const consoleLeft = 0.56
  const uConsole = (consoleLeft - GLOW.left) / (GLOW.right - GLOW.left)
  const point = new THREE.Vector3()
  const quad = (seat: StudioSeat, corners: [number, number, number, number, number][]) => {
    const side = seat.root.userData.mesh_side === 'M' ? -1 : 1
    const start = positions.length / 3
    for (const [x, y, z, u, v] of corners) {
      point.set(x * side, y, z).applyQuaternion(seat.root.quaternion).add(seat.root.position)
      positions.push(point.x, point.y, point.z)
      uvs.push(u, v)
    }
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3)
  }
  for (const seat of seats) {
    quad(seat, [
      [GLOW.left, consoleTop, GLOW.wallZ, 0, vMid],
      [GLOW.right, consoleTop, GLOW.wallZ, 1, vMid],
      [GLOW.right, GLOW.wallTop, GLOW.wallZ, 1, 1],
      [GLOW.left, GLOW.wallTop, GLOW.wallZ, 0, 1],
    ])
    quad(seat, [
      [consoleLeft, consoleTop, consoleFront, uConsole, 0],
      [GLOW.right, consoleTop, consoleFront, 1, 0],
      [GLOW.right, consoleTop, GLOW.wallZ, 1, vMid],
      [consoleLeft, consoleTop, GLOW.wallZ, uConsole, vMid],
    ])
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  return geometry
}

function LampGlow({ seats, activeSeatId }: { seats: StudioSeat[]; activeSeatId: string | null }) {
  const texture = useMemo(
    () =>
      createLampGlowTexture({
        lamp: LAMP,
        left: GLOW.left,
        right: GLOW.right,
        top: GLOW.wallTop,
        bottom: GLOW.low,
      }),
    [],
  )
  const geometry = useMemo(() => createLampGlowGeometry(seats), [seats])
  useEffect(() => () => texture.dispose(), [texture])
  useEffect(() => () => geometry.dispose(), [geometry])

  const active = seats.find((seat) => seat.id === activeSeatId)
  const lightPosition = useMemo(() => {
    if (!active) return new THREE.Vector3()
    const side = active.root.userData.mesh_side === 'M' ? -1 : 1
    return new THREE.Vector3(LAMP.x * side, LAMP.y, LAMP.z)
      .applyQuaternion(active.root.quaternion)
      .add(active.root.position)
  }, [active])

  return (
    <>
      <mesh geometry={geometry} raycast={noRaycast} renderOrder={1}>
        <meshBasicMaterial
          map={texture}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>
      {/* Real light only for the seat being viewed; it stays mounted so shaders never recompile */}
      <pointLight
        position={lightPosition}
        color="#ff8f24"
        intensity={active ? 0.45 : 0}
        distance={1.8}
        decay={2}
      />
    </>
  )
}

/** Crystal tubes and golden wall glow for the end walls, matching the lamps at the seats. */
function WallLamps({
  bulkheads,
  crystal,
}: {
  bulkheads: THREE.Object3D[]
  crystal: StudioMaterial | null
}) {
  const texture = useMemo(
    () => createLampGlowTexture({ lamp: WALL_LAMP, ...WALL_GLOW, fadeTop: true }),
    [],
  )
  const tube = useMemo(() => {
    const { radius, top, bottom } = WALL_LAMP
    const geometry = new THREE.CylinderGeometry(radius, radius, top - bottom, 24, 1, true)
    const uv = geometry.attributes.uv
    // Same facet size as the seat lamps: 2.2 repeats over 0.272 m
    const repeat = ((top - bottom) / 0.272) * 2.2
    for (let i = 0; i < uv.count; i += 1) uv.setXY(i, uv.getX(i) * 0.8, uv.getY(i) * repeat)
    return geometry
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  useEffect(() => () => tube.dispose(), [tube])

  const width = WALL_GLOW.right - WALL_GLOW.left
  const height = WALL_GLOW.top - WALL_GLOW.bottom
  return bulkheads.map((wall) => (
    <group key={wall.name} position={wall.position} quaternion={wall.quaternion}>
      {[1, -1].map((side) => (
        <group key={side} scale={[side, 1, 1]}>
          {crystal && (
            <mesh
              geometry={tube}
              material={crystal}
              raycast={noRaycast}
              position={[WALL_LAMP.x, (WALL_LAMP.top + WALL_LAMP.bottom) / 2, WALL_LAMP.z]}
            />
          )}
          <mesh
            raycast={noRaycast}
            renderOrder={1}
            position={[WALL_GLOW.left + width / 2, WALL_GLOW.bottom + height / 2, WALL_GLOW.z]}
          >
            <planeGeometry args={[width, height]} />
            <meshBasicMaterial
              map={texture}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  ))
}

export function BusinessStudioCabin({
  modelUrl,
  rotationY,
  bookedSeatIds,
  selectedSeats,
  inspectedSeatId,
  seatPoses,
  onInspectSeat,
}: BusinessStudioCabinProps) {
  const { scene } = useGLTF(modelUrl, DRACO_DECODER_PATH)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const model = useMemo(() => getStudioModel(scene), [scene])

  useEffect(() => {
    paintSeats(model, { selectedSeats, bookedSeatIds, inspectedSeatId, hoveredId })
  }, [model, selectedSeats, bookedSeatIds, inspectedSeatId, hoveredId])

  useFrame((_, delta) => animateSeats(model, seatPoses, Math.min(delta, 0.05)))

  return (
    <group rotation={[0, rotationY, 0]}>
      <primitive object={scene} />
      <LampGlow seats={model.seats} activeSeatId={inspectedSeatId} />
      <WallLamps bulkheads={model.bulkheads} crystal={model.crystal} />
      {model.seats.map((seat) => {
        const side = seat.root.userData.mesh_side === 'M' ? -1 : 1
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
            position={seat.root.position}
            quaternion={seat.root.quaternion}
          >
            <mesh {...handlers} position={[0.55 * side, 0.6, -0.4]}>
              <boxGeometry args={[1.08, 1.2, 0.78]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
            </mesh>
            <mesh {...handlers} position={[0.28 * side, 0.33, -1.3]}>
              <boxGeometry args={[0.54, 0.66, 1.0]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}

/** Natural window-lit Business Studio lighting with soft cast shadows and clean ambient contrast. */
export function BusinessStudioLighting() {
  const sunTarget = useMemo(() => new THREE.Object3D(), [])

  return (
    <>
      <primitive object={sunTarget} position={[0, 0.35, 6.5]} />
      <directionalLight
        target={sunTarget}
        position={[-16, 4.4, 6.5]}
        color="#fff2dc"
        intensity={2.05}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-camera-near={1}
        shadow-camera-far={30}
        shadow-bias={-0.0005}
        shadow-normalBias={0.03}
        shadow-radius={3}
      />
      <Environment key="env-business-studio-v4" resolution={512} frames={1}>
        <color attach="background" args={['#4a4033']} />
        {/* Restrained ceiling cove lights preserving bin & ceiling shadow depth */}
        <Lightformer intensity={2.4} color="#fff0d6" position={[-2.6, 3.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.45, 14, 1]} />
        <Lightformer intensity={2.4} color="#fff0d6" position={[2.6, 3.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.45, 14, 1]} />
        <Lightformer intensity={1.9} color="#ffe4bd" position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[2.0, 14, 1]} />
        {/* Asymmetric left window daylight fill vs gentle right wall bounce */}
        <Lightformer intensity={2.5} color="#eef5ff" position={[-6, 1.4, 0]} rotation={[0, Math.PI / 2, 0]} scale={[14, 2.0, 1]} />
        <Lightformer intensity={0.7} color="#c4ae91" position={[6, 1.4, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[14, 1.8, 1]} />
        {/* Subtle bulkhead & dark carpet ground */}
        <Lightformer intensity={1.1} color="#e5cfb0" position={[0, 1.6, 7]} rotation={[0, Math.PI, 0]} scale={[8, 1.5, 1]} />
        <Lightformer intensity={1.1} color="#e5cfb0" position={[0, 1.6, -7]} scale={[8, 1.5, 1]} />
        <Lightformer intensity={1.35} color="#d4c0a2" position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[14, 14, 1]} />
      </Environment>
    </>
  )
}
