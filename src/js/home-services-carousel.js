import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const AUTOPLAY_INTERVAL = 6000

export function initHomeServicesCarousel(root) {
  if (!root) return null

  const track = root.querySelector('[data-services-track]')
  const previousButton = root.querySelector('[data-services-previous]')
  const nextButton = root.querySelector('[data-services-next]')
  const toggleButton = root.querySelector('[data-services-toggle]')
  const toggleIcon = toggleButton?.querySelector('[data-services-toggle-icon]')
  const slides = Array.from(track?.children ?? [])

  if (
    !track ||
    !previousButton ||
    !nextButton ||
    !toggleButton ||
    !slides.length
  ) {
    console.warn('Homepage services carousel is missing required controls or slides.')
    return null
  }

  const media = gsap.matchMedia()

  media.add(
    '(min-width: 1024px) and (min-height: 720px) and (prefers-reduced-motion: no-preference)',
    () =>
      initPinnedCarousel(
        root,
        track,
        previousButton,
        nextButton,
        toggleButton,
        slides,
      ),
  )

  media.add(
    '(max-width: 1023px), (max-height: 719px), (prefers-reduced-motion: reduce)',
    () =>
      initNativeCarousel(
        root,
        track,
        previousButton,
        nextButton,
        toggleButton,
        toggleIcon,
        slides,
      ),
  )

  return () => media.revert()
}

function initPinnedCarousel(
  root,
  track,
  previousButton,
  nextButton,
  toggleButton,
  slides,
) {
  const section = root.closest('.home-services') ?? root
  const lastIndex = slides.length - 1
  let activeIndex = 0

  section.classList.add('home-services--pinned')
  toggleButton.hidden = true

  const getDistance = () => {
    if (slides.length < 2) return 0
    const first = slides[0].getBoundingClientRect()
    const last = slides[lastIndex].getBoundingClientRect()
    return last.left + last.width / 2 - (first.left + first.width / 2)
  }

  const updateControls = () => {
    previousButton.disabled = activeIndex <= 0
    nextButton.disabled = activeIndex >= lastIndex
  }

  const updateActiveSlide = () => {
    const viewport = root.getBoundingClientRect()
    const center = viewport.left + viewport.width / 2
    let closestDistance = Number.POSITIVE_INFINITY

    slides.forEach((slide, index) => {
      const rect = slide.getBoundingClientRect()
      const distance = Math.abs(rect.left + rect.width / 2 - center)
      const isActive = distance < closestDistance

      if (isActive) {
        activeIndex = index
        closestDistance = distance
      }
    })

    slides.forEach((slide, index) => {
      const isActive = index === activeIndex
      slide.classList.toggle('is-active', isActive)
      if (isActive) slide.setAttribute('aria-current', 'true')
      else slide.removeAttribute('aria-current')
    })

    updateControls()
  }

  let tween
  const context = gsap.context(() => {
    tween = gsap.to(track, {
      x: () => -getDistance(),
      ease: 'none',
      scrollTrigger: {
        trigger: root,
        pin: root,
        pinSpacing: true,
        start: 'center center',
        end: () => `+=${getDistance()}`,
        scrub: 0.8,
        snap:
          lastIndex > 0
            ? {
                snapTo: (progress) =>
                  Math.round(progress * lastIndex) / lastIndex,
                delay: 0.1,
                duration: { min: 0.15, max: 0.45 },
                ease: 'power2.inOut',
              }
            : false,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onUpdate: updateActiveSlide,
        onRefresh: updateActiveSlide,
      },
    })
  }, section)

  const trigger = tween.scrollTrigger
  const scrollToIndex = (index) => {
    if (!trigger || lastIndex < 1) return
    const progress = index / lastIndex
    window.scrollTo({
      top: trigger.start + (trigger.end - trigger.start) * progress,
      behavior: 'smooth',
    })
  }
  const onPrevious = () => scrollToIndex(Math.max(0, activeIndex - 1))
  const onNext = () => scrollToIndex(Math.min(lastIndex, activeIndex + 1))

  previousButton.addEventListener('click', onPrevious)
  nextButton.addEventListener('click', onNext)
  ScrollTrigger.refresh()
  updateActiveSlide()

  return () => {
    previousButton.removeEventListener('click', onPrevious)
    nextButton.removeEventListener('click', onNext)
    context.revert()
    section.classList.remove('home-services--pinned')
    toggleButton.hidden = false
    previousButton.disabled = false
    nextButton.disabled = false
    slides.forEach((slide) => {
      slide.classList.remove('is-active')
      slide.removeAttribute('aria-current')
    })
  }
}

