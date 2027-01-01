import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

interface AircraftCabin3DCanvasProps {
  activeSection: 1 | 2 | 3
}

function FuselageCrossSection({ activeSection }: { activeSection: 1 | 2 | 3 }) {
  const groupRef = useRef<THREE.Group>(null)

  const seatPositions = useMemo(() => {
    const positions: { x: number; z: number; isOccupied: boolean }[] = []
    const cols = activeSection === 1 ? 6 : 8
    const rows = activeSection === 1 ? [-0.52, -0.18, 0.18, 0.52] : [-0.62, -0.38, -0.14, 0.14, 0.38, 0.62]
    const xOffset = activeSection === 1 ? -1.4 : activeSection === 2 ? 0 : 1.4

    for (let c = 0; c < cols; c += 1) {
      for (let r = 0; r < rows.length; r += 1) {
        positions.push({
          x: xOffset + (c - (cols - 1) / 2) * 0.34,
          z: rows[r],
          isOccupied: (c + r) % 3 === 0,
        })
      }
    }
    return positions
  }, [activeSection])

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    groupRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.8) * 0.03
  })

  return (
    <group ref={groupRef}>
      {/* Brushed Ceramic Cabin Floor Deck */}
      <mesh position={[0, -0.38, 0]} receiveShadow>
        <boxGeometry args={[5.4, 0.08, 1.75]} />
        <meshPhysicalMaterial
          color="#f1f4f9"
          roughness={0.32}
          metalness={0.08}
          clearcoat={0.6}
        />
      </mesh>

      {/* Translucent Frosted Fuselage Shell Cutaway Ribs */}
      {[-2.2, -1.1, 0, 1.1, 2.2].map((x) => (
        <mesh key={x} position={[x, 0.15, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.92, 0.018, 16, 48, Math.PI]} />
          <meshStandardMaterial
            color="#cbd5e1"
            roughness={0.25}
            metalness={0.55}
            transparent
            opacity={0.75}
          />
        </mesh>
      ))}

      {/* Subtle Glass Fuselage Canopy */}
      <mesh position={[0, 0.15, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.92, 0.92, 5.2, 48, 1, true, 0, Math.PI]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.22}
          roughness={0.12}
          metalness={0.1}
          transmission={0.65}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Active Section Highlight Frame */}
      <mesh
        position={[
          activeSection === 1 ? -1.4 : activeSection === 2 ? 0 : 1.4,
          -0.33,
          0,
        ]}
      >
        <boxGeometry args={[2.15, 0.02, 1.62]} />
        <meshBasicMaterial color="#5b5bd6" transparent opacity={0.18} />
      </mesh>

      {/* Contoured 3D Cabin Seats */}
      {seatPositions.map((seat, idx) => (
        <group key={idx} position={[seat.x, -0.25, seat.z]}>
          <mesh castShadow>
            <boxGeometry args={[0.18, 0.08, 0.16]} />
            <meshStandardMaterial
              color={seat.isOccupied ? '#e2e8f0' : '#5b5bd6'}
              roughness={0.35}
              metalness={0.2}
            />
          </mesh>
          <mesh position={[-0.07, 0.11, 0]} rotation={[0, 0, 0.15]} castShadow>
            <boxGeometry args={[0.06, 0.22, 0.15]} />
            <meshStandardMaterial
              color={seat.isOccupied ? '#cbd5e1' : '#2A3945'}
              roughness={0.32}
              metalness={0.25}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function AircraftCabin3DCanvas({ activeSection }: AircraftCabin3DCanvasProps) {
  return (
    <div className="relative h-full w-full cursor-grab active:cursor-grabbing">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 1.9, 4.6], fov: 36 }}
        gl={{ alpha: true, antialias: true }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0)
        }}
      >
        <ambientLight intensity={1.15} />
        <directionalLight
          position={[4, 6, 4]}
          intensity={1.75}
          castShadow
          color="#ffffff"
        />
        <directionalLight position={[-4, 3, -3]} intensity={0.7} color="#c7d2fe" />
        <FuselageCrossSection activeSection={activeSection} />
        <ContactShadows
          position={[0, -0.65, 0]}
          opacity={0.32}
          scale={8}
          blur={2.4}
          far={3}
        />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI * 0.22}
          maxPolarAngle={Math.PI * 0.48}
        />
      </Canvas>
    </div>
  )
}
