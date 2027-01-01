import { useEffect, useMemo, useRef, useState } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { createCabinWindowSkyMaterial } from '@/features/cabin3d/skyShader'

interface AeroplaneGLBCabinProps {
  modelUrl: string
  rotationY?: number
  bookedSeatIds: Set<string>
  selectedSeats: string[]
  inspectedSeatId: string | null
  openFrontDoorway?: boolean
  openRearDoorway?: boolean
  onInspectSeat: (seatId: string) => void
}

type SeatVisualState = 'available' | 'hovered' | 'selected' | 'booked'

interface SeatMeshRecord {
  seatId: string
  meshes: {
    mesh: THREE.Mesh
    baseMaterials: THREE.Material[]
    isArray: boolean
  }[]
}

const SEAT_NAME_RE = /^(?:Seat_(\d{2})|(\d{1,2}))([A-F])$/

function parseSeatIdFromObject(obj: THREE.Object3D | null): string | null {
  let curr: THREE.Object3D | null = obj
  while (curr) {
    const match = curr.name.match(SEAT_NAME_RE)
    if (match) {
      const row = match[1] ?? match[2]
      return `${Number(row)}${match[3]}`
    }
    curr = curr.parent
  }
  return null
}

const MAX_SEAT_TEX_DIM = 1024

/**
 * Generates a fine, seamless tiled nappa leather micro-grain normal map (256x256 @ 8x8 repeat)
 * so close-up surfaces show crisp realistic calfskin pores instead of stretched 1:1 bumps.
 */
