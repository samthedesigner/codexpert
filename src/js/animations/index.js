import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)

export function configureAnimations() {
  gsap.defaults({
    ease: 'power3.out',
    duration: 0.8,
  })
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function initAnimations() {
  const motion = gsap.matchMedia()
  const splitInstances = []

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const context = gsap.context(() => {
      const wordmark = document.querySelector('[data-site-header] .wordmark')
      const headline = document.querySelector(
        '.home-hero__title, .page-hero__title',
      )

      if (headline) {
        let isFirstSplit = true
        const split = SplitText.create(headline, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (instance) => {
            const timeline = gsap.timeline()

            if (isFirstSplit && wordmark) {
              timeline.fromTo(
                wordmark,
                { opacity: 0, y: 12 },
                { opacity: 1, y: 0, duration: 0.6 },
              )
            }

            timeline.fromTo(
              instance.lines,
              { opacity: 0, yPercent: 110 },
              {
                opacity: 1,
                yPercent: 0,
                duration: 1,
                stagger: 0.08,
              },
              isFirstSplit && wordmark ? '-=0.1' : 0,
            )

            if (isFirstSplit) {
              const introContent = headline
                .closest('.home-hero__content, .page-hero .container')
                ?.querySelectorAll(
                  '.section-label, .home-hero__text, .home-hero__actions, .page-hero__text',
                )

              if (introContent?.length) {
                timeline.fromTo(
                  introContent,
                  { opacity: 0, y: 16 },
                  {
                    opacity: 1,
                    y: 0,
                    duration: 0.7,
                    stagger: 0.08,
                    clearProps: 'transform',
                  },
                  '-=0.35',
                )
              }

              isFirstSplit = false
            }

            return timeline
          },
        })

        splitInstances.push(split)
      } else if (wordmark) {
        gsap.fromTo(
          wordmark,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.6 },
        )
      }

      gsap.utils.toArray('[data-animate]').forEach((element) => {
        if (element.dataset.animate === 'stagger') {
          const items = Array.from(element.children)
          if (!items.length) return

          gsap.fromTo(
            items,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.08,
              clearProps: 'transform',
              scrollTrigger: {
                trigger: element,
                start: 'top 85%',
                once: true,
              },
            },
          )
          return
        }

        gsap.fromTo(
          element,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: element,
              start: 'top 85%',
              once: true,
            },
          },
        )
      })

      gsap.utils.toArray('[data-image-reveal]').forEach((element) => {
        const image = element.querySelector('img')
        const target = image ?? element.querySelector('.work-card__placeholder')
        if (!target) return

        gsap.fromTo(
          target,
          { opacity: 0, scale: image ? 1.08 : 1 },
          {
            opacity: 1,
            scale: 1,
            duration: 1,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: element,
              start: 'top 85%',
              once: true,
            },
          },
        )
      })

      gsap.utils.toArray('[data-parallax]').forEach((element) => {
        const distance = parseFloat(element.getAttribute('data-parallax') || '0')

        gsap.to(element, {
          y: distance,
          ease: 'none',
          scrollTrigger: {
            trigger: element,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        })
      })
    })

    return () => {
      context.revert()
      splitInstances.splice(0).forEach((split) => split.revert())
    }
  })

  return () => {
    motion.revert()
    splitInstances.splice(0).forEach((split) => split.revert())
  }
}
