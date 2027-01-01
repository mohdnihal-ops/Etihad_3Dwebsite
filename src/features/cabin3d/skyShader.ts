import * as THREE from 'three'

/**
 * View-ray-traced high-altitude daylight sky, bright sunlit cloud sea,
 * soft solar bloom, and subtle upper window visor.
 */
export function createCabinWindowSkyMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: new THREE.Vector3(-0.85, 0.28, -0.44).normalize() },
    },
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPos.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 ray = normalize(vWorldPos - cameraPosition);
        float elev = ray.y;

        // Crisp, bright high-altitude daylight sky gradient with luminous window bloom
        vec3 zenithCol = vec3(0.42, 0.65, 0.90);
        vec3 midSkyCol = vec3(0.76, 0.88, 0.98);
        vec3 horizonCol = vec3(1.0, 1.0, 1.0);

        float skyT = clamp(elev * 2.1, 0.0, 1.0);
        vec3 skyCol = mix(horizonCol, midSkyCol, smoothstep(0.0, 0.48, skyT));
        skyCol = mix(skyCol, zenithCol, smoothstep(0.4, 1.0, skyT));

        // Clean bright daylight solar glow
        float sunDot = max(dot(ray, uSunDir), 0.0);
        skyCol += vec3(1.0, 1.0, 1.0) * pow(sunDot, 4.0) * 0.45;
        skyCol += vec3(1.0, 1.0, 1.0) * pow(sunDot, 28.0) * 0.85;
        skyCol += vec3(1.0, 1.0, 1.0) * smoothstep(0.992, 0.999, sunDot) * 1.4;

        // Soft wispy white cirrus clouds
        if (elev > -0.02) {
          vec2 skyUv = ray.xz / (abs(elev) + 0.22) * 1.4 + vec2(uTime * 0.008, -uTime * 0.005);
          float cirrus = smoothstep(0.46, 0.8, fbm(skyUv * 1.3));
          float cirrusFade = smoothstep(-0.02, 0.14, elev) * (1.0 - smoothstep(0.35, 0.85, elev));
          skyCol = mix(skyCol, vec3(0.97, 0.99, 1.0), cirrus * cirrusFade * 0.52);
        }

        // Bright sunlit cloud sea below cruising horizon
        if (elev < 0.04) {
          float planeT = -1.0 / min(elev - 0.055, -0.032);
          vec2 cloudUv = ray.xz * planeT * 0.34 + vec2(uTime * 0.012, uTime * 0.004);
          float n = fbm(cloudUv);
          float nDetail = fbm(cloudUv * 2.6 + 4.1);
          float density = smoothstep(0.3, 0.74, n * 0.78 + nDetail * 0.22);

          vec3 cloudShadow = vec3(0.76, 0.83, 0.91);
          vec3 cloudLit = vec3(0.98, 0.99, 1.0);
          vec3 cloudCol = mix(cloudShadow, cloudLit, smoothstep(0.24, 0.76, nDetail * 0.65 + sunDot * 0.35));

          float distHaze = exp(-planeT * 0.04);
          vec3 lowerCol = mix(horizonCol, cloudCol, density * distHaze);
          float blendBelow = smoothstep(0.04, -0.045, elev);
          skyCol = mix(skyCol, lowerCol, blendBelow);
        }

        // Bright atmospheric horizon bloom
        float horizonGlow = exp(-abs(elev) * 11.0);
        skyCol = mix(skyCol, vec3(0.98, 0.99, 1.0), horizonGlow * 0.38);

        // Subtle pulled-down upper window sunshade visor (top ~12%: y > 0.522)
        float shadeMask = smoothstep(0.518, 0.524, vWorldPos.y);
        if (shadeMask > 0.001) {
          float pleat = 0.5 + 0.5 * sin(vWorldPos.y * 280.0);
          float bottomRail = 1.0 - smoothstep(0.522, 0.533, vWorldPos.y);
          vec3 shadeCol = vec3(0.89, 0.91, 0.94) * (0.95 + 0.05 * pleat);
          shadeCol = mix(shadeCol, vec3(0.76, 0.79, 0.84), bottomRail * 0.55);
          skyCol = mix(skyCol, mix(skyCol, shadeCol, 0.82), shadeMask);
        }

        gl_FragColor = vec4(skyCol, 1.0);
      }
    `,
    toneMapped: false,
  })
}
