'use client'

/**
 * PediatricJourneySection — "From first scan to a full childhood"
 *
 * A 70-second, chaptered 3D case film placed directly below the trust strip.
 * It answers one question a parent actually asks: "what will happen to my
 * child's heart?" — showing the path from screening and echo, through a
 * catheter lab device closure, to follow-up.
 *
 * Behaviour:
 *  - Starts automatically the first time 25% of the section is on screen.
 *  - Pauses when the section leaves the viewport (and when the tab is hidden),
 *    resumes when the visitor comes back — unless they paused it themselves.
 *  - Plays through six chapters (12s, 12s, 12s, 12s, 10s, 12s = 70s) driven by
 *    a requestAnimationFrame clock, with scrubbable progress and chapter seek.
 *  - Honours prefers-reduced-motion: freezes on the procedure frame and skips
 *    autoplay entirely.
 *
 * The 3D scene is layered CSS 3D + generated transparent SVG artwork:
 *   heart-hologram.svg  painted anatomical heart (front layer)
 *   heart-wireframe.svg holographic shell (depth layer, pushed back in Z)
 *   holo-grid.svg       perspective floor grid
 * Active overlays (echo cone, defect, catheter, occluder, seal) live in one
 * SVG with the same 600x700 viewBox as the heart, so they stay registered.
 */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Activity,
  ArrowRight,
  Baby,
  Clock3,
  HeartPulse,
  Pause,
  Play,
  RotateCcw,
  Route,
  ScanLine,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react'
import usePrefersReducedMotion from '@/hooks/usePrefersReducedMotion'
import type { HomeContent } from '@/types/firestore'

/* ── Timeline ─────────────────────────────────────────────────────────── */

const TOTAL_MS = 70_000
const TOTAL_SECONDS = TOTAL_MS / 1000
const FREEZE_FRAME_MS = 37_000 // representative frame for reduced motion
const AUTO_START_RATIO = 0.25

interface Chapter {
  id: string
  start: number
  duration: number
  title: string
  summary: string
  detail: string
  vitals: { spo2: number; hr: number; defect: string; status: string }
}

const CHAPTERS: Chapter[] = [
  {
    id: 'screening',
    start: 0,
    duration: 12,
    title: 'A murmur, a question',
    summary: 'Screening and a careful exam pick up the first clue — a murmur or a low oxygen reading.',
    detail:
      'Pulse oximetry, feeding and growth history, and a focused cardiac examination tell us whether a child needs imaging.',
    vitals: { spo2: 89, hr: 148, defect: '6.4 mm', status: 'Screening' },
  },
  {
    id: 'echo',
    start: 12,
    duration: 12,
    title: 'Seeing the defect in 3D',
    summary: 'Paediatric echo maps the hole — its size, position and shunt — before any decision is made.',
    detail:
      '2D and colour-Doppler echocardiography measure the VSD, ASD or PDA and show how much work each chamber is doing.',
    vitals: { spo2: 91, hr: 140, defect: '6.4 mm', status: '2D echo' },
  },
  {
    id: 'planning',
    start: 24,
    duration: 12,
    title: 'Planning the route',
    summary: 'In the cath lab, a fine catheter measures pressures and confirms a device can close the hole.',
    detail:
      'Femoral venous access → IVC → right atrium → across the defect. Pressure and shunt measurements choose the device size.',
    vitals: { spo2: 93, hr: 134, defect: '6.4 mm', status: 'Cath lab' },
  },
  {
    id: 'closure',
    start: 36,
    duration: 12,
    title: 'Closing the hole',
    summary: 'A collapsible occluder unfolds on both sides of the defect and seals it from within.',
    detail:
      'The device is positioned under fluoroscopy and echo, checked for stability, then released — no open-heart surgery, no sternal scar.',
    vitals: { spo2: 96, hr: 126, defect: 'Closing', status: 'Device deploy' },
  },
  {
    id: 'confirm',
    start: 48,
    duration: 10,
    title: 'Confirming the repair',
    summary: 'Repeat imaging shows no leftover shunt. Oxygen saturation climbs and the heart works less.',
    detail:
      'A final angiogram checks the device, nearby valves and blood flow before the catheter is gently removed.',
    vitals: { spo2: 98, hr: 112, defect: '0 mm', status: 'Seal confirmed' },
  },
  {
    id: 'followup',
    start: 58,
    duration: 12,
    title: 'Growing up strong',
    summary: 'Most children go home the next day and return to school, play and regular follow-up.',
    detail:
      'Follow-up visits track rhythm, device position and growth — often continuing into adult congenital heart care.',
    vitals: { spo2: 98, hr: 102, defect: '0 mm', status: 'Follow-up' },
  },
]

