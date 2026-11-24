import '../scss/main.scss'
import {
  configureAnimations,
  initAnimations,
  prefersReducedMotion,
} from './animations/index.js'
import { initSmoothScroll } from './smooth-scroll.js'
import { initHomeServicesCarousel } from './home-services-carousel.js'
import { initHomeHeroCarousel } from './home-hero-carousel.js'
import { initCaseCards } from './case-cards.js'
import { initContactForm } from './contact-form.js'

configureAnimations()

const destroyAnimations = initAnimations()
const destroySmoothScroll = initSmoothScroll()
const destroyHomeServicesCarousel = initHomeServicesCarousel(
  document.querySelector('[data-services-carousel]'),
)
const destroyHomeHeroCarousel = initHomeHeroCarousel(
  document.querySelector('[data-hero-carousel]'),
)
const destroyCaseCards = initCaseCards(
  document.querySelector('.selected-work'),
  {
    lock: () => destroySmoothScroll?.stop?.(),
    unlock: () => destroySmoothScroll?.start?.(),
  },
)
const destroyContactForm = initContactForm()
let destroyHero
let destroyHeaderScroll = () => {}

const heroCanvas = document.querySelector('[data-hero-canvas]')
const lowPowerDevice =
  (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4) ||
  (navigator.deviceMemory > 0 && navigator.deviceMemory <= 4)

if (
  heroCanvas &&
  !prefersReducedMotion() &&
  !window.matchMedia('(max-width: 767px)').matches &&
  !lowPowerDevice
) {
  const loadHero = async () => {
    if (!heroCanvas.isConnected) return

    const { initHero } = await import('./three/hero.js')
    if (!heroCanvas.isConnected) return
    const heroEffect = initHero(heroCanvas)

    if (heroEffect) {
      destroyHero = heroEffect.destroy
    }
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if ('requestIdleCallback' in window) {
        window.requestIdleCallback(
          () => {
            loadHero().catch((error) =>
              console.error('Failed to load the hero effect.', error),
            )
          },
          { timeout: 1200 },
        )
      } else {
        loadHero().catch((error) =>
          console.error('Failed to load the hero effect.', error),
        )
      }
    })
  })
}

const cleanup = () => {
  destroyAnimations()
  destroyHomeServicesCarousel?.()
  destroyHomeHeroCarousel?.()
  destroyCaseCards?.()
  destroyContactForm?.()
  destroySmoothScroll?.()
  destroyHero?.()
  destroyHeaderScroll()
}

window.addEventListener(
  'pagehide',
  (event) => {
    if (!event.persisted) cleanup()
  },
)

if (import.meta.hot) {
  import.meta.hot.dispose(cleanup)
}

const header = document.querySelector('[data-site-header]')
const toggle = document.querySelector('[data-menu-toggle]')

if (header && toggle) {
  const label = toggle.querySelector('.site-header__toggle-label')
  const updateScrolledHeader = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 16)
  }

  updateScrolledHeader()
  window.addEventListener('scroll', updateScrolledHeader, { passive: true })
  destroyHeaderScroll = () => {
    window.removeEventListener('scroll', updateScrolledHeader)
    header.classList.remove('is-scrolled')
  }

  const setMenuOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open))
    header.classList.toggle('is-menu-open', open)

    if (label) {
      label.textContent = open ? 'Close' : 'Menu'
    }
  }

  toggle.addEventListener('click', () => {
    setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true')
  })

  header.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('.site-nav a')) {
      setMenuOpen(false)
    }
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setMenuOpen(false)
    }
  })
}
