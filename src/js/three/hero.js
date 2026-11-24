import * as THREE from 'three'

export function initHero(canvas) {
  const lowPower =
    window.matchMedia('(max-width: 767px)').matches ||
    (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4) ||
    (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4)

  if (
    !canvas ||
    lowPower ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return null
  }

  let renderer

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    })
  } catch (error) {
    console.warn('Hero WebGL is unavailable; using the CSS dot fallback.', error)
    return null
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
  camera.position.z = 5

  const tokenColor = (token) =>
    getComputedStyle(document.documentElement).getPropertyValue(token).trim()
  const blue = new THREE.Color(tokenColor('--color-blue'))
  const gray = new THREE.Color(tokenColor('--color-gray'))
  const count = 360
  const positions = new Float32Array(count * 3)
  const colors = new Float32Array(count * 3)

  for (let index = 0; index < count; index += 1) {
    const offset = index * 3
    const color = Math.random() > 0.82 ? blue : gray

    positions[offset] = (Math.random() - 0.5) * 8
    positions[offset + 1] = (Math.random() - 0.5) * 5
    positions[offset + 2] = (Math.random() - 0.5) * 4
    color.toArray(colors, offset)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.computeBoundingSphere()

  const material = new THREE.PointsMaterial({
    size: 0.045,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  })

  const particles = new THREE.Points(geometry, material)
  scene.add(particles)

  const resize = (width, height) => {
    if (!width || !height) return

    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }

  const resizeObserver = new ResizeObserver(([entry]) => {
    resize(entry.contentRect.width, entry.contentRect.height)
  })
  resizeObserver.observe(canvas)
  resize(canvas.clientWidth, canvas.clientHeight)

  const hero = canvas.closest('[data-hero]')
  let visible = false
  let frame = 0
  let pointerX = 0
  let pointerY = 0

  const render = (time) => {
    if (!visible) return

    particles.rotation.y = time * 0.000035
    particles.rotation.x = time * 0.000018
    particles.position.set(pointerX * 0.1, pointerY * 0.07, 0)
    renderer.render(scene, camera)
    frame = window.requestAnimationFrame(render)
  }

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting

    if (visible && !frame) {
      frame = window.requestAnimationFrame(render)
    } else if (!visible && frame) {
      window.cancelAnimationFrame(frame)
      frame = 0
    }
  })
  visibilityObserver.observe(canvas)

  const onPointerMove = (event) => {
    if (!hero) return

    const bounds = hero.getBoundingClientRect()
    pointerX = Math.max(
      -1,
      Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2),
    )
    pointerY = Math.max(
      -1,
      Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2),
    )
  }
  const resetPointer = () => {
    pointerX = 0
    pointerY = 0
  }

  hero?.addEventListener('pointermove', onPointerMove)
  hero?.addEventListener('pointerleave', resetPointer)

  return {
    destroy: () => {
      window.cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      visibilityObserver.disconnect()
      hero?.removeEventListener('pointermove', onPointerMove)
      hero?.removeEventListener('pointerleave', resetPointer)
      scene.clear()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
    },
  }
}