const CHAPTER_ICONS = [Stethoscope, ScanLine, Route, HeartPulse, ShieldCheck, Baby]

const TREATMENTS = [
  { icon: HeartPulse, label: 'Device closure — ASD / VSD / PDA' },
  { icon: Activity, label: 'Balloon valvuloplasty' },
  { icon: Route, label: 'Stenting for coarctation' },
  { icon: ShieldCheck, label: 'Coil embolisation — MAPCAs' },
  { icon: ScanLine, label: 'Diagnostic cardiac catheterisation' },
  { icon: Baby, label: 'Fetal & paediatric echocardiography' },
]

/* ── Helpers ──────────────────────────────────────────────────────────── */

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))
const smooth = (v: number) => {
  const t = clamp(v)
  return t * t * (3 - 2 * t)
}
const fmt = (sec: number) =>
  `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`

function chapterAt(sec: number) {
  let index = 0
  for (let i = 0; i < CHAPTERS.length; i++) if (sec >= CHAPTERS[i].start) index = i
  return index
}

/* Deterministic ambience — same positions on server and client. */
const PARTICLES = Array.from({ length: 22 }, (_, i) => {
  const a = (i * 9301 + 49297) % 233280
  const b = (i * 4177 + 12345) % 65536
  const c = (i * 7919 + 104729) % 100000
  return {
    left: 4 + (a / 233280) * 92,
    top: 6 + (b / 65536) * 88,
    size: 1 + (c % 100) / 55,
    duration: 7 + ((a + c) % 8),
    delay: -(i % 11) * 0.9,
    opacity: 0.18 + ((c % 40) / 100),
  }
})

/* ── Scene ────────────────────────────────────────────────────────────── */

