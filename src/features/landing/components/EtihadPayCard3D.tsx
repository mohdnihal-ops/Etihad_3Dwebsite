import { Float, RoundedBox } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

export interface CardToneConfig {
  bodyHex: string
  accentHex: string
  label: string
}

interface RotatingSmartCardProps {
  tone: CardToneConfig
  pointer: { x: number; y: number }
}

function RotatingSmartCard({ tone, pointer }: RotatingSmartCardProps) {
  const groupRef = useRef<THREE.Group>(null)
  const targetColor = useRef(new THREE.Color(tone.bodyHex))
  const bodyMatRef = useRef<THREE.MeshPhysicalMaterial>(null)

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const t = state.clock.getElapsedTime()
    const targetRotY = -0.28 + pointer.x * 0.42 + Math.sin(t * 0.7) * 0.14
    const targetRotX = 0.16 - pointer.y * 0.28 + Math.cos(t * 0.55) * 0.06
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      Math.min(1, delta * 5.5),
    )
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      Math.min(1, delta * 5.5),
    )

    if (bodyMatRef.current) {
      targetColor.current.set(tone.bodyHex)
      bodyMatRef.current.color.lerp(targetColor.current, Math.min(1, delta * 4.5))
    }
  })

  return (
    <Float speed={1.8} rotationIntensity={0.14} floatIntensity={0.28}>
      <group ref={groupRef} scale={0.95}>
        {/* Primary Frosted Titanium-Glass Card Slab */}
        <RoundedBox args={[2.7, 1.7, 0.085]} radius={0.14} smoothness={6}>
          <meshPhysicalMaterial
            ref={bodyMatRef}
            color={tone.bodyHex}
            metalness={0.42}
            roughness={0.22}
            clearcoat={1}
            clearcoatRoughness={0.12}
            reflectivity={0.9}
          />
        </RoundedBox>

        {/* Translucent Ice-Glass Front Sheen Plane */}
        <RoundedBox
          args={[2.56, 1.56, 0.022]}
          radius={0.11}
          smoothness={4}
          position={[0, 0, 0.046]}
        >
          <meshPhysicalMaterial
            color="#e9eff6"
            transparent
            opacity={0.18}
            roughness={0.12}
            metalness={0.1}
            clearcoat={1}
          />
        </RoundedBox>

        {/* Brushed Champagne Gold EMV Chip */}
        <RoundedBox
          args={[0.42, 0.31, 0.025]}
          radius={0.04}
          smoothness={3}
          position={[-0.78, 0.14, 0.052]}
        >
          <meshStandardMaterial
            color="#d8b574"
            metalness={0.88}
            roughness={0.24}
          />
        </RoundedBox>

        {/* Geometric Etihad Gold Facet Strip */}
        <mesh position={[0.64, -0.44, 0.058]}>
          <boxGeometry args={[0.92, 0.1, 0.012]} />
          <meshStandardMaterial
            color={tone.accentHex}
            metalness={0.78}
            roughness={0.26}
          />
        </mesh>

        {/* Top-Right Contactless / Tap Beacon Ring */}
        <mesh position={[0.92, 0.44, 0.056]}>
          <torusGeometry args={[0.13, 0.016, 12, 32]} />
          <meshStandardMaterial
            color="#f2dec0"
            metalness={0.85}
            roughness={0.2}
          />
        </mesh>

        {/* Thin Gold Chamfer Border Frame */}
        <mesh position={[0, 0, -0.005]}>
          <torusGeometry args={[1.28, 0.012, 8, 48]} />
          <meshStandardMaterial
            color="#c59b5f"
            metalness={0.85}
            roughness={0.28}
            transparent
            opacity={0.35}
          />
        </mesh>
      </group>
    </Float>
  )
}

interface EtihadPayCard3DProps {
  tone: CardToneConfig
  pointer: { x: number; y: number }
}

export function EtihadPayCard3D({ tone, pointer }: EtihadPayCard3DProps) {
  return (
    <div
      className="relative h-[152px] w-full select-none"
      aria-label={`Interactive 3D ${tone.label} payment pass model`}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0.1, 4.3], fov: 34 }}
        gl={{ alpha: true, antialias: true }}
      >
        <ambientLight intensity={1.35} />
        <directionalLight position={[4, 5, 5]} intensity={1.9} color="#fff7ea" />
        <directionalLight position={[-4, -2, 3]} intensity={0.85} color="#c5d6ea" />
        <pointLight position={[0, 2, 3]} intensity={0.9} color="#ffffff" />
        <RotatingSmartCard tone={tone} pointer={pointer} />
      </Canvas>
      <span className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/75 backdrop-blur-md border border-white px-2.5 py-0.5 text-[10px] font-medium text-[#2A3945] shadow-sm">
        3D Pass · {tone.label}
      </span>
    </div>
  )
}
