const AUTOPLAY_INTERVAL = 5200
const SWIPE_THRESHOLD = 40

export function initHomeHeroCarousel(root) {
  if (!root) return null

  const slides = Array.from(root.querySelectorAll('[data-hero-slide]'))

  if (!slides.length) {
    console.warn('Homepage project carousel is missing required slides.')
    return null
  }

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
  let activeIndex = 0
  let interval = 0
  let isVisible = root.getClientRects().length > 0
  let isHovered = false
  let isFocused = false
  let isPointerDown = false
  let pointerStartX = 0

  const stopAutoplay = () => {
    window.clearInterval(interval)
    interval = 0
  }

  const updateSlides = (nextIndex) => {
    activeIndex = (nextIndex + slides.length) % slides.length

    slides.forEach((slide, index) => {
      const position = (index - activeIndex + slides.length) % slides.length
      const offset = position > slides.length / 2 ? position - slides.length : position
      const isActive = index === activeIndex
      let visualPosition = 'hidden'

      if (offset === 0) visualPosition = 'center'
      else if (offset === -1) visualPosition = 'left'
      else if (offset === 1) visualPosition = 'right'
      else if (offset < 0 && Math.abs(offset) === 2) visualPosition = 'far-left'
      else if (offset > 0 && offset === 2) visualPosition = 'far-right'

      slide.dataset.position = visualPosition
      slide.setAttribute('aria-hidden', String(!isActive))
      slide.setAttribute('aria-current', String(isActive))
      slide.inert = !isActive
    })

  }

  const updateAutoplay = () => {
    stopAutoplay()
    if (
      motionPreference.matches ||
      isHovered ||
      isFocused ||
      isPointerDown ||
      document.hidden ||
      !isVisible ||
      slides.length < 2
    ) {
      return
    }

    interval = window.setInterval(() => updateSlides(activeIndex + 1), AUTOPLAY_INTERVAL)
  }

  const move = (offset) => {
    updateSlides(activeIndex + offset)
    updateAutoplay()
  }

  const onMouseEnter = () => {
    isHovered = true
    updateAutoplay()
  }

  const onMouseLeave = () => {
    isHovered = false
    updateAutoplay()
  }

  const onFocusIn = () => {
    isFocused = true
    updateAutoplay()
  }

  const onFocusOut = (event) => {
    if (event.relatedTarget instanceof Node && root.contains(event.relatedTarget)) return
    isFocused = false
    updateAutoplay()
  }

  const onPointerDown = (event) => {
    if (event.target instanceof Element && event.target.closest('button, a')) return
    isPointerDown = true
    pointerStartX = event.clientX
    const stage = root.querySelector('.home-hero__carousel-stage')
    stage?.classList.add('is-dragging')
    updateAutoplay()
  }

  const onPointerUp = (event) => {
    if (!isPointerDown) return
    const distance = event.clientX - pointerStartX
    isPointerDown = false
    const stage = root.querySelector('.home-hero__carousel-stage')
    stage?.classList.remove('is-dragging')
    if (Math.abs(distance) >= SWIPE_THRESHOLD) move(distance < 0 ? 1 : -1)
    else updateAutoplay()
  }

  const onKeyDown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    move(event.key === 'ArrowRight' ? 1 : -1)
  }

  const onVisibilityChange = () => updateAutoplay()
  const onMotionPreferenceChange = () => {
    updateAutoplay()
  }

  root.addEventListener('mouseenter', onMouseEnter)
  root.addEventListener('mouseleave', onMouseLeave)
  root.addEventListener('focusin', onFocusIn)
  root.addEventListener('focusout', onFocusOut)
  root.addEventListener('pointerdown', onPointerDown)
  root.addEventListener('keydown', onKeyDown)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
  document.addEventListener('visibilitychange', onVisibilityChange)
  motionPreference.addEventListener('change', onMotionPreferenceChange)

  let intersectionObserver
  if ('IntersectionObserver' in window) {
    intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      updateAutoplay()
    })
    intersectionObserver.observe(root)
  }

  updateSlides(0)
  updateAutoplay()

  return () => {
    stopAutoplay()
    intersectionObserver?.disconnect()
    root.querySelector('.home-hero__carousel-stage')?.classList.remove('is-dragging')
    root.removeEventListener('mouseenter', onMouseEnter)
    root.removeEventListener('mouseleave', onMouseLeave)
    root.removeEventListener('focusin', onFocusIn)
    root.removeEventListener('focusout', onFocusOut)
    root.removeEventListener('pointerdown', onPointerDown)
    root.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerUp)
    document.removeEventListener('visibilitychange', onVisibilityChange)
    motionPreference.removeEventListener('change', onMotionPreferenceChange)

    slides.forEach((slide) => {
      slide.removeAttribute('aria-hidden')
      slide.removeAttribute('aria-current')
      slide.inert = false
    })
  }
}