function initNativeCarousel(
  root,
  track,
  previousButton,
  nextButton,
  toggleButton,
  toggleIcon,
  originalSlides,
) {
  const cloneSlide = (slide) => {
    const clone = slide.cloneNode(true)
    clone.removeAttribute('id')
    clone
      .querySelectorAll('[id]')
      .forEach((element) => element.removeAttribute('id'))
    clone.removeAttribute('aria-current')
    clone.removeAttribute('style')
    clone.classList.remove('is-active')
    clone.dataset.carouselClone = 'true'
    clone.setAttribute('aria-hidden', 'true')
    clone.setAttribute('inert', '')
    return clone
  }

  const leadingClones = originalSlides.map(cloneSlide)
  const trailingClones = originalSlides.map(cloneSlide)
  track.prepend(...leadingClones)
  track.append(...trailingClones)

  const slides = [...leadingClones, ...originalSlides, ...trailingClones]
  const originalStart = leadingClones.length
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
  let interval = 0
  let settleTimeout = 0
  let isVisible = true
  let isHovered = false
  let isPointerDown = false
  let isPausedByUser = false

  const stopAutoplay = () => {
    window.clearInterval(interval)
    interval = 0
  }

  const getPosition = () => {
    const trackRect = track.getBoundingClientRect()
    const trackCenter = trackRect.left + track.clientLeft + track.clientWidth / 2
    let currentIndex = 0
    let closestDistance = Number.POSITIVE_INFINITY

    slides.forEach((slide, index) => {
      const rect = slide.getBoundingClientRect()
      const distance = Math.abs(rect.left + rect.width / 2 - trackCenter)

      if (distance < closestDistance) {
        currentIndex = index
        closestDistance = distance
      }
    })

    return { currentIndex }
  }

  const toOriginalIndex = (index) => {
    const relativeIndex = (index - originalStart) % originalSlides.length
    return (
      originalStart +
      ((relativeIndex + originalSlides.length) % originalSlides.length)
    )
  }

  const getTargetScrollLeft = (index) => {
    const trackRect = track.getBoundingClientRect()
    const slideRect = slides[index].getBoundingClientRect()
    const trackCenter = trackRect.left + track.clientLeft + track.clientWidth / 2
    const slideCenter = slideRect.left + slideRect.width / 2

    return track.scrollLeft + slideCenter - trackCenter
  }

  const scrollToSlide = (
    index,
    behavior = motionPreference.matches ? 'auto' : 'smooth',
  ) => {
    track.scrollTo({ left: getTargetScrollLeft(index), behavior })
  }

  const jumpToSlide = (index) => {
    const scrollBehavior = track.style.scrollBehavior
    track.style.scrollBehavior = 'auto'
    track.scrollLeft = getTargetScrollLeft(index)
    track.style.scrollBehavior = scrollBehavior
  }

  const updateActiveSlide = () => {
    const { currentIndex } = getPosition()
    const currentOriginalIndex = toOriginalIndex(currentIndex)

    slides.forEach((slide, index) => {
      const isActive = index === currentIndex
      slide.classList.toggle('is-active', isActive)

      if (slide.hasAttribute('data-carousel-clone')) {
        slide.removeAttribute('aria-current')
      } else if (index === currentOriginalIndex) {
        slide.setAttribute('aria-current', 'true')
      } else {
        slide.removeAttribute('aria-current')
      }
    })
  }

  const normalizeCurrentPosition = () => {
    const { currentIndex } = getPosition()
    const originalIndex = toOriginalIndex(currentIndex)

    if (currentIndex !== originalIndex) {
      window.clearTimeout(settleTimeout)
      settleTimeout = 0
      jumpToSlide(originalIndex)
      updateActiveSlide()
    }

    return originalIndex
  }

  const move = (direction) => {
    const currentIndex = normalizeCurrentPosition()
    scrollToSlide(currentIndex + direction)
  }

  const updateControls = () => {
    toggleButton.hidden = motionPreference.matches
    toggleButton.setAttribute('aria-pressed', String(isPausedByUser))
    toggleButton.setAttribute(
      'aria-label',
      isPausedByUser ? 'Resume autoplay' : 'Pause autoplay',
    )
    if (toggleIcon) toggleIcon.textContent = isPausedByUser ? '▶' : 'Ⅱ'
  }

  const updateAutoplay = () => {
    stopAutoplay()
    if (
      motionPreference.matches ||
      isPausedByUser ||
      isHovered ||
      isPointerDown ||
      document.hidden ||
      !isVisible
    ) {
      return
    }

    interval = window.setInterval(() => move(1), AUTOPLAY_INTERVAL)
  }

  const onPrevious = () => {
    move(-1)
    updateAutoplay()
  }

  const onNext = () => {
    move(1)
    updateAutoplay()
  }

  const onToggle = () => {
    isPausedByUser = !isPausedByUser
    updateControls()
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

  const onPointerDown = () => {
    isPointerDown = true
    updateAutoplay()
  }

  const onPointerUp = () => {
    isPointerDown = false
    window.clearTimeout(settleTimeout)
    settleTimeout = window.setTimeout(normalizeCurrentPosition, 160)
    updateAutoplay()
  }

  const onTrackScroll = () => {
    updateActiveSlide()
    window.clearTimeout(settleTimeout)
    settleTimeout = window.setTimeout(() => {
      settleTimeout = 0
      if (!isPointerDown) normalizeCurrentPosition()
    }, 160)
  }

  const onKeyDown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    move(event.key === 'ArrowRight' ? 1 : -1)
    updateAutoplay()
  }

  const onResize = () => {
    const currentIndex = normalizeCurrentPosition()
    jumpToSlide(currentIndex)
    updateActiveSlide()
  }
  const onVisibilityChange = () => updateAutoplay()
  const onMotionPreferenceChange = () => {
    if (motionPreference.matches) {
      jumpToSlide(normalizeCurrentPosition())
    }
    updateControls()
    updateActiveSlide()
    updateAutoplay()
  }

  previousButton.addEventListener('click', onPrevious)
  nextButton.addEventListener('click', onNext)
  toggleButton.addEventListener('click', onToggle)
  root.addEventListener('mouseenter', onMouseEnter)
  root.addEventListener('mouseleave', onMouseLeave)
  root.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
  window.addEventListener('resize', onResize)
  track.addEventListener('keydown', onKeyDown)
  track.addEventListener('scroll', onTrackScroll, { passive: true })
  document.addEventListener('visibilitychange', onVisibilityChange)
  motionPreference.addEventListener('change', onMotionPreferenceChange)

  let intersectionObserver
  if ('IntersectionObserver' in window) {
    intersectionObserver = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      updateAutoplay()
    })
    intersectionObserver.observe(root)
  } else {
    isVisible = true
  }

  jumpToSlide(originalStart)
  updateControls()
  updateActiveSlide()
  updateAutoplay()

  return () => {
    stopAutoplay()
    window.clearTimeout(settleTimeout)
    intersectionObserver?.disconnect()
    previousButton.removeEventListener('click', onPrevious)
    nextButton.removeEventListener('click', onNext)
    toggleButton.removeEventListener('click', onToggle)
    root.removeEventListener('mouseenter', onMouseEnter)
    root.removeEventListener('mouseleave', onMouseLeave)
    root.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerUp)
    window.removeEventListener('resize', onResize)
    track.removeEventListener('keydown', onKeyDown)
    track.removeEventListener('scroll', onTrackScroll)
    document.removeEventListener('visibilitychange', onVisibilityChange)
    motionPreference.removeEventListener('change', onMotionPreferenceChange)

    originalSlides.forEach((slide) => {
      slide.classList.remove('is-active')
      slide.removeAttribute('aria-current')
    })
    leadingClones.forEach((clone) => clone.remove())
    trailingClones.forEach((clone) => clone.remove())
  }
}
