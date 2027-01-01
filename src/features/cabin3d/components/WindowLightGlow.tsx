import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { getRowZ } from '@/features/cabin3d/cabinLayout'
import type { HeroCabinClass } from '@/features/hero/data/seatHeroData'

interface WindowLightGlowProps {
  cabinClass: HeroCabinClass
}

const noRaycast = () => null

/**
 * Subtle warm-daylight shafts angling gently inward from the port-side oval windows,
 * reinforcing the real shadow-casting directional sun without hazing the cabin.
 */
export function WindowLightGlow({ cabinClass }: WindowLightGlowProps) {
  const rowZs = useMemo(() => {
    const count = cabinClass === 'economy' ? 18 : 8
    const zs: number[] = []
    for (let r = 1; r <= count; r += 1) {
      zs.push(getRowZ(r, cabinClass))
    }
    return zs
  }, [cabinClass])

  const glowMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          uColor: {
            value: new THREE.Color(cabinClass === 'business' ? '#fff1d9' : '#fff5e2'),
          },
          uStrength: {
            value: cabinClass === 'business' ? 0.048 : 0.088,
          },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uStrength;
          varying vec2 vUv;
          void main() {
            float across = smoothstep(0.0, 0.45, vUv.x) * (1.0 - smoothstep(0.55, 1.0, vUv.x));
            float along = pow(1.0 - vUv.y, 2.2) * smoothstep(0.0, 0.08, vUv.y);
            float alpha = across * along * uStrength;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
      }),
    [cabinClass],
  )

  useEffect(() => () => glowMaterial.dispose(), [glowMaterial])

  const isWide = cabinClass !== 'economy'
  const beamX = isWide ? -2.4 : -1.56
  const beamY = isWide ? 0.78 : 0.74

  return (
    <group>
      {rowZs.map((z, idx) => (
        <mesh
          key={`win-sun-${cabinClass}-${idx}`}
          raycast={noRaycast}
          position={[beamX, beamY, z]}
          rotation={[0.04, 0.1, 1.32]}
          material={glowMaterial}
        >
          <planeGeometry args={[isWide ? 0.46 : 0.38, isWide ? 1.45 : 1.25]} />
        </mesh>
      ))}
    </group>
  )
}
