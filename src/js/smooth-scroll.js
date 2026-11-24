import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './animations/index.js'

export function initSmoothScroll() {
  if (prefersReducedMotion()) {
    return null
  }

  gsap.ticker.lagSmoothing(0)

  const lenis = new Lenis({
    duration: 1.1,
    smoothWheel: true,
  })

  let isDestroyed = false

  const onScroll = () => ScrollTrigger.update()
  lenis.on('scroll', onScroll)

  const raf = (time) => {
    lenis.raf(time * 1000)
  }

  gsap.ticker.add(raf)
  ScrollTrigger.refresh()

  const destroy = () => {
    if (isDestroyed) return
    isDestroyed = true
    gsap.ticker.remove(raf)
    lenis.off('scroll', onScroll)
    lenis.destroy()
  }

  destroy.stop = () => {
    if (!isDestroyed) lenis.stop()
  }

  destroy.start = () => {
    if (!isDestroyed) lenis.start()
  }

  return destroy
}