function Scene({
  activeIndex,
  local,
  seconds,
}: {
  activeIndex: number
  local: number
  seconds: number
}) {
  const spin = -20 + (seconds / TOTAL_SECONDS) * 40 + Math.sin((seconds / TOTAL_SECONDS) * Math.PI * 2) * 3
  const zoom = 1.01 + (seconds / TOTAL_SECONDS) * 0.05

  const echoOn = activeIndex === 1
  const pathDraw = activeIndex === 2 ? smooth(local / 0.85) : activeIndex === 3 ? 1 : 0
  const deviceIn = activeIndex < 3 ? 0 : activeIndex > 3 ? 1 : smooth((local - 0.2) / 0.4)
  const sealed = activeIndex >= 4
  const defectVisible = activeIndex >= 1 && !sealed
  const closure = activeIndex === 3 ? smooth((local - 0.15) / 0.7) : activeIndex > 3 ? 1 : 0
  const defectScale = 1 - closure * 0.93
  const highlight = [
    [0, 1],
    [2, 3],
    [0, 1, 2, 3],
    [3],
    [0, 1, 2, 3],
    [0, 1, 2, 3],
  ][activeIndex] ?? []

  return (
    <div
      className="pj-scene"
      style={{ '--spin': `${spin.toFixed(2)}deg`, '--zoom': zoom.toFixed(3) } as CSSProperties}
    >
      {/* orbit rings */}
      <div className="pj-ring pj-ring-a" aria-hidden />
      <div className="pj-ring pj-ring-b" aria-hidden />
      <div className="pj-ring pj-ring-c" aria-hidden />

      {/* heart stack */}
      <div className="pj-heart-stack">
        <Image
          src="/assets/pediatric/heart-wireframe.svg"
          alt=""
          fill
          unoptimized
          sizes="(max-width: 768px) 70vw, 520px"
          className="pj-heart-wire"
          aria-hidden
        />
        <Image
          src="/assets/pediatric/heart-hologram.svg"
          alt="3D illustration of a child's heart during catheter-based treatment"
          fill
          unoptimized
          sizes="(max-width: 768px) 70vw, 520px"
          className="pj-heart-main"
        />

        <svg
          className="pj-overlay"
          viewBox="0 0 600 700"
          fill="none"
          aria-hidden
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="pjEcho" cx="50%" cy="22%" r="78%">
              <stop offset="0%" stopColor="#9DF4FF" stopOpacity=".55" />
              <stop offset="55%" stopColor="#18B8E6" stopOpacity=".18" />
              <stop offset="100%" stopColor="#1565D8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="pjChamber" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8FF3FF" stopOpacity=".55" />
              <stop offset="70%" stopColor="#18B8E6" stopOpacity=".16" />
              <stop offset="100%" stopColor="#18B8E6" stopOpacity="0" />
            </radialGradient>
            <filter id="pjSoft" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="8" />
            </filter>
          </defs>

          {/* chamber highlights */}
          {[
            { cx: 224, cy: 330, rx: 62, ry: 70 },
            { cx: 264, cy: 474, rx: 80, ry: 102 },
            { cx: 380, cy: 312, rx: 58, ry: 54 },
            { cx: 388, cy: 472, rx: 74, ry: 104 },
          ].map((c, i) => (
            <ellipse
              key={i}
              cx={c.cx}
              cy={c.cy}
              rx={c.rx}
              ry={c.ry}
              fill="url(#pjChamber)"
              style={{ opacity: highlight.includes(i) ? 0.95 : 0.12, transition: 'opacity .8s ease' }}
            />
          ))}

          {/* echo cone */}
          <g style={{ opacity: echoOn ? 1 : 0, transition: 'opacity .7s ease' }}>
            <path d="M 300 158 L 540 640 L 60 640 Z" fill="url(#pjEcho)" opacity=".55" />
            <path
              d="M 300 158 L 540 640 L 60 640 Z"
              stroke="#7FE7FF"
              strokeOpacity=".45"
              strokeWidth="1.5"
              strokeDasharray="7 10"
            />
            <g className="pj-echo-sweep">
              <path d="M 300 158 L 522 622" stroke="#B9F6FF" strokeWidth="2.4" strokeOpacity=".85" />
              <path d="M 300 158 L 516 632" stroke="#18B8E6" strokeWidth="8" strokeOpacity=".18" />
            </g>
            <ellipse cx="300" cy="430" rx="210" ry="12" stroke="#9DF4FF" strokeOpacity=".35" strokeDasharray="3 9" />
          </g>

          {/* blood-flow shimmer once sealed */}
          <g style={{ opacity: sealed ? 1 : 0, transition: 'opacity .8s ease' }}>
            <path
              d="M 226 540 C 262 500 300 470 356 430 C 392 404 420 380 444 350"
              stroke="#7BE7A4"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="2 16"
              className="pj-flow"
            />
            <path
              d="M 470 480 C 430 462 396 452 362 452"
              stroke="#7BE7A4"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="2 14"
              className="pj-flow"
              style={{ animationDirection: 'reverse' }}
            />
          </g>

          {/* catheter path */}
          <g style={{ opacity: pathDraw > 0 ? 1 : 0, transition: 'opacity .5s ease' }}>
            <path
              d="M 212 676 C 214 618 220 552 240 500 C 258 454 282 436 302 452"
              stroke="#7FE7FF"
              strokeWidth="10"
              strokeOpacity=".16"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - pathDraw}
            />
            <path
              d="M 212 676 C 214 618 220 552 240 500 C 258 454 282 436 302 452"
              stroke="#C8FAFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={1 - pathDraw}
            />
            <circle cx="212" cy="676" r="7" fill="#7FE7FF" opacity={pathDraw > 0.02 ? 0.9 : 0} />
          </g>

          {/* occluder device */}
          <g
            transform="translate(302 452) rotate(-14)"
            style={{ opacity: deviceIn > 0.02 ? 1 : 0, transition: 'opacity .4s ease' }}
          >
            <g transform={`scale(${0.45 + deviceIn * 0.55})`}>
              <ellipse cx="0" cy="-12" rx="34" ry="10" fill="#0B3B57" stroke="#9DF4FF" strokeWidth="2.6" />
              <ellipse cx="0" cy="12" rx="34" ry="10" fill="#0B3B57" stroke="#9DF4FF" strokeWidth="2.6" />
              <ellipse rx="34" ry="10" fill="#9DF4FF" opacity=".1" />
              <rect x="-5" y="-12" width="10" height="24" rx="5" fill="#7FE7FF" />
              <circle r="4" fill="#ffffff" opacity=".95" />
            </g>
          </g>

          {/* the defect */}
          <g
            transform="translate(303 452)"
            style={{
              opacity: defectVisible ? 1 : 0,
              transition: 'opacity .6s ease',
            }}
          >
            <g transform={`scale(${defectScale})`} style={{ transition: 'transform .18s linear' }}>
              <circle r="48" fill="#FF3D68" opacity=".28" filter="url(#pjSoft)" />
              <circle r="26" fill="#2A0714" opacity=".75" />
              <circle r="26" fill="none" stroke="#FF8FA3" strokeWidth="3.5" strokeOpacity=".95" />
              <circle r="13" fill="#FFD1DA" opacity=".95" />
              <circle r="44" fill="none" stroke="#FFD1DA" strokeOpacity=".6" strokeWidth="1.8" strokeDasharray="4 8" className="pj-pulse-ring" />
            </g>
          </g>

          {/* seal confirmation */}
          <g
            transform="translate(303 452)"
            style={{ opacity: sealed ? 1 : 0, transition: 'opacity .7s ease' }}
          >
            <circle r="52" fill="#7BE7A4" opacity=".18" filter="url(#pjSoft)" />
            <circle r="36" fill="none" stroke="#7BE7A4" strokeWidth="2" strokeDasharray="5 7" className="pj-spin" />
            <circle r="24" fill="#042315" stroke="#7BE7A4" strokeWidth="2.6" />
            <path d="M -10 0 L -3 8 L 12 -9" stroke="#B9FFD6" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          {/* growth curve for the follow-up chapter */}
          <g style={{ opacity: activeIndex === 5 ? 1 : 0, transition: 'opacity .9s ease' }}>
            <path
              d="M 330 618 C 372 604 408 582 438 548 C 466 516 492 488 520 454"
              stroke="#7BE7A4"
              strokeWidth="2.4"
              strokeDasharray="3 8"
              strokeLinecap="round"
            />
            {[
              { cx: 336, cy: 612 },
              { cx: 438, cy: 548 },
              { cx: 520, cy: 454 },
            ].map((d, i) => (
              <g key={i}>
                <circle cx={d.cx} cy={d.cy} r="11" fill="#7BE7A4" opacity=".18" />
                <circle cx={d.cx} cy={d.cy} r="4.5" fill="#7BE7A4" />
              </g>
            ))}
          </g>
        </svg>
      </div>

      {/* ambience */}
      <div className="pj-particles" aria-hidden>
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  )
}