function createFineLeatherNormalMap(): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(size, size)
  const d = img.data

  const heights = new Float32Array(size * size)
  const hash = (x: number, y: number) => {
    const h = Math.sin(((x & 255) * 127.1 + (y & 255) * 311.7)) * 43758.5453
    return h - Math.floor(h)
  }

  // Smooth multi-scale cellular/pore heightfield (periodic mod 256 for seamless tiling)
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const fine = hash(x, y) * 0.45
      const pore =
        (hash(x >> 1, y >> 1) +
          hash((x + 1) >> 1, y >> 1) +
          hash(x >> 1, (y + 1) >> 1) +
          hash((x + 1) >> 1, (y + 1) >> 1)) *
        0.1375
      heights[y * size + x] = fine + pore
    }
  }

  const strength = 1.65
  for (let y = 0; y < size; y += 1) {
    const ym = (y - 1 + size) % size
    const yp = (y + 1) % size
    for (let x = 0; x < size; x += 1) {
      const xm = (x - 1 + size) % size
      const xp = (x + 1) % size
      const dx = (heights[y * size + xp] - heights[y * size + xm]) * strength
      const dy = (heights[yp * size + x] - heights[ym * size + x]) * strength
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1)
      const idx = (y * size + x) * 4
      d[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255)
      d[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255)
      d[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255)
      d[idx + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(8, 8)
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

function createToneAdjustedTexture(
  sourceTex: THREE.Texture | null,
  targetRgb: readonly [number, number, number],
  detailContrast = 0.85,
): THREE.Texture | null {
  const img = sourceTex?.image as
    | { width?: number; height?: number }
    | undefined
  if (!sourceTex || !img || !img.width || !img.height) return sourceTex

  const scale = Math.min(1, MAX_SEAT_TEX_DIM / Math.max(img.width, img.height))
  const w = Math.max(1, Math.round(img.width * scale))
  const h = Math.max(1, Math.round(img.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) return sourceTex

  ctx.drawImage(img as CanvasImageSource, 0, 0, w, h)
  const imgData = ctx.getImageData(0, 0, w, h)
  const d = imgData.data

  let sumLuma = 0
  const pixelCount = w * h
  for (let i = 0; i < d.length; i += 4) {
    sumLuma += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
  }
  const avgLuma = sumLuma / pixelCount

  const [tr, tg, tb] = targetRgb
  for (let i = 0; i < d.length; i += 4) {
    const luma = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]
    const delta = (luma - avgLuma) * detailContrast
    d[i] = Math.max(0, Math.min(255, Math.round(tr + delta)))
    d[i + 1] = Math.max(0, Math.min(255, Math.round(tg + delta)))
    d[i + 2] = Math.max(0, Math.min(255, Math.round(tb + delta)))
  }
  ctx.putImageData(imgData, 0, 0)

  const adjusted = new THREE.CanvasTexture(canvas)
  adjusted.flipY = sourceTex.flipY
  adjusted.colorSpace = sourceTex.colorSpace
  adjusted.wrapS = sourceTex.wrapS
  adjusted.wrapT = sourceTex.wrapT
  adjusted.repeat.copy(sourceTex.repeat)
  adjusted.offset.copy(sourceTex.offset)
  adjusted.anisotropy = sourceTex.anisotropy
  adjusted.needsUpdate = true
  return adjusted
}

const GLACIER_LEATHER_TONE: Record<SeatVisualState, readonly [number, number, number]> = {
  available: [62, 78, 96], // rich deep airline slate steel-blue leather
  hovered: [72, 90, 110],
  selected: [82, 102, 124], // refined subtle slate lift
  booked: [48, 59, 72], // deep muted charcoal-slate
}

const ARMREST_CHARCOAL_TONE: readonly [number, number, number] = [44, 48, 56]

function applyGlacierSatinLeather(
  mat: THREE.MeshStandardMaterial,
  sourceMap: THREE.Texture | null,
  targetRgb: readonly [number, number, number],
  leatherNormal: THREE.Texture | null,
  _leatherRoughness: THREE.Texture | null,
  detailContrast = 0.92,
) {
  mat.map = createToneAdjustedTexture(sourceMap, targetRgb, detailContrast)
  mat.color.set('#ffffff')
  if (leatherNormal) {
    mat.normalMap = leatherNormal
    mat.normalScale.set(0.24, 0.24)
  }
  mat.roughnessMap = null
  mat.roughness = 0.48
  mat.metalness = 0.02
  mat.envMapIntensity = 0.46
  if (mat instanceof THREE.MeshPhysicalMaterial) {
    mat.clearcoat = 0.06
    mat.clearcoatRoughness = 0.42
    mat.sheen = 0
  }
  mat.needsUpdate = true
}

function applyDarkArmrestSuede(
  mat: THREE.MeshStandardMaterial,
  sourceMap: THREE.Texture | null,
) {
  mat.map = createToneAdjustedTexture(sourceMap, ARMREST_CHARCOAL_TONE, 0.9)
  mat.color.set('#ffffff')
  mat.roughnessMap = null
  mat.roughness = 0.86
  mat.envMapIntensity = 0.38
  if (mat instanceof THREE.MeshPhysicalMaterial) {
    mat.clearcoat = 0
    mat.sheen = 0.14
    mat.sheenRoughness = 0.82
    mat.sheenColor.set('#6d7480')
  }
  mat.needsUpdate = true
}

/**
 * Welds coincident UV-split vertices to compute silky-smooth continuous normals across cushions,
 * ribs, and bolsters, and applies boundary-pinned Taubin smoothing to the contoured headrest.
 */
function refineSeatMeshGeometry(
  geo: THREE.BufferGeometry,
  sculptHeadrest: boolean,
  smoothSurface = true,
) {
  const pos = geo.getAttribute('position')
  const index = geo.getIndex()
  if (!pos) return

  // Build coincident vertex groups by position hash
  const keyToVerts = new Map<string, number[]>()
  const vertToGroup = new Int32Array(pos.count)
  const groupPos: [number, number, number][] = []

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const key = `${Math.round(x * 1e4)},${Math.round(y * 1e4)},${Math.round(z * 1e4)}`
    let list = keyToVerts.get(key)
    if (!list) {
      list = []
      keyToVerts.set(key, list)
      groupPos.push([x, y, z])
    }
    list.push(i)
    vertToGroup[i] = groupPos.length - 1
  }

  const groupCount = groupPos.length

  if (sculptHeadrest) {
    // Smooth, pinch-free ergonomic headrest height trim & gentle pillow tuck
    for (let g = 0; g < groupCount; g += 1) {
      const [x, y, z] = groupPos[g]
      if (y <= 0.74) continue

      const dy = y - 0.74
      const t = Math.min(1, dy / 0.24)
      const smoothT = t * t * (3 - 2 * t)
      const cornerDrop = 0.018 * Math.pow(Math.min(1, Math.abs(x) / 0.24), 2.0) * smoothT
      const nextY = 0.74 + dy * 0.82 - cornerDrop

      let nextZ = z
      if (z < 0.155) {
        const blend = Math.min(1, Math.max(0, (y - 0.76) / 0.12))
        nextZ = z + (0.155 - z) * 0.28 * blend
      }
      groupPos[g] = [x, nextY, nextZ]
    }

    // Boundary-pinned Taubin smoothing (lambda=+0.45, mu=-0.46) inside the headrest region
    if (smoothSurface && index) {
      const adj: Set<number>[] = Array.from({ length: groupCount }, () => new Set<number>())
      const edgeCount = new Map<string, number>()

      const addEdge = (a: number, b: number) => {
        if (a === b) return
        adj[a].add(b)
        adj[b].add(a)
        const key = a < b ? `${a}:${b}` : `${b}:${a}`
        edgeCount.set(key, (edgeCount.get(key) ?? 0) + 1)
      }

      for (let i = 0; i < index.count; i += 3) {
        const ga = vertToGroup[index.getX(i)]
        const gb = vertToGroup[index.getX(i + 1)]
        const gc = vertToGroup[index.getX(i + 2)]
        addEdge(ga, gb)
        addEdge(gb, gc)
        addEdge(gc, ga)
      }

      const pinned = new Uint8Array(groupCount)
      for (let g = 0; g < groupCount; g += 1) {
        if (groupPos[g][1] <= 0.75) pinned[g] = 1
      }
      for (const [edgeKey, count] of edgeCount.entries()) {
        if (count === 1) {
          const [aStr, bStr] = edgeKey.split(':')
          pinned[Number(aStr)] = 1
          pinned[Number(bStr)] = 1
        }
      }

      const runSmoothStep = (factor: number) => {
        const next: [number, number, number][] = groupPos.map((p) => [p[0], p[1], p[2]])
        for (let g = 0; g < groupCount; g += 1) {
          if (pinned[g] || adj[g].size === 0) continue
          let ax = 0
          let ay = 0
          let az = 0
          for (const nb of adj[g]) {
            ax += groupPos[nb][0]
            ay += groupPos[nb][1]
            az += groupPos[nb][2]
          }
          const inv = 1 / adj[g].size
          const [cx, cy, cz] = groupPos[g]
          next[g] = [
            cx + (ax * inv - cx) * factor,
            cy + (ay * inv - cy) * factor,
            cz + (az * inv - cz) * factor,
          ]
        }
        for (let g = 0; g < groupCount; g += 1) {
          groupPos[g] = next[g]
        }
      }

      runSmoothStep(0.45)
      runSmoothStep(-0.46)
      runSmoothStep(0.45)
      runSmoothStep(-0.46)
    }

    for (let i = 0; i < pos.count; i += 1) {
      const [gx, gy, gz] = groupPos[vertToGroup[i]]
      pos.setXYZ(i, gx, gy, gz)
    }
    pos.needsUpdate = true
  }

  // Recompute smooth vertex normals and weld across coincident UV seam vertices
  geo.computeVertexNormals()
  const norm = geo.getAttribute('normal')
  if (smoothSurface && norm) {
    const groupNormals = Array.from({ length: groupCount }, () => new THREE.Vector3())
    for (let i = 0; i < pos.count; i += 1) {
      const g = vertToGroup[i]
      groupNormals[g].x += norm.getX(i)
      groupNormals[g].y += norm.getY(i)
      groupNormals[g].z += norm.getZ(i)
    }
    for (let g = 0; g < groupCount; g += 1) {
      if (groupNormals[g].lengthSq() > 1e-8) {
        groupNormals[g].normalize()
      }
    }
    const localN = new THREE.Vector3()
    for (let i = 0; i < pos.count; i += 1) {
      const avg = groupNormals[vertToGroup[i]]
      localN.set(norm.getX(i), norm.getY(i), norm.getZ(i))
      if (localN.dot(avg) > 0.35) {
        norm.setXYZ(i, avg.x, avg.y, avg.z)
      }
    }
    norm.needsUpdate = true
  }

  geo.computeBoundingBox()
  geo.computeBoundingSphere()
}

function createMaterialVariant(
  baseMat: THREE.Material,
  variant: SeatVisualState,
  sourceNavyMap: THREE.Texture | null,
  sourcePearlMap: THREE.Texture | null,
  sourcePillowMap: THREE.Texture | null,
  leatherNormal: THREE.Texture | null,
  leatherRoughness: THREE.Texture | null,
): THREE.Material {
  if (variant === 'available' || baseMat.name === 'M_IFE_Screen') return baseMat
  const cloned = baseMat.clone()

  if (cloned instanceof THREE.MeshStandardMaterial) {
    const isPEMat =
      baseMat.name === 'M_Seat_Leather_Navy' ||
      baseMat.name === 'M_Seat_Leather_Pearl' ||
      baseMat.name === 'M_Seat_Pillow_Ivory'

    if (isPEMat) {
      const sourceMap =
        baseMat.name === 'M_Seat_Leather_Navy'
          ? sourceNavyMap
          : baseMat.name === 'M_Seat_Leather_Pearl'
            ? sourcePearlMap
            : sourcePillowMap

      applyGlacierSatinLeather(
        cloned,
        sourceMap,
        GLACIER_LEATHER_TONE[variant],
        leatherNormal,
        leatherRoughness,
        variant === 'booked' ? 0.75 : 0.9,
      )
      if (variant === 'selected') {
        cloned.emissive.set('#1f3244')
        cloned.emissiveIntensity = 0.06
      } else if (variant === 'hovered') {
        cloned.emissive.set('#1a2a38')
        cloned.emissiveIntensity = 0.04
      }
      return cloned
    }

    const isFabric = baseMat.name.includes('Fabric')
    if (variant === 'hovered') {
      cloned.color.multiply(new THREE.Color('#eef4ff'))
      cloned.emissive.set('#2c486e')
      cloned.emissiveIntensity = isFabric ? 0.08 : 0.04
    } else if (variant === 'selected') {
      cloned.color.multiply(new THREE.Color('#cfe0fa'))
      cloned.emissive.set('#3b6199')
      cloned.emissiveIntensity = isFabric ? 0.16 : 0.08
    } else if (variant === 'booked') {
      cloned.color.multiply(new THREE.Color('#9aa2b0'))
      cloned.emissive.set('#000000')
      cloned.emissiveIntensity = 0
    }
  }
  return cloned
}

const TEXTURE_SLOTS = [
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'aoMap',
  'emissiveMap',
  'bumpMap',
  'clearcoatMap',
  'clearcoatNormalMap',
  'clearcoatRoughnessMap',
  'sheenColorMap',
  'sheenRoughnessMap',
] as const

function remapUv4ToUv3(root: THREE.Object3D) {
  const fixedGeos = new Set<THREE.BufferGeometry>()
  const fixedMats = new Set<THREE.Material>()

  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return

    const geo = node.geometry
    if (geo && !fixedGeos.has(geo)) {
      fixedGeos.add(geo)
      const uv4 = geo.getAttribute('texcoord_4') ?? geo.getAttribute('uv4')
      if (uv4) {
        geo.setAttribute('uv3', uv4)
        geo.deleteAttribute('texcoord_4')
        geo.deleteAttribute('uv4')
      }
    }

    const mats = Array.isArray(node.material) ? node.material : [node.material]
    for (const mat of mats) {
      if (!mat || fixedMats.has(mat)) continue
      fixedMats.add(mat)
      let touched = false
      const record = mat as unknown as Record<string, unknown>
      for (const slot of TEXTURE_SLOTS) {
        const tex = record[slot]
        if (tex instanceof THREE.Texture && tex.channel >= 4) {
          tex.channel = 3
          tex.needsUpdate = true
          touched = true
        }
      }
      if (touched) {
        mat.needsUpdate = true
      }
    }
  })
}

