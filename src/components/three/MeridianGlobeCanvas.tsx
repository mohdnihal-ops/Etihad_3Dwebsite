import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Line, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

interface HubCoordinate {
  code: string
  lat: number
  lon: number
}

const HUBS: HubCoordinate[] = [
  { code: 'JFK', lat: 40.6413, lon: -73.7781 },
  { code: 'LHR', lat: 51.47, lon: -0.4543 },
  { code: 'ZRH', lat: 47.4582, lon: 8.5555 },
  { code: 'DXB', lat: 25.2532, lon: 55.3657 },
  { code: 'SIN', lat: 1.3644, lon: 103.9915 },
  { code: 'HND', lat: 35.5494, lon: 139.7798 },
  { code: 'SFO', lat: 37.6213, lon: -122.379 },
]

const ROUTE_PAIRS: [string, string][] = [
  ['JFK', 'LHR'],
  ['LHR', 'ZRH'],
  ['ZRH', 'DXB'],
  ['DXB', 'SIN'],
  ['SIN', 'HND'],
  ['SFO', 'HND'],
  ['JFK', 'ZRH'],
]

const GLOBE_RADIUS = 1.9

function latLonToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  const x = -(radius * Math.sin(phi) * Math.cos(theta))
  const z = radius * Math.sin(phi) * Math.sin(theta)
  const y = radius * Math.cos(phi)
  return new THREE.Vector3(x, y, z)
}

function createFlightArcPoints(from: THREE.Vector3, to: THREE.Vector3): [number, number, number][] {
  const mid = from.clone().add(to).multiplyScalar(0.5)
  const distance = from.distanceTo(to)
  mid.normalize().multiplyScalar(GLOBE_RADIUS + Math.min(0.85, distance * 0.24))

  const curve = new THREE.QuadraticBezierCurve3(from, mid, to)
  return curve.getPoints(48).map((p) => [p.x, p.y, p.z])
}

function FlightPulse({ points, speed, offset }: { points: [number, number, number][]; speed: number; offset: number }) {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame(({ clock }) => {
    if (!meshRef.current || points.length === 0) return
    const t = (clock.getElapsedTime() * speed + offset) % 1
    const idx = Math.min(points.length - 1, Math.floor(t * (points.length - 1)))
    const [x, y, z] = points[idx]
    meshRef.current.position.set(x, y, z)
  })

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[0.032, 12, 12]} />
      <meshBasicMaterial color="#0071e3" />
    </mesh>
  )
}

function GlobeAssembly({ activeRouteIndex }: { activeRouteIndex: number }) {
  const rootRef = useRef<THREE.Group>(null)

  const hubVectors = useMemo(() => {
    const map = new Map<string, THREE.Vector3>()
    for (const hub of HUBS) {
      map.set(hub.code, latLonToVector3(hub.lat, hub.lon, GLOBE_RADIUS + 0.015))
    }
    return map
  }, [])

  const arcs = useMemo(() => {
    return ROUTE_PAIRS.map(([fromCode, toCode], idx) => {
      const from = hubVectors.get(fromCode)!
      const to = hubVectors.get(toCode)!
      return {
        key: `${fromCode}-${toCode}`,
        points: createFlightArcPoints(from, to),
        isHighlighted: idx === activeRouteIndex % ROUTE_PAIRS.length,
      }
    })
  }, [hubVectors, activeRouteIndex])

  useFrame((_, delta) => {
    if (!rootRef.current) return
    rootRef.current.rotation.y += delta * 0.075
  })

  return (
    <group ref={rootRef} rotation={[0.24, -0.85, 0]}>
      {/* Frosted Ceramic Core Sphere */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS, 64, 64]} />
        <meshPhysicalMaterial
          color="#f1f6fc"
          roughness={0.35}
          metalness={0.08}
          clearcoat={0.7}
          clearcoatRoughness={0.22}
        />
      </mesh>

      {/* Precision Latitude / Longitude Wireframe */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS + 0.006, 28, 18]} />
        <meshBasicMaterial
          color="#94a3b8"
          wireframe
          transparent
          opacity={0.18}
        />
      </mesh>

      {/* Subtle Atmospheric Rim Halo */}
      <mesh>
        <sphereGeometry args={[GLOBE_RADIUS + 0.14, 48, 48]} />
        <meshBasicMaterial
          color="#bfdbfe"
          transparent
          opacity={0.14}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Hub Beacons */}
      {HUBS.map((hub) => {
        const pos = hubVectors.get(hub.code)!
        return (
          <group key={hub.code} position={[pos.x, pos.y, pos.z]}>
            <mesh>
              <sphereGeometry args={[0.04, 16, 16]} />
              <meshBasicMaterial color="#0f172a" />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.075, 16, 16]} />
              <meshBasicMaterial color="#60a5fa" transparent opacity={0.35} />
            </mesh>
          </group>
        )
      })}

      {/* Geodesic Flight Arcs & Animated Aircraft Pulses */}
      {arcs.map((arc, idx) => (
        <group key={arc.key}>
          <Line
            points={arc.points}
            color={arc.isHighlighted ? '#0071e3' : '#64748b'}
            lineWidth={arc.isHighlighted ? 2.2 : 1}
            transparent
            opacity={arc.isHighlighted ? 0.92 : 0.34}
          />
          <FlightPulse
            points={arc.points}
            speed={0.14 + idx * 0.015}
            offset={idx * 0.19}
          />
        </group>
      ))}
    </group>
  )
}

export function MeridianGlobeCanvas({ activeRouteIndex = 0 }: { activeRouteIndex?: number }) {
  return (
    <div className="relative h-[380px] sm:h-[440px] w-full cursor-grab active:cursor-grabbing">
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.6, 5.1], fov: 38 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.35} />
        <directionalLight position={[5, 6, 5]} intensity={1.6} color="#ffffff" />
        <directionalLight position={[-4, -3, -4]} intensity={0.65} color="#93c5fd" />
        <GlobeAssembly activeRouteIndex={activeRouteIndex} />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          rotateSpeed={0.55}
          minPolarAngle={Math.PI * 0.25}
          maxPolarAngle={Math.PI * 0.72}
        />
      </Canvas>
    </div>
  )
}
