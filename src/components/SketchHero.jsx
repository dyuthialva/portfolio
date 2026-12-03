import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { INTRO_CONFIG } from '../config/introConfig'
import { createSketchAudioController } from '../utils/sketchAudio'
import { SketchPatternSvg } from './SketchPatternSvg'
import { StickyNote } from './StickyNote'
import './SketchHero.css'

gsap.registerPlugin(ScrollTrigger)

function getInitialMatch(query) {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia(query).matches
}

export function SketchHero() {
  const heroRef = useRef(null)
  const audioRef = useRef(null)

  const [isMobile, setIsMobile] = useState(() =>
    getInitialMatch('(max-width: 767px)'),
  )
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    getInitialMatch('(prefers-reduced-motion: reduce)'),
  )
  const [soundEnabled, setSoundEnabled] = useState(false)

  // Listen for viewport & reduced-motion preference changes
  useEffect(() => {
    const mobileMql = window.matchMedia('(max-width: 767px)')
    const motionMql = window.matchMedia('(prefers-reduced-motion: reduce)')

    const handleMobile = (e) => setIsMobile(e.matches)
    const handleMotion = (e) => setPrefersReducedMotion(e.matches)

    mobileMql.addEventListener('change', handleMobile)
    motionMql.addEventListener('change', handleMotion)

    return () => {
      mobileMql.removeEventListener('change', handleMobile)
      motionMql.removeEventListener('change', handleMotion)
    }
  }, [])

  // Manage audio controller lifecycle
  useEffect(() => {
    audioRef.current = createSketchAudioController()
    return () => {
      audioRef.current?.destroy()
      audioRef.current = null
    }
  }, [])

  // Build scroll-scrubbed GSAP timeline (or reveal immediately for reduced motion)
  useLayoutEffect(() => {
    const container = heroRef.current
    if (!container) return

    const ctx = gsap.context(() => {
      const verticalPaths = gsap.utils.toArray('.sketch-vertical')
      const horizontalPaths = gsap.utils.toArray('.sketch-horizontal')
      const doodlePaths = gsap.utils.toArray('.sketch-doodle')
      const underlinePath = container.querySelector('.hero-underline-path')
      const greetingEl = container.querySelector('.hero-greeting-wrap')
      const roleEl = container.querySelector('.hero-role')
      const bioEl = container.querySelector('.hero-bio')
      const stickyEl = container.querySelector('.hero-sticky-wrap')
      const scrollCueEl = container.querySelector('.scroll-cue')

      if (prefersReducedMotion) {
        gsap.set(
          [...verticalPaths, ...horizontalPaths, ...doodlePaths, underlinePath],
          { strokeDashoffset: 0 },
        )
        gsap.set([greetingEl, roleEl, bioEl, stickyEl], {
          autoAlpha: 1,
          y: 0,
          scale: 1,
        })
        if (scrollCueEl) {
          gsap.set(scrollCueEl, { autoAlpha: 0 })
        }
        return
      }

      // Initialize strokes so each path draws along its authored direction
      const allStrokes = [
        ...verticalPaths,
        ...horizontalPaths,
        ...doodlePaths,
        underlinePath,
      ].filter(Boolean)

      gsap.set(allStrokes, {
        strokeDasharray: 1,
        strokeDashoffset: 1,
      })

      gsap.set([greetingEl, roleEl, bioEl], { autoAlpha: 0, y: 18 })
      gsap.set(stickyEl, { autoAlpha: 0, y: 14, scale: 0.95 })
      if (scrollCueEl) {
        gsap.set(scrollCueEl, { autoAlpha: 1, y: 0 })
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: isMobile ? '+=1700' : '+=2200',
          scrub: 0.65,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress
            const isDrawing =
              (p >= 0.01 && p <= 0.56) ||
              (p >= 0.54 && p <= 0.69) ||
              (p >= 0.74 && p <= 0.96)
            audioRef.current?.updateFromScroll(self.getVelocity(), isDrawing)
          },
          onLeave: () => audioRef.current?.silence(),
          onLeaveBack: () => audioRef.current?.silence(),
        },
      })

      // 0. Fade out scroll prompt once visitor starts scrolling
      if (scrollCueEl) {
        tl.to(
          scrollCueEl,
          { autoAlpha: 0, y: 8, duration: 0.45, ease: 'power1.out' },
          0,
        )
      }

      // 1. Hand-drawn vertical strokes (0% -> ~30%)
      tl.to(
        verticalPaths,
        {
          strokeDashoffset: 0,
          duration: 1.5,
          stagger: 0.25,
          ease: 'power1.inOut',
        },
        0.1,
      )

      // 2. Organic horizontal strokes (~22% -> ~54%)
      tl.to(
        horizontalPaths,
        {
          strokeDashoffset: 0,
          duration: 1.55,
          stagger: 0.28,
          ease: 'power1.inOut',
        },
        2.2,
      )

      // 3. Introduction reveal (~48% -> ~80%)
      tl.to(
        greetingEl,
        {
          autoAlpha: 1,
          y: 0,
          duration: 1.05,
          ease: 'power2.out',
        },
        4.8,
      )

      if (underlinePath) {
        tl.to(
          underlinePath,
          {
            strokeDashoffset: 0,
            duration: 1.1,
            ease: 'power1.inOut',
          },
          5.45,
        )
      }

      tl.to(
        roleEl,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.9,
          ease: 'power2.out',
        },
        6.1,
      )

      tl.to(
        bioEl,
        {
          autoAlpha: 1,
          y: 0,
          duration: 1.0,
          ease: 'power2.out',
        },
        6.75,
      )

      // 4. Small hand-drawn stars, heart, and arrow (~74% -> ~95%)
      tl.to(
        doodlePaths,
        {
          strokeDashoffset: 0,
          duration: 0.9,
          stagger: 0.22,
          ease: 'power1.inOut',
        },
        7.4,
      )

      // 5. "Stay curious!" sticky note settles gently into the margin
      tl.to(
        stickyEl,
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 1.05,
          ease: 'back.out(1.4)',
        },
        8.35,
      )

      // Small breathing tail so 100% scroll lands cleanly
      tl.to({}, { duration: 0.6 }, 9.4)
    }, heroRef)

    return () => {
      audioRef.current?.silence()
      ctx.revert()
    }
  }, [isMobile, prefersReducedMotion])

  async function handleToggleSound() {
    const next = !soundEnabled
    const active = await audioRef.current?.setEnabled(next)
    setSoundEnabled(Boolean(active))
  }

  return (
    <section
      ref={heroRef}
      className="sketch-hero"
      aria-label="Opening introduction"
    >
      <button
        type="button"
        className={`sound-toggle ${soundEnabled ? 'sound-toggle--on' : ''}`.trim()}
        aria-pressed={soundEnabled}
        onClick={handleToggleSound}
        title={
          soundEnabled
            ? 'Mute sketch pen sound'
            : 'Enable subtle sketch pen sound while scrolling'
        }
      >
        <svg
          className="sound-toggle__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M11 5L6 9H2v6h4l5 4V5z" />
          {soundEnabled ? (
            <>
              <path d="M15.5 8.5a5 5 0 0 1 0 7" />
              <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
            </>
          ) : (
            <path d="M22 9l-6 6M16 9l6 6" />
          )}
        </svg>
        <span>{soundEnabled ? 'Sketch sound: On' : 'Sketch sound: Off'}</span>
      </button>

      <SketchPatternSvg isMobile={isMobile} />

      <div className="hero-stage">
        <div className="hero-greeting-wrap">
          <h1 className="hero-greeting">{INTRO_CONFIG.greeting}</h1>
          <svg
            className="hero-underline"
            viewBox="0 0 280 18"
            fill="none"
            aria-hidden="true"
          >
            <path
              className="hero-underline-path"
              d="M 8 11 C 68 5, 134 15, 202 8 C 232 5, 254 9, 272 7"
              stroke="#D97390"
              strokeWidth="2.8"
              strokeLinecap="round"
              pathLength="1"
            />
          </svg>
        </div>

        <p className="hero-role">{INTRO_CONFIG.role}</p>

        <p className="hero-bio">{INTRO_CONFIG.bio}</p>
      </div>

      <div className="hero-sticky-wrap">
        <StickyNote
          color={INTRO_CONFIG.heroStickyNote.color}
          attachment={INTRO_CONFIG.heroStickyNote.attachment}
          rotation={INTRO_CONFIG.heroStickyNote.rotation}
          size="sm"
        >
          {INTRO_CONFIG.heroStickyNote.text}
        </StickyNote>
      </div>

      <div className="scroll-cue" aria-hidden="true">
        <span>{INTRO_CONFIG.scrollHint}</span>
        <svg
          className="scroll-cue__arrow"
          viewBox="0 0 24 28"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3 C11.5 11, 12.6 17, 12 24" />
          <path d="M6.5 18.5 C9 21.5, 10.8 23.2, 12 24.5 C13.5 23, 15.2 21, 17.5 18.5" />
        </svg>
      </div>
    </section>
  )
}