/* ── Section ──────────────────────────────────────────────────────────── */

export default function PediatricJourneySection({
  doctorName,
  content,
}: {
  doctorName?: string
  content?: HomeContent['pediatricJourney']
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const elapsedRef = useRef(0)
  const finishedRef = useRef(false)
  const userPausedRef = useRef(false)
  const startedRef = useRef(false)

  const [elapsed, setElapsed] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [finished, setFinished] = useState(false)
  const [started, setStarted] = useState(false)
  const reduced = usePrefersReducedMotion()

  const chapters = useMemo(
    () =>
      CHAPTERS.map((fallback, i) => {
        const override = content?.chapters?.[i]
        return {
          ...fallback,
          title:   override?.title?.trim()   || fallback.title,
          summary: override?.summary?.trim() || fallback.summary,
          detail:  override?.detail?.trim()  || fallback.detail,
        }
      }),
    [content],
  )

  const treatmentChips = useMemo(
    () =>
      TREATMENTS.map((item, i) => ({
        ...item,
        label: content?.treatments?.[i]?.trim() || item.label,
      })),
    [content],
  )

  const seconds = elapsed / 1000
  const activeIndex = chapterAt(seconds)
  const chapter = chapters[activeIndex]
  const local = clamp((seconds - chapter.start) / chapter.duration)
  const progress = clamp(seconds / TOTAL_SECONDS)
  const ActiveIcon = CHAPTER_ICONS[activeIndex]
  const vitals = chapter.vitals

  /* Clock — paused whenever `playing` is false. */
  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    let lastPaint = last

    const tick = (now: number) => {
      const dt = Math.min(now - last, 120)
      last = now
      const next = Math.min(elapsedRef.current + dt, TOTAL_MS)
      elapsedRef.current = next

      if (now - lastPaint > 70) {
        setElapsed(next)
        lastPaint = now
      }
      if (next >= TOTAL_MS) {
        setElapsed(TOTAL_MS)
        finishedRef.current = true
        setFinished(true)
        setPlaying(false)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  const seek = useCallback((sec: number) => {
    const ms = Math.round(clamp(sec, 0, TOTAL_SECONDS) * 1000)
    elapsedRef.current = ms
    setElapsed(ms)
    finishedRef.current = ms >= TOTAL_MS
    setFinished(ms >= TOTAL_MS)
  }, [])

  const play = useCallback(() => {
    if (finishedRef.current || elapsedRef.current >= TOTAL_MS) {
      elapsedRef.current = 0
      setElapsed(0)
      finishedRef.current = false
      setFinished(false)
    }
    startedRef.current = true
    setStarted(true)
    userPausedRef.current = false
    setPlaying(true)
  }, [])

  const toggle = useCallback(() => {
    if (playing) {
      userPausedRef.current = true
      setPlaying(false)
    } else {
      play()
    }
  }, [playing, play])

  /* Autoplay in view, pause out of view. */
  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry) return
        if (entry.isIntersecting && entry.intersectionRatio >= AUTO_START_RATIO) {
          if (reduced) return
          if (!startedRef.current) {
            startedRef.current = true
            setStarted(true)
            if (!finishedRef.current) setPlaying(true)
            return
          }
          if (!userPausedRef.current && !finishedRef.current) setPlaying(true)
        } else if (!entry.isIntersecting) {
          setPlaying(false)
        }
      },
      { threshold: [0, AUTO_START_RATIO, 0.55] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [reduced])

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setPlaying(false)
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  /* Reduced motion: no autoplay, freeze on the device-deployment frame. */
  useEffect(() => {
    if (!reduced) return
    setPlaying(false)
    seek(FREEZE_FRAME_MS / 1000)
  }, [reduced, seek])

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current
    if (!el || reduced) return
    const r = el.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width - 0.5
    const py = (e.clientY - r.top) / r.height - 0.5
    el.style.setProperty('--tilt-x', `${(-py * 5).toFixed(2)}deg`)
    el.style.setProperty('--tilt-y', `${(px * 7).toFixed(2)}deg`)
  }
  const resetTilt = () => {
    const el = stageRef.current
    if (!el) return
    el.style.setProperty('--tilt-x', '0deg')
    el.style.setProperty('--tilt-y', '0deg')
  }

  const showDefectLabel = activeIndex >= 1 && activeIndex <= 2
  const showDeviceLabel = activeIndex === 3
  const showSealLabel = activeIndex >= 4

  const copy = useMemo(() => {
    const subtitleTemplate =
      content?.subtitle?.trim() ||
      "{doctor} treats children born with holes, narrow valves and complex congenital heart disease. This is the treatment path, shown in 70 seconds of 3D."
    return {
      eyebrow:        content?.eyebrow?.trim()        || 'Paediatric & congenital cardiology · 3D case film',
      titlePrefix:    content?.titlePrefix?.trim()    || 'From the first scan to a',
      titleHighlight: content?.titleHighlight?.trim() || 'full childhood.',
      titleSuffix:    content?.titleSuffix ?? '',
      subtitle:       subtitleTemplate.replace(/\{doctor\}/g, doctorName?.trim() || 'Our team'),
    }
  }, [content, doctorName])

  return (
    <section
      ref={sectionRef}
      id="pediatric-journey"
      aria-labelledby="pediatric-journey-title"
      className="pj-section relative scroll-mt-24 overflow-hidden bg-[#050d1a] py-10 text-white md:scroll-mt-28 md:py-12"
    >
      {/* section ambience */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -top-32 left-1/4 h-[420px] w-[420px] rounded-full bg-[#1565D8]/20 blur-[110px]" />
        <div className="absolute bottom-0 right-0 h-[380px] w-[380px] rounded-full bg-[#18B55A]/10 blur-[100px]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#18B8E6]/40 to-transparent" />
      </div>

      <div className="container-max relative z-10 px-4 md:px-8">
        {/* header */}
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#18B8E6]/25 bg-[#18B8E6]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8FEDFF]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#18B8E6] opacity-70" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#18B8E6]" />
              </span>
              {copy.eyebrow}
            </div>

            <h2
              id="pediatric-journey-title"
              className="text-2xl font-extrabold leading-[1.08] tracking-tight md:text-3xl lg:text-[2.35rem]"
            >
              {copy.titlePrefix}{' '}
              <span className="bg-gradient-to-r from-[#8FF3FF] via-[#8FBEFF] to-[#8CF0B8] bg-clip-text text-transparent">
                {copy.titleHighlight}
              </span>
              {copy.titleSuffix}
            </h2>

            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-white/60 md:text-sm">{copy.subtitle}</p>
          </div>

          <div className="hidden shrink-0 items-center gap-3 sm:flex">
            <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 transition duration-300 hover:-translate-y-0.5 hover:border-[#18B8E6]/35 hover:bg-white/[0.06]">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#18B8E6]/10 text-[#8FF3FF]">
                <Clock3 size={16} />
              </span>
              <div>
                <p className="text-base font-extrabold leading-none tabular-nums">01:10</p>
                <p className="mt-1 text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/40">3D case film</p>
              </div>
            </div>
            <p className="hidden max-w-[130px] text-[11px] leading-relaxed text-white/40 sm:block">
              Starts on its own when it reaches your screen.
            </p>
          </div>
        </div>

        {/* what this care covers */}
        <ul className="pj-chip-row mt-4 flex gap-2 overflow-x-auto pb-1 md:mt-5">
          {treatmentChips.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="pj-chip inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10.5px] font-medium text-white/70"
            >
              <Icon size={12} className="shrink-0 text-[#7FE7FF]" />
              {label}
            </li>
          ))}
        </ul>

        {/* stage + narrative */}
        <div className="mt-5 grid grid-cols-1 items-start gap-4 md:mt-6 lg:grid-cols-12">
          <div className="pj-stage-card overflow-hidden rounded-3xl border border-white/10 bg-[#071426] shadow-[0_35px_90px_-25px_rgba(0,0,0,0.85)] lg:col-span-7">
            <div
              ref={stageRef}
              className={`pj-stage ${reduced ? 'pj-reduced' : ''}`}
              onPointerMove={onPointerMove}
              onPointerLeave={resetTilt}
              role="img"
              aria-label={`3D animation: ${chapter.title}. ${chapter.summary}`}
            >
              <div
                className="pj-stage-grid"
                style={{ backgroundImage: "url('/assets/pediatric/holo-grid.svg')" }}
                aria-hidden
              />
              <div className="pj-aurora" aria-hidden />

              <Scene activeIndex={activeIndex} local={local} seconds={seconds} />

              {/* HUD — top */}
              <div className="pj-topbar" aria-hidden>
                <div className="flex items-center gap-2">
                  <span className="pj-live-dot" />
                  <span className="text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-white/75">
                    {playing ? '3D playing' : finished ? 'Film complete' : '3D paused'}
                  </span>
                  <span className="hidden text-[9.5px] uppercase tracking-[0.16em] text-white/35 sm:inline">
                    · Case 04 · Paediatric
                  </span>
                </div>
                <span className="hidden rounded-full border border-white/10 bg-black/25 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#8FF3FF] sm:inline">
                  {vitals.status}
                </span>
              </div>

              {/* HUD — vitals */}
              <div className="pj-vitals" aria-hidden>
                <div>
                  <span className="pj-vital-label">SpO₂</span>
                  <strong className="pj-vital-value">
                    {vitals.spo2}
                    <small>%</small>
                  </strong>
                </div>
                <div>
                  <span className="pj-vital-label">Heart rate</span>
                  <strong className="pj-vital-value">
                    {vitals.hr}
                    <small>bpm</small>
                  </strong>
                </div>
                <div>
                  <span className="pj-vital-label">Defect</span>
                  <strong className="pj-vital-value pj-vital-value--text">{vitals.defect}</strong>
                </div>
              </div>

              {/* scene callouts */}
              <div className={`pj-callout pj-callout-defect ${showDefectLabel ? 'is-on' : ''}`} aria-hidden>
                <span className="pj-callout-dot" />
                <span>
                  VSD · 6.4 mm
                  <em>left-to-right shunt</em>
                </span>
              </div>
              <div className={`pj-callout pj-callout-device ${showDeviceLabel ? 'is-on' : ''}`} aria-hidden>
                <span className="pj-callout-dot" />
                <span>
                  Occluder · 8 mm
                  <em>double-disc device</em>
                </span>
              </div>
              <div className={`pj-callout pj-callout-seal ${showSealLabel ? 'is-on' : ''}`} aria-hidden>
                <span className="pj-callout-dot" />
                <span>
                  Seal confirmed
                  <em>no residual shunt</em>
                </span>
              </div>

              {/* ECG strip */}
              <div className="pj-ecg" aria-hidden>
                <svg viewBox="0 0 220 26" preserveAspectRatio="none" className="h-full w-full">
                  <polyline
                    points="0,18 22,18 28,18 32,8 36,23 40,3 44,21 48,18 62,18 70,18 74,11 78,20 82,18 100,18 112,18 116,7 120,23 124,2 128,21 132,18 148,18 158,18 162,10 166,20 170,18 190,18 220,18"
                    fill="none"
                    stroke="#18B8E6"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="420"
                    className="pj-ecg-line"
                  />
                </svg>
              </div>

              {/* caption */}
              <div className="pj-caption">
                <span className="text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#7FE7FF]">
                  Phase {String(activeIndex + 1).padStart(2, '0')} / 06
                </span>
                <p className="mt-0.5 text-[12px] font-bold leading-tight text-white/90">{chapter.title}</p>
              </div>

              <span className="pj-timecode" aria-hidden>
                {fmt(seconds)}
              </span>

              {!started && !reduced && (
                <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-[#050d1a]/45">
                  <span className="rounded-full border border-white/20 bg-black/35 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white/80 backdrop-blur">
                    Scroll to begin
                  </span>
                </div>
              )}

              {finished && !playing && (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#040b16]/72 backdrop-blur-[2px]">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#7BE7A4]">Journey complete</p>
                  <p className="max-w-xs px-4 text-center text-sm text-white/70">
                    A repaired heart, a growing child — and follow-up that continues.
                  </p>
                  <button
                    type="button"
                    onClick={play}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-[12px] font-extrabold text-[#071426] transition hover:-translate-y-0.5 hover:bg-[#EAF7FF]"
                  >
                    <RotateCcw size={14} /> Replay the film
                  </button>
                </div>
              )}
            </div>

            {/* controls */}
            <div className="flex items-center gap-3 border-t border-white/10 bg-white/[0.02] px-3 py-3 sm:px-4">
              <button
                type="button"
                onClick={toggle}
                disabled={reduced}
                aria-label={playing ? 'Pause the 3D film' : 'Play the 3D film'}
                className="pj-play disabled:cursor-not-allowed disabled:opacity-40"
              >
                {playing ? <Pause size={15} /> : <Play size={15} className="ml-0.5" />}
              </button>

              <span className="w-9 shrink-0 text-[10px] tabular-nums text-white/60">{fmt(seconds)}</span>

              <input
                type="range"
                min={0}
                max={TOTAL_SECONDS}
                step={0.1}
                value={Math.min(seconds, TOTAL_SECONDS)}
                onChange={(e) => seek(Number(e.target.value))}
                disabled={reduced}
                aria-label="Film timeline"
                className="pj-range min-w-0 flex-1"
                style={{ '--fill': `${progress * 100}%` } as CSSProperties}
              />

              <span className="hidden w-9 shrink-0 text-right text-[10px] tabular-nums text-white/35 sm:block">01:10</span>

              <button
                type="button"
                onClick={play}
                disabled={reduced}
                aria-label="Replay from the start"
                className="pj-icon-btn disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw size={14} />
              </button>
            </div>
          </div>

          {/* chapter narrative */}
          <aside className="flex flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-3.5 backdrop-blur-sm sm:p-4 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[9.5px] font-extrabold uppercase tracking-[0.2em] text-[#7FE7FF]">Inside the treatment</p>
              <span className="text-[10px] tabular-nums text-white/40">
                {fmt(seconds)} / 01:10
              </span>
            </div>
            <h3 className="mt-1.5 hidden text-base font-extrabold leading-tight lg:block">The journey, chapter by chapter</h3>

            {/* compact chapter selector on smaller screens */}
            <div className="mt-3 lg:hidden">
              <div className="pj-chapter-strip">
                {chapters.map((c, i) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => seek(c.start + 0.05)}
                    aria-label={`Chapter ${i + 1}: ${c.title}`}
                    aria-current={i === activeIndex ? 'step' : undefined}
                    className={`pj-chapter-pill ${i === activeIndex ? 'is-active' : ''}`}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </button>
                ))}
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="truncate text-[12px] font-bold text-white/90">{chapter.title}</p>
                <span className="shrink-0 text-[9px] tabular-nums text-white/35">{fmt(chapter.start)}</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[9px] uppercase tracking-[0.1em] text-white/35">
                <span>SpO₂ {vitals.spo2}%</span>
                <span className="h-0.5 w-0.5 rounded-full bg-white/25" />
                <span>HR {vitals.hr} bpm</span>
                <span className="h-0.5 w-0.5 rounded-full bg-white/25" />
                <span>Defect {vitals.defect}</span>
              </div>
            </div>

            <ol className="mt-3 hidden flex-1 space-y-1 lg:block">
              {chapters.map((c, i) => {
                const Icon = CHAPTER_ICONS[i]
                const isActive = i === activeIndex
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => seek(c.start + 0.05)}
                      aria-current={isActive ? 'step' : undefined}
                      className={`pj-chapter-btn group flex w-full items-center gap-2.5 rounded-xl px-2 py-1 text-left transition-colors ${
                        isActive ? 'bg-white/[0.07]' : 'hover:bg-white/[0.04]'
                      }`}
                    >
                      <span
                        className={`pj-chapter-icon flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-all duration-300 ${
                          isActive
                            ? 'border-[#18B8E6]/45 bg-[#18B8E6]/15 text-[#9DF4FF]'
                            : 'border-white/10 bg-white/[0.03] text-white/45 group-hover:text-white/70'
                        }`}
                      >
                        <Icon size={14} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block truncate text-[12.5px] font-bold transition-colors ${
                            isActive ? 'text-white' : 'text-white/60 group-hover:text-white/85'
                          }`}
                        >
                          {c.title}
                        </span>
                        {isActive && (
                          <span className="mt-0.5 block text-[11px] leading-snug text-white/50">{c.summary}</span>
                        )}
                      </span>
                      <span className="shrink-0 text-[9.5px] tabular-nums text-white/30">{fmt(c.start)}</span>
                    </button>
                    {isActive && (
                      <div className="mx-2 mt-0.5 h-[2px] overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#18B8E6] to-[#7BE7A4]"
                          style={{ width: `${local * 100}%`, transition: 'width .15s linear' }}
                        />
                      </div>
                    )}
                  </li>
                )
              })}
            </ol>

            <div className="pj-detail-card mt-3 rounded-2xl border border-white/10 bg-[#06101f]/80 p-3">
              <div className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#7FE7FF]">
                <ActiveIcon size={11} />
                {reduced ? 'Static preview' : playing ? 'Now playing' : 'Paused at'}
              </div>
              <p className="mt-1.5 line-clamp-3 text-[11.5px] leading-relaxed text-white/55">{chapter.detail}</p>
            </div>

            <Link
              href="/treatments"
              className="mt-2.5 inline-flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-[11.5px] font-bold text-white/75 transition duration-300 hover:-translate-y-0.5 hover:border-[#18B8E6]/40 hover:bg-[#18B8E6]/10 hover:text-white"
            >
              Explore paediatric heart treatments
              <ArrowRight size={14} className="text-[#7FE7FF]" />
            </Link>
          </aside>
        </div>

        <p className="mx-auto mt-3 max-w-3xl text-center text-[10px] leading-relaxed text-white/30">
          Illustrative 3D visualisation for patient education — not a real patient record or a substitute for
          individual medical advice. Every child&rsquo;s anatomy, defect and treatment plan is different.
        </p>
      </div>
    </section>
  )
}
