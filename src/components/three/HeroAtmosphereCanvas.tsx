import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

function AtmosphericNodes() {
  const pointsRef = useRef<THREE.Points>(null)

  const positions = useMemo(() => {
    const count = 140
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      const idx = i * 3
      arr[idx] = (((i * 73) % 100) / 100 - 0.5) * 16
      arr[idx + 1] = (((i * 41) % 100) / 100 - 0.5) * 8
      arr[idx + 2] = (((i * 29) % 100) / 100 - 0.5) * 6 - 2
    }
    return arr
  }, [])

  useFrame(({ pointer }, delta) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y += delta * 0.015
    pointsRef.current.position.x = THREE.MathUtils.lerp(
      pointsRef.current.position.x,
      pointer.x * 0.35,
      0.04,
    )
    pointsRef.current.position.y = THREE.MathUtils.lerp(
      pointsRef.current.position.y,
      pointer.y * 0.2,
      0.04,
    )
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.045}
        color="#ffffff"
        transparent
        opacity={0.55}
        sizeAttenuation
      />
    </points>
  )
}

function OrbitalArcRings() {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(({ pointer }, delta) => {
    if (!groupRef.current) return
    groupRef.current.rotation.z += delta * 0.018
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      0.38 + pointer.y * 0.08,
      0.03,
    )
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      -0.25 + pointer.x * 0.1,
      0.03,
    )
  })

  return (
    <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.25}>
      <group ref={groupRef} position={[2.8, 0.4, -3.5]} rotation={[0.38, -0.25, 0]}>
        <mesh>
          <torusGeometry args={[3.4, 0.008, 16, 120]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.35} />
        </mesh>
        <mesh rotation={[0.45, 0.3, 0]}>
          <torusGeometry args={[4.2, 0.006, 16, 120]} />
          <meshBasicMaterial color="#bfdbfe" transparent opacity={0.28} />
        </mesh>
      </group>
    </Float>
  )
}

export function HeroAtmosphereCanvas() {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-[1] opacity-80"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 6], fov: 42 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      >
        <AtmosphericNodes />
        <OrbitalArcRings />
      </Canvas>
    </div>
  )
}
