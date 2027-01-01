import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const MOTION_EASE = 'power3.out'
export const MOTION_EASE_SMOOTH = 'expo.out'

export { gsap, ScrollTrigger }
