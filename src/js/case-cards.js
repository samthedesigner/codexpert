import { gsap } from 'gsap'
import { prefersReducedMotion } from './animations/index.js'

const MAX_TILT = 9
const HOVER_LIFT = 36
const TILT_DURATION = 0.7

export function initCaseCards(root, scrollLock) {
  if (!root) return null

  const cards = Array.from(root.querySelectorAll('[data-case-card]'))
  const dialog = root.querySelector('[data-case-modal]')
  const panel = dialog?.querySelector('[data-case-panel]')
  const body = dialog?.querySelector('[data-case-body]')
  const closeButton = dialog?.querySelector('[data-case-close]')

  if (!cards.length || !dialog || !panel || !body || !closeButton) {
    return null
  }

  const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)')
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const tiltCleanups = []
  let lastTrigger = null
  let isClosing = false

  const setupTilt = (card) => {
    const inner = card.querySelector('[data-case-inner]')
    if (!inner) return null

    gsap.set(inner, {
      transformPerspective: 1200,
      transformOrigin: 'center center',
    })

    const rotateX = gsap.quickTo(inner, 'rotationX', {
      duration: TILT_DURATION,
      ease: 'power3.out',
    })
    const rotateY = gsap.quickTo(inner, 'rotationY', {
      duration: TILT_DURATION,
      ease: 'power3.out',
    })
    const lift = gsap.quickTo(inner, 'z', {
      duration: TILT_DURATION,
      ease: 'power3.out',
    })

    const onPointerMove = (event) => {
      const rect = card.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5

      rotateY(x * MAX_TILT * 2)
      rotateX(-y * MAX_TILT * 2)
    }

    const onPointerEnter = () => lift(HOVER_LIFT)

    const onPointerLeave = () => {
      rotateX(0)
      rotateY(0)
      lift(0)
    }

    card.addEventListener('pointermove', onPointerMove)
    card.addEventListener('pointerenter', onPointerEnter)
    card.addEventListener('pointerleave', onPointerLeave)

    return () => {
      card.removeEventListener('pointermove', onPointerMove)
      card.removeEventListener('pointerenter', onPointerEnter)
      card.removeEventListener('pointerleave', onPointerLeave)
      gsap.killTweensOf(inner)
      gsap.set(inner, { clearProps: 'transform' })
    }
  }

  const enableTilt = () => {
    if (tiltCleanups.length) return
    cards.forEach((card) => {
      const cleanup = setupTilt(card)
      if (cleanup) tiltCleanups.push(cleanup)
    })
  }

  const disableTilt = () => {
    tiltCleanups.splice(0).forEach((cleanup) => cleanup())
  }

  if (hoverQuery.matches && !prefersReducedMotion()) enableTilt()

  const onPreferenceChange = () => {
    if (hoverQuery.matches && !prefersReducedMotion()) {
      enableTilt()
    } else {
      disableTilt()
    }
  }

  hoverQuery.addEventListener('change', onPreferenceChange)
  motionQuery.addEventListener('change', onPreferenceChange)

  const lockScroll = () => {
    document.documentElement.classList.add('has-case-modal')
    scrollLock?.lock?.()
  }

  const unlockScroll = () => {
    document.documentElement.classList.remove('has-case-modal')
    scrollLock?.unlock?.()
  }

  const resetAfterClose = () => {
    unlockScroll()
    gsap.killTweensOf(panel)
    gsap.set(panel, { clearProps: 'transform,opacity' })

    if (lastTrigger?.isConnected) {
      lastTrigger.focus({ preventScroll: true })
    }

    lastTrigger = null
  }

  const closeCase = () => {
    if (!dialog.open || isClosing) return
    isClosing = true

    let finished = false
    let fallbackTimer = 0

    const finish = () => {
      if (finished) return
      finished = true
      window.clearTimeout(fallbackTimer)
      gsap.killTweensOf(panel)
      dialog.close()
      isClosing = false
      resetAfterClose()
    }

    if (prefersReducedMotion()) {
      finish()
      return
    }

    // Guarantees the dialog closes even if the frame loop is paused.
    fallbackTimer = window.setTimeout(finish, 700)

    gsap.to(panel, {
      opacity: 0,
      y: 16,
      scale: 0.98,
      duration: 0.28,
      ease: 'power2.inOut',
      onComplete: finish,
    })
  }

  const openCase = (trigger) => {
    if (dialog.open) return

    const card = trigger.closest('[data-case-card]')
    const template = card?.querySelector('template[data-case-content]')
    if (!template) return

    body.replaceChildren(template.content.cloneNode(true))
    body.scrollTop = 0

    const title = body.querySelector('.case-modal__title')
    if (title) {
      title.id = 'case-modal-title'
      dialog.setAttribute('aria-labelledby', 'case-modal-title')
    }

    lastTrigger = trigger
    dialog.showModal()
    lockScroll()

    if (!prefersReducedMotion()) {
      gsap.fromTo(
        panel,
        { opacity: 0, y: 24, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          ease: 'power3.out',
        },
      )
    }

    closeButton.focus({ preventScroll: true })
  }

  const onRootClick = (event) => {
    if (!(event.target instanceof Element)) return
    const trigger = event.target.closest('[data-case-open]')
    if (trigger) openCase(trigger)
  }

  const onDialogClick = (event) => {
    if (event.target === dialog) closeCase()
  }

  const onCancel = (event) => {
    event.preventDefault()
    closeCase()
  }

  const onClose = () => {
    resetAfterClose()
  }

  root.addEventListener('click', onRootClick)
  dialog.addEventListener('click', onDialogClick)
  dialog.addEventListener('cancel', onCancel)
  dialog.addEventListener('close', onClose)
  closeButton.addEventListener('click', closeCase)

  return () => {
    root.removeEventListener('click', onRootClick)
    dialog.removeEventListener('click', onDialogClick)
    dialog.removeEventListener('cancel', onCancel)
    dialog.removeEventListener('close', onClose)
    closeButton.removeEventListener('click', closeCase)
    hoverQuery.removeEventListener('change', onPreferenceChange)
    motionQuery.removeEventListener('change', onPreferenceChange)
    disableTilt()

    if (dialog.open) dialog.close()
    unlockScroll()
  }
}
