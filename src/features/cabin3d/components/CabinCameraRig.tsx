import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import {
  SECTION_START_Z,
  type CabinLayoutConfig,
  type SeatFocusView,
} from '@/features/cabin3d/cabinLayout'

interface CabinCameraRigProps {
  activeSection: 1 | 2 | 3
  snapKey: string
  layoutConfig: CabinLayoutConfig
  walkSignal: number
  walkDirection: -1 | 0 | 1
  focusTarget: [number, number, number] | null
  seatedPosition: [number, number, number] | null
  /** Direction the inspected seat faces: 0 = forward, PI = aft */
  seatYaw: number
  /** Resting look angle for the current seat position */
  seatedPitch: number
  /** Overrides the layout's default framing of the inspected seat */
  focusView?: SeatFocusView
}

/** Keep X inside the nearest walkable aisle. */
function clampToAisle(x: number, layout: CabinLayoutConfig) {
  const centre = (layout.aisleCenters ?? [0]).reduce((best, c) =>
    Math.abs(c - x) < Math.abs(best - x) ? c : best,
  )
  return THREE.MathUtils.clamp(
    x,
    centre - layout.aisleHalfWidth,
    centre + layout.aisleHalfWidth,
  )
}

/** Same heading as yaw, but on the turn closest to reference so the camera never spins the long way round. */
function nearestYaw(yaw: number, reference: number) {
  const turn = Math.PI * 2
  return yaw + Math.round((reference - yaw) / turn) * turn
}

function computeStartPose(section: 1 | 2 | 3, layoutConfig: CabinLayoutConfig) {
  const start = layoutConfig.startPose
  return start
    ? { pos: new THREE.Vector3(...start.position), yaw: start.yaw, pitch: start.pitch }
    : {
        pos: new THREE.Vector3(0, layoutConfig.eyeHeight, SECTION_START_Z[section]),
        yaw: 0,
        pitch: -0.14,
      }
}

function computeSeatCameraPose(
  focusTarget: [number, number, number],
  layoutConfig: CabinLayoutConfig,
  seatYaw: number,
  focusView?: SeatFocusView,
) {
  const [sx, , sz] = focusTarget
  const aisleZ = THREE.MathUtils.clamp(
    sz +
      (focusView?.zOffset ?? layoutConfig.focusCameraZOffset) * Math.cos(seatYaw),
    layoutConfig.zMin,
    layoutConfig.zMax,
  )
  const aisleX = layoutConfig.aisleCenters
    ? clampToAisle(sx > 0 ? 1.41 : -1.41, layoutConfig)
    : clampToAisle(sx > 0 ? -0.12 : 0.12, layoutConfig)
  const dx = sx - aisleX
  const dz = sz + (focusView?.aimZOffset ?? 0) * Math.cos(seatYaw) - aisleZ
  return {
    pos: new THREE.Vector3(
      aisleX,
      focusView?.eyeHeight ?? layoutConfig.eyeHeight,
      aisleZ,
    ),
    yaw: Math.atan2(-dx, -dz),
    pitch: focusView?.pitch ?? layoutConfig.focusCameraPitch,
  }
}