function customizeCabinMaterial(
  mat: THREE.Material,
  skyMat: THREE.ShaderMaterial,
  leatherNormal: THREE.Texture | null,
  leatherRoughness: THREE.Texture | null,
): THREE.Material {
  if (mat.name === 'Window_Sky_View_GLB') return skyMat

  if (mat.name === 'Window_Inner_Glass_GLB' && mat instanceof THREE.MeshStandardMaterial) {
    const glass = mat.clone()
    glass.depthWrite = false
    glass.opacity = 0.08
    glass.roughness = 0.06
    return glass
  }

  if (mat.name === 'Cabin_Ceiling_GLB' && mat instanceof THREE.MeshStandardMaterial) {
    const ceiling = mat.clone()
    ceiling.color.set('#f5f7fb')
    ceiling.emissive.set('#e8eef7')
    ceiling.emissiveIntensity = 0.22
    return ceiling
  }

  if (mat.name === 'Galley_Light' && mat instanceof THREE.MeshStandardMaterial) {
    const galley = mat.clone()
    galley.color.set('#dfe5ee')
    galley.emissive.set('#dbe2ec')
    galley.emissiveIntensity = 0.18
    return galley
  }

  // Premium Economy ceiling light panels: unlit warm-taupe smoked mirror glass
  if (mat.name === 'M_Light_Panel_Warm') {
    return new THREE.MeshPhysicalMaterial({
      name: 'M_Light_Panel_Off_Glass',
      color: new THREE.Color('#a8a095'),
      emissive: new THREE.Color('#000000'),
      emissiveIntensity: 0,
      metalness: 0.6,
      roughness: 0.045,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      ior: 1.54,
      reflectivity: 1.0,
      envMapIntensity: 2.8,
    })
  }

  if (mat.name === 'M_Light_Cove_Blue' && mat instanceof THREE.MeshStandardMaterial) {
    const cove = mat.clone()
    cove.color.set('#e6edf7')
    cove.emissive.set('#dce6f4')
    cove.emissiveIntensity = 0.45
    return cove
  }

  if (mat.name === 'M_Light_Sign' && mat instanceof THREE.MeshStandardMaterial) {
    const sign = mat.clone()
    sign.emissiveIntensity = 0.14
    sign.roughness = 0.18
    return sign
  }

  if (mat.name === 'M_Cabin_Wall_Linen' && mat instanceof THREE.MeshStandardMaterial) {
    const wall = mat.clone()
    wall.color.set('#e8ecf2')
    wall.envMapIntensity = 0.45
    return wall
  }

  if (mat.name === 'M_Cabin_Bin_Gloss' && mat instanceof THREE.MeshPhysicalMaterial) {
    const bin = mat.clone()
    bin.color.set('#e8ecf2')
    bin.clearcoat = 0.25
    bin.envMapIntensity = 0.55
    return bin
  }

  if (mat.name === 'M_Cabin_Ceiling_Glazed' && mat instanceof THREE.MeshPhysicalMaterial) {
    const ceiling = mat.clone()
    ceiling.clearcoat = 0.05
    ceiling.clearcoatRoughness = 0.45
    ceiling.roughness = 0.62
    ceiling.envMapIntensity = 0.65
    return ceiling
  }

  if (mat.name === 'M_Plastic_VertexColor' && mat instanceof THREE.MeshStandardMaterial) {
    const polymer = mat.clone()
    polymer.roughness = 0.42
    polymer.envMapIntensity = 0.5
    if (polymer instanceof THREE.MeshPhysicalMaterial) {
      polymer.clearcoat = 0.08
      polymer.clearcoatRoughness = 0.36
    }
    return polymer
  }

  if (mat.name === 'M_Metal_Chrome' && mat instanceof THREE.MeshStandardMaterial) {
    const chrome = mat.clone()
    chrome.metalness = 0.94
    chrome.roughness = 0.14
    chrome.envMapIntensity = 0.95
    return chrome
  }

  if (mat.name === 'M_Metal_Aluminium' && mat instanceof THREE.MeshStandardMaterial) {
    const alu = mat.clone()
    alu.metalness = 0.85
    alu.roughness = 0.28
    alu.envMapIntensity = 0.78
    return alu
  }

  // Unified glacier slate-blue satin leather across all Premium Economy seat covers & headrest cushions
  if (
    (mat.name === 'M_Seat_Leather_Navy' ||
      mat.name === 'M_Seat_Leather_Pearl' ||
      mat.name === 'M_Seat_Pillow_Ivory') &&
    mat instanceof THREE.MeshStandardMaterial
  ) {
    const leather = mat.clone()
    applyGlacierSatinLeather(
      leather,
      mat.map,
      GLACIER_LEATHER_TONE.available,
      leatherNormal,
      leatherRoughness,
      0.92,
    )
    return leather
  }

  return mat
}