export function CabinCameraRig({
  activeSection,
  snapKey,
  layoutConfig,
  walkSignal,
  walkDirection,
  focusTarget,
  seatedPosition,
  seatYaw,
  seatedPitch,
  focusView,
}: CabinCameraRigProps) {
  const { camera, gl } = useThree()

  const initialPose = seatedPosition
    ? {
        pos: new THREE.Vector3(...seatedPosition),
        yaw: seatYaw,
        pitch: -0.05,
      }
    : focusTarget
      ? computeSeatCameraPose(focusTarget, layoutConfig, seatYaw, focusView)
      : computeStartPose(activeSection, layoutConfig)

  const targetPos = useRef(initialPose.pos.clone())
  const currentPos = useRef(initialPose.pos.clone())
  const targetYaw = useRef(initialPose.yaw)
  const targetPitch = useRef(initialPose.pitch)
  const currentYaw = useRef(initialPose.yaw)
  const currentPitch = useRef(initialPose.pitch)

  const seatedForwardYaw = useRef(seatYaw)
  const seatedDragBaseYaw = useRef(0)
  const seatedDragBasePitch = useRef(-0.05)
  const seatedHoverYaw = useRef(0)
  const seatedHoverPitch = useRef(0)

  const keysPressed = useRef<Set<string>>(new Set())
  const isDragging = useRef(false)
  const lastPointer = useRef({ x: 0, y: 0 })

  const initialFocusRef = useRef(focusTarget)
  const isFirstSectionEffect = useRef(true)
  const prevSnapKeyRef = useRef(snapKey)
  const seatedRef = useRef(seatedPosition)
  const layoutRef = useRef(layoutConfig)

  useEffect(() => {
    seatedRef.current = seatedPosition
  }, [seatedPosition])

  useEffect(() => {
    layoutRef.current = layoutConfig
  }, [layoutConfig])

  // Initialize camera at passenger eye level inside the cabin aisle (or facing 2D-selected seat)
  useEffect(() => {
    camera.position.copy(currentPos.current)
    const euler = new THREE.Euler(currentPitch.current, currentYaw.current, 0, 'YXZ')
    camera.quaternion.setFromEuler(euler)
  }, [camera])

  // Move along aisle when section tab changes (snap immediately when swapping GLB models)
  useEffect(() => {
    if (isFirstSectionEffect.current) {
      isFirstSectionEffect.current = false
      if (initialFocusRef.current) return
    }
    const modelChanged = prevSnapKeyRef.current !== snapKey
    prevSnapKeyRef.current = snapKey

    if (seatedRef.current) return
    const start = computeStartPose(activeSection, layoutConfig)
    targetPos.current.copy(start.pos)
    targetYaw.current = nearestYaw(start.yaw, currentYaw.current)
    targetPitch.current = start.pitch

    if (modelChanged) {
      currentPos.current.copy(targetPos.current)
      currentYaw.current = targetYaw.current
      currentPitch.current = targetPitch.current
    }
  }, [activeSection, snapKey, layoutConfig])

  // Step forward/back when HUD walk controls are clicked
  const lastWalkSignal = useRef(walkSignal)
  useEffect(() => {
    // Only a button press walks; a cabin change must not repeat the last step
    if (lastWalkSignal.current === walkSignal) return
    lastWalkSignal.current = walkSignal
    if (walkDirection === 0 || seatedRef.current) return
    const heading =
      layoutConfig.viewRelativeWalk && Math.cos(currentYaw.current) < 0 ? -1 : 1
    const nextZ = targetPos.current.z + walkDirection * heading * 1.9
    targetPos.current.x = clampToAisle(targetPos.current.x, layoutConfig)
    targetPos.current.y = layoutConfig.eyeHeight
    if (targetPitch.current < -0.6) targetPitch.current = -0.3
    targetPos.current.z = THREE.MathUtils.clamp(
      nextZ,
      layoutConfig.zMin,
      layoutConfig.zMax,
    )
  }, [walkSignal, walkDirection, layoutConfig])

  // Smoothly sit into a seat or return to standing in the aisle
  const prevSeatedRef = useRef<[number, number, number] | null>(seatedPosition)
  useEffect(() => {
    if (seatedPosition) {
      targetPos.current.set(...seatedPosition)
      seatedDragBaseYaw.current = 0
      seatedDragBasePitch.current = seatedPitch
      seatedHoverYaw.current = 0
      seatedHoverPitch.current = 0
      seatedForwardYaw.current = nearestYaw(seatYaw, currentYaw.current)
      targetYaw.current = seatedForwardYaw.current
      targetPitch.current = seatedPitch
    } else if (prevSeatedRef.current && focusTarget) {
      const pose = computeSeatCameraPose(focusTarget, layoutConfig, seatYaw, focusView)
      targetPos.current.copy(pose.pos)
      targetYaw.current = nearestYaw(pose.yaw, currentYaw.current)
      targetPitch.current = pose.pitch
    }
    prevSeatedRef.current = seatedPosition
  }, [seatedPosition, focusTarget, layoutConfig, seatYaw, seatedPitch, focusView])

  // Smoothly move in front of an inspected seat in the aisle and look toward its cushion
  useEffect(() => {
    if (!focusTarget || seatedRef.current) return
    const pose = computeSeatCameraPose(focusTarget, layoutConfig, seatYaw, focusView)
    targetPos.current.copy(pose.pos)
    targetYaw.current = nearestYaw(pose.yaw, currentYaw.current)
    targetPitch.current = pose.pitch
  }, [focusTarget, layoutConfig, seatYaw, focusView])

  // Pointer drag look + seated mouse-move head look + wheel aisle glide + keyboard WASD/arrows
  useEffect(() => {
    const domElement = gl.domElement

    const onPointerDown = (e: PointerEvent) => {
      isDragging.current = true
      lastPointer.current = { x: e.clientX, y: e.clientY }
    }

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging.current) {
        const dx = e.clientX - lastPointer.current.x
        const dy = e.clientY - lastPointer.current.y
        lastPointer.current = { x: e.clientX, y: e.clientY }

        if (seatedRef.current) {
          seatedDragBaseYaw.current = THREE.MathUtils.clamp(
            seatedDragBaseYaw.current - dx * 0.0042,
            -2.1,
            2.1,
          )
          seatedDragBasePitch.current = THREE.MathUtils.clamp(
            seatedDragBasePitch.current - dy * 0.0034,
            -0.62,
            0.58,
          )
          targetYaw.current = seatedForwardYaw.current + THREE.MathUtils.clamp(
            seatedDragBaseYaw.current + seatedHoverYaw.current,
            -2.25,
            2.25,
          )
          targetPitch.current = THREE.MathUtils.clamp(
            seatedDragBasePitch.current + seatedHoverPitch.current,
            -0.65,
            0.6,
          )
        } else {
          targetYaw.current -= dx * 0.0038
          targetPitch.current = THREE.MathUtils.clamp(
            targetPitch.current - dy * 0.0032,
            -0.72,
            0.52,
          )
        }
        return
      }

      // While seated in a seat, gently turn head side-to-side & up/down on mouse move over canvas
      if (seatedRef.current && e.target === domElement) {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2
        const ny = (e.clientY / window.innerHeight - 0.5) * 2
        seatedHoverYaw.current = -nx * 1.25
        seatedHoverPitch.current = -ny * 0.36
        targetYaw.current = seatedForwardYaw.current + THREE.MathUtils.clamp(
          seatedDragBaseYaw.current + seatedHoverYaw.current,
          -2.25,
          2.25,
        )
        targetPitch.current = THREE.MathUtils.clamp(
          seatedDragBasePitch.current + seatedHoverPitch.current,
          -0.65,
          0.6,
        )
      }
    }

    const onPointerUp = () => {
      isDragging.current = false
    }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      if (seatedRef.current) return
      const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        currentYaw.current,
      )
      const step = -e.deltaY * 0.0032
      const bounds = layoutRef.current
      targetPos.current.x = clampToAisle(targetPos.current.x + forward.x * step, bounds)
      targetPos.current.z = THREE.MathUtils.clamp(
        targetPos.current.z + forward.z * step,
        bounds.zMin,
        bounds.zMax,
      )
    }

    const onKeyDown = (e: KeyboardEvent) => {
      keysPressed.current.add(e.key.toLowerCase())
    }

    const onKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.key.toLowerCase())
    }

    domElement.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    domElement.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)

    return () => {
      domElement.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      domElement.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
    }
  }, [gl])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const speed = 2.8 * dt

    const keys = keysPressed.current
    if (keys.size > 0 && !seatedRef.current) {
      let moveForward = 0
      let moveStrafe = 0
      if (keys.has('w') || keys.has('arrowup')) moveForward += 1
      if (keys.has('s') || keys.has('arrowdown')) moveForward -= 1
      if (keys.has('a') || keys.has('arrowleft')) moveStrafe -= 1
      if (keys.has('d') || keys.has('arrowright')) moveStrafe += 1

      if (moveForward !== 0 || moveStrafe !== 0) {
        const forward = new THREE.Vector3(
          -Math.sin(currentYaw.current),
          0,
          -Math.cos(currentYaw.current),
        )
        const right = new THREE.Vector3(
          Math.cos(currentYaw.current),
          0,
          -Math.sin(currentYaw.current),
        )
        const deltaVec = new THREE.Vector3()
          .addScaledVector(forward, moveForward * speed)
          .addScaledVector(right, moveStrafe * speed * 0.4)

        const bounds = layoutRef.current
        targetPos.current.x = clampToAisle(targetPos.current.x + deltaVec.x, bounds)
        targetPos.current.z = THREE.MathUtils.clamp(
          targetPos.current.z + deltaVec.z,
          bounds.zMin,
          bounds.zMax,
        )
      }
    }

    const damp = 1 - Math.exp(-7.5 * dt)
    currentPos.current.lerp(targetPos.current, damp)
    currentYaw.current = THREE.MathUtils.lerp(currentYaw.current, targetYaw.current, damp)
    currentPitch.current = THREE.MathUtils.lerp(currentPitch.current, targetPitch.current, damp)

    camera.position.copy(currentPos.current)
    const euler = new THREE.Euler(currentPitch.current, currentYaw.current, 0, 'YXZ')
    camera.quaternion.setFromEuler(euler)
  })

  return null
}