function createBulkheadDoorwayCutoutMaterial(
  baseMat: THREE.Material,
): THREE.Material {
  if (!(baseMat instanceof THREE.MeshStandardMaterial)) return baseMat
  const mat = baseMat.clone()
  mat.side = THREE.DoubleSide
  mat.customProgramCacheKey = () => 'economy-bulkhead-doorway-cutout'
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBulkheadLocalPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBulkheadLocalPos = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBulkheadLocalPos;')
      .replace(
        '#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\nif (vBulkheadLocalPos.x > 9.68 && abs(vBulkheadLocalPos.z) < 0.448 && vBulkheadLocalPos.y < 1.305) discard;',
      )
  }
  return mat
}

export function AeroplaneGLBCabin({
  modelUrl,
  rotationY = Math.PI / 2,
  bookedSeatIds,
  selectedSeats,
  inspectedSeatId,
  openFrontDoorway = false,
  openRearDoorway = false,
  onInspectSeat,
}: AeroplaneGLBCabinProps) {
  const { scene } = useGLTF(modelUrl)
  const [hoveredSeatId, setHoveredSeatId] = useState<string | null>(null)

  // Clone the loaded GLB scene graph once, remap uv4->uv3, apply sky shader to windows, and catalog Seat_XXY nodes
  const { cabinScene, seatRecords, materialCache, skyMaterial } = useMemo(() => {
    const clonedScene = scene.clone(true)
    remapUv4ToUv3(clonedScene)
    const skyMat = createCabinWindowSkyMaterial()
    const fineLeatherNormal = createFineLeatherNormalMap()
    const records = new Map<string, SeatMeshRecord>()
    const cache = new Map<THREE.Material, Record<SeatVisualState, THREE.Material>>()
    const customMatCache = new Map<THREE.Material, THREE.Material>()
    const refinedGeoMap = new Map<THREE.BufferGeometry, THREE.BufferGeometry>()
    let darkArmrestMat: THREE.Material | null = null
    let sourceNavyMap: THREE.Texture | null = null
    let sourcePearlMap: THREE.Texture | null = null
    let sourcePillowMap: THREE.Texture | null = null
    const leatherNormal: THREE.Texture = fineLeatherNormal
    let leatherRoughness: THREE.Texture | null = null

    clonedScene.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        const mats = Array.isArray(node.material) ? node.material : [node.material]
        for (const m of mats) {
          if (m?.name === 'M_Seat_Leather_Navy' && m instanceof THREE.MeshStandardMaterial) {
            if (m.map) sourceNavyMap = m.map
            if (m.roughnessMap) leatherRoughness = m.roughnessMap
          }
          if (m?.name === 'M_Seat_Leather_Pearl' && m instanceof THREE.MeshStandardMaterial && m.map) {
            sourcePearlMap = m.map
          }
          if (m?.name === 'M_Seat_Pillow_Ivory' && m instanceof THREE.MeshStandardMaterial && m.map) {
            sourcePillowMap = m.map
          }
        }
      }
    })

    const getCustomized = (mat: THREE.Material) => {
      let customized = customMatCache.get(mat)
      if (!customized) {
        customized = customizeCabinMaterial(mat, skyMat, leatherNormal, leatherRoughness)
        customMatCache.set(mat, customized)
      }
      return customized
    }

    const getVariants = (mat: THREE.Material) => {
      let entry = cache.get(mat)
      if (!entry) {
        entry = {
          available: mat,
          hovered: createMaterialVariant(
            mat,
            'hovered',
            sourceNavyMap,
            sourcePearlMap,
            sourcePillowMap,
            leatherNormal,
            leatherRoughness,
          ),
          selected: createMaterialVariant(
            mat,
            'selected',
            sourceNavyMap,
            sourcePearlMap,
            sourcePillowMap,
            leatherNormal,
            leatherRoughness,
          ),
          booked: createMaterialVariant(
            mat,
            'booked',
            sourceNavyMap,
            sourcePearlMap,
            sourcePillowMap,
            leatherNormal,
            leatherRoughness,
          ),
        }
        cache.set(mat, entry)
      }
      return entry
    }

    // Pass 1: Customize materials, shadow flags, doorway openings, and backrest/headrest geometry across all meshes
    clonedScene.traverse((node) => {
      if (
        openFrontDoorway &&
        (node.name === 'Fuselage' || node.name === 'Windows_Doors_Livery')
      ) {
        node.visible = false
      }

      if (openRearDoorway && node.name === 'Cabin_BulkheadDoor_Rear') {
        node.visible = false
      }

      if (node instanceof THREE.Mesh) {
        const isExteriorOrShell =
          node.name.includes('Fuselage') ||
          node.name.includes('Windows_Doors') ||
          node.name.includes('Engine') ||
          node.name.includes('Wing') ||
          node.name.includes('Tail') ||
          node.name.includes('Cabin_Sidewall') ||
          node.name.includes('Cabin_Windows') ||
          node.name.includes('Cabin_Ceiling') ||
          node.name.includes('Cabin_Bulkhead') ||
          node.name.includes('Cabin_Exits_Doors') ||
          node.name.includes('Cabin_Floor') ||
          node.name.includes('Cabin_PSU') ||
          node.name.includes('Bin_')

        const matList = Array.isArray(node.material)
          ? node.material
          : [node.material]
        const hasSkyOrGlassMat = matList.some(
          (m) =>
            m?.name === 'Window_Sky_View_GLB' ||
            m?.name === 'Window_Inner_Glass_GLB' ||
            m?.name === 'Window_Glass_Ext',
        )

        // Allow exterior sunlight to pass through Economy cutouts without occluding PE enclosed walls
        node.castShadow = !isExteriorOrShell && !hasSkyOrGlassMat
        node.receiveShadow = !hasSkyOrGlassMat

        const isBulkheadNode =
          openFrontDoorway &&
          (node.name.includes('Cabin_Bulkheads') ||
            Boolean(node.parent?.name.includes('Cabin_Bulkheads')))

        const isFrameNode =
          node.name.includes('Frame') || Boolean(node.parent?.name.includes('Frame'))

        const isBackrestChild =
          /^\d{1,2}[A-F]_Backrest$/.test(node.name) ||
          Boolean(node.parent && /^\d{1,2}[A-F]_Backrest$/.test(node.parent.name))

        const isSeatUpholstery = matList.some(
          (m) =>
            m?.name === 'M_Seat_Leather_Navy' ||
            m?.name === 'M_Seat_Leather_Pearl' ||
            m?.name === 'M_Seat_Pillow_Ivory',
        )

        if ((isSeatUpholstery || isBackrestChild) && node.geometry) {
          let refined = refinedGeoMap.get(node.geometry)
          if (!refined) {
            const nextGeo = node.geometry.clone()
            refineSeatMeshGeometry(nextGeo, isBackrestChild, isSeatUpholstery)
            refinedGeoMap.set(node.geometry, nextGeo)
            refined = nextGeo
          }
          node.geometry = refined
        }

        const processMat = (m: THREE.Material) => {
          if (isBulkheadNode && m.name === 'Galley_Light') {
            return new THREE.MeshBasicMaterial({ visible: false })
          }
          if (isBulkheadNode && m.name === 'Cabin_Wall_Panel_GLB') {
            return createBulkheadDoorwayCutoutMaterial(m)
          }
          if (
            isFrameNode &&
            m.name === 'M_Seat_Leather_Navy' &&
            m instanceof THREE.MeshStandardMaterial
          ) {
            if (!darkArmrestMat) {
              const arm = m.clone()
              applyDarkArmrestSuede(arm, m.map)
              darkArmrestMat = arm
            }
            return darkArmrestMat
          }
          return getCustomized(m)
        }

        if (Array.isArray(node.material)) {
          node.material = node.material.map(processMat)
        } else if (node.material) {
          node.material = processMat(node.material)
        }
      }

      if (/^\d{1,2}[A-F]_Backrest$/.test(node.name)) {
        node.scale.y *= 0.88
      }
    })

    // Pass 2: Catalog seat meshes and state variants after all child materials are customized
    clonedScene.traverse((node) => {
      const match = node.name.match(SEAT_NAME_RE)
      if (!match) return
      const seatId = `${Number(match[1] ?? match[2])}${match[3]}`

      const meshes: SeatMeshRecord['meshes'] = []
      node.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const isArray = Array.isArray(child.material)
          const baseMaterials = isArray
            ? [...(child.material as THREE.Material[])]
            : [child.material as THREE.Material]
          for (const mat of baseMaterials) {
            getVariants(mat)
          }
          meshes.push({ mesh: child, baseMaterials, isArray })
        }
      })

      records.set(seatId, { seatId, meshes })
    })

    return {
      cabinScene: clonedScene,
      seatRecords: records,
      materialCache: cache,
      skyMaterial: skyMat,
    }
  }, [scene, openFrontDoorway, openRearDoorway])

  const skyMatRef = useRef<THREE.ShaderMaterial | null>(null)

  useEffect(() => {
    skyMatRef.current = skyMaterial
  }, [skyMaterial])

  useFrame(({ clock }) => {
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTime.value = clock.getElapsedTime()
    }
  })

  // Apply availability, selection, and hover material variants per individual seat
  useEffect(() => {
    const selectedSet = new Set(selectedSeats)

    for (const [seatId, record] of seatRecords.entries()) {
      let state: SeatVisualState = 'available'
      if (bookedSeatIds.has(seatId)) {
        state = 'booked'
      } else if (selectedSet.has(seatId)) {
        state = 'selected'
      } else if (seatId === hoveredSeatId || seatId === inspectedSeatId) {
        state = 'hovered'
      }

      for (const item of record.meshes) {
        const nextMats = item.baseMaterials.map(
          (base) => materialCache.get(base)?.[state] ?? base,
        )
        item.mesh.material = item.isArray ? nextMats : nextMats[0]
      }
    }
  }, [
    seatRecords,
    materialCache,
    bookedSeatIds,
    selectedSeats,
    hoveredSeatId,
    inspectedSeatId,
  ])

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto'
    }
  }, [])

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    const seatId = parseSeatIdFromObject(e.object)
    if (!seatId) {
      if (hoveredSeatId !== null) {
        setHoveredSeatId(null)
        document.body.style.cursor = 'auto'
      }
      return
    }
    e.stopPropagation()
    if (bookedSeatIds.has(seatId)) {
      if (hoveredSeatId !== null) setHoveredSeatId(null)
      document.body.style.cursor = 'not-allowed'
    } else {
      if (hoveredSeatId !== seatId) setHoveredSeatId(seatId)
      document.body.style.cursor = 'pointer'
    }
  }

  const handlePointerOut = () => {
    setHoveredSeatId(null)
    document.body.style.cursor = 'auto'
  }

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    const seatId = parseSeatIdFromObject(e.object)
    if (!seatId) return
    e.stopPropagation()
    if (!bookedSeatIds.has(seatId)) {
      onInspectSeat(seatId)
    }
  }

  return (
    <group>
      <group rotation={[0, rotationY, 0]}>
        <primitive
          object={cabinScene}
          onPointerMove={handlePointerMove}
          onPointerOut={handlePointerOut}
          onClick={handleClick}
        />
      </group>
    </group>
  )
}
