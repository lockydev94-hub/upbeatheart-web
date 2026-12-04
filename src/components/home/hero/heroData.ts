import {
  HeartPulse, Baby, Blocks, GraduationCap, UserRound,
  Activity, Heart, ShieldCheck, Stethoscope, Wind,
  Award, CalendarRange, Star,
  type LucideIcon,
} from 'lucide-react'
import type { HeroIconKey, HeroSlide } from '@/types/firestore'

/* ═══════════════════════════════════════════════════════════════════════════
   HERO CONTENT — single source of truth for all hero copy.

   The hero tells one story in two beats:
     left  · WHO the doctor is   (identity, proof, how to book)
     right · WHAT the doctor does (the focus areas, animated as one
             continuous patient journey around a living heart)

   The focus slides are ADMIN-MANAGED: they live in the Firestore
   `heroSlides` collection (see lib/firestore/heroSlides.ts) and are edited
   from the admin dashboard's Hero Slider page. The array below is the
   built-in fallback used before the first slide is saved, and whenever no
   slide is active.

   Reword anything here without touching layout or animation code.
   ═══════════════════════════════════════════════════════════════════════════ */

/* ── Speciality statement (journey header) ────────────────────────────────── */
export const SPECIALITY = {
  eyebrow: 'Speciality',
  title:   'Paediatric Cardiology',
  lead:    'Focuses on',
  summary: 'One heart specialist for the whole journey — from the first scan to adult life.',
}

/* ── Icons ────────────────────────────────────────────────────────────────── */
/** Icon keys are stored in Firestore as plain strings so slides stay
    serializable between the server and the client component. */
export const HERO_ICONS: Record<HeroIconKey, LucideIcon> = {
  'heart-pulse':    HeartPulse,
  'baby':           Baby,
  'blocks':         Blocks,
  'graduation-cap': GraduationCap,
  'user-round':     UserRound,
  'stethoscope':    Stethoscope,
  'activity':       Activity,
  'heart':          Heart,
  'shield-check':   ShieldCheck,
  'wind':           Wind,
}

export function resolveHeroIcon(key?: string): LucideIcon {
  return HERO_ICONS[(key ?? '') as HeroIconKey] ?? HeartPulse
}

/* ── Built-in fallback slides ─────────────────────────────────────────────── */
export const DEFAULT_HERO_SLIDES: HeroSlide[] = [
  {
    id:       'congenital',
    kicker:   'Core Focus',
    label:    'Congenital & Structural',
    age:      '',
    icon:     'heart-pulse',
    headline: 'Congenital & Structural Heart Problems',
    detail:   'Hearts that formed differently before birth, and valves or vessels that are narrowed, leaking or in the wrong place — diagnosed precisely and repaired at the right time.',
    chips:    ['Holes in the heart', 'Valve & vessel defects', 'Structural repair'],
    accent:   '#5B9BFF',
    imageUrl: '/images/heart-diseases/Congenital and structure heart problems.png',
    order:    0,
    active:   true,
  },
  {
    id:       'babies',
    kicker:   'Age Group',
    label:    'Babies',
    age:      '0 – 1 yr',
    icon:     'baby',
    headline: 'Babies',
    detail:   'Antenatal diagnosis, newborn screening and early repair for babies born with a heart defect.',
    chips:    ['Blue baby / cyanosis', 'Murmur at birth', 'Feeding difficulty'],
    accent:   '#F97BB9',
    imageUrl: '/images/heart-diseases/Babies heart issue.png',
    order:    1,
    active:   true,
  },
  {
    id:       'children',
    kicker:   'Age Group',
    label:    'Children',
    age:      '1 – 9 yrs',
    icon:     'blocks',
    headline: 'Children',
    detail:   'Holes in the heart, narrowed valves and acquired heart disease — caught while the child is still growing.',
    chips:    ['Hole in the heart', 'Poor weight gain', 'Kawasaki & rheumatic'],
    accent:   '#B195FF',
    imageUrl: '/images/heart-diseases/Children heart issue.png',
    order:    2,
    active:   true,
  },
  {
    id:       'adolescents',
    kicker:   'Age Group',
    label:    'Adolescents',
    age:      '10 – 18 yrs',
    icon:     'graduation-cap',
    headline: 'Adolescents',
    detail:   'Rhythm problems, blackouts and chest pain in teenagers — plus safe-to-play clearance for sport.',
    chips:    ['Palpitations', 'Fainting in sport', 'Sports clearance'],
    accent:   '#41D6FF',
    imageUrl: '/images/heart-diseases/Adolescents.png',
    order:    3,
    active:   true,
  },
  {
    id:       'adults',
    kicker:   'Age Group',
    label:    'Adults with CHD',
    age:      '18+ yrs',
    icon:     'user-round',
    headline: 'Adults with Congenital Heart Disease',
    detail:   'Lifelong follow-up after a childhood repair, pregnancy planning and timely re-intervention.',
    chips:    ['Post-repair follow-up', 'Pregnancy planning', 'Re-intervention'],
    accent:   '#3EE68F',
    imageUrl: '/images/heart-diseases/Adults with congenital heart disease.png',
    order:    4,
    active:   true,
  },
]

/* ── Render shape ─────────────────────────────────────────────────────────── */
export interface FocusSlide {
  id:       string
  /** Small label above the headline — "Core Focus" or "Age Group" */
  kicker:   string
  /** Short name used on the navigation dots */
  label:    string
  /** Age range; empty on the core-focus slide */
  age:      string
  icon:     LucideIcon
  headline: string
  /** One sentence explaining what is treated */
  detail:   string
  /** Three short "what we look for" chips */
  chips:    string[]
  /** Drives the glow, the accent strip and the chip colours. */
  accent:   string
  /** Same colour as rgba, for soft glows */
  glow:     string
  heartScale: number
  showRepair?: boolean
  /** Path to the disease image */
  diseaseImage?: string
}

/** Turn a stored hex accent into a translucent glow colour. */
export function accentGlow(accent: string, alpha = 0.38): string {
  const hex = (accent || '#5B9BFF').trim().replace(/^#/, '')
  const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex
  const value = Number.parseInt(full, 16)
  if (full.length !== 6 || Number.isNaN(value)) return `rgba(91,155,255,${alpha})`
  return `rgba(${(value >> 16) & 255},${(value >> 8) & 255},${value & 255},${alpha})`
}

/** Convert stored slides into the shape the slider renders. */
export function toFocusSlides(slides: HeroSlide[]): FocusSlide[] {
  return slides.map((s, i) => ({
    id:          s.id || `slide-${i}`,
    kicker:      s.kicker,
    label:       s.label || s.headline,
    age:         s.age,
    icon:        resolveHeroIcon(s.icon),
    headline:    s.headline,
    detail:      s.detail,
    chips:       Array.isArray(s.chips) ? s.chips : [],
    accent:      s.accent || '#5B9BFF',
    glow:        accentGlow(s.accent),
    heartScale:  1,
    diseaseImage: s.imageUrl || undefined,
  }))
}

/** Static render data used by the older slider backup. */
export const FOCUS_SLIDES: FocusSlide[] = toFocusSlides(DEFAULT_HERO_SLIDES)

/** How long each stage stays on screen before advancing (ms). */
export const SLIDE_DURATION = 5200

/* ── Doctor credibility stats (left panel) ────────────────────────────────── */
export interface HeroStat {
  icon:  LucideIcon
  value: string
  label: string
}

/**
 * `doctorExperience` in Firestore is free text ("15+ years", "15 years", "15").
 * The stat tile is ~70px wide, so reduce it to just the number.
 */
function yearsOnly(raw: string | undefined): string {
  const m = raw?.match(/\d+/)
  return m ? `${m[0]}+` : '15+'
}

export function buildDoctorStats(doctorExperience?: string): HeroStat[] {
  return [
    { icon: Award,         value: yearsOnly(doctorExperience), label: 'Years Exp.'   },
    { icon: CalendarRange, value: '0–40',                      label: 'Yrs Age Span' },
    { icon: HeartPulse,    value: '10K+',                      label: 'CHD Cases'    },
    { icon: Star,          value: '4.9★',                      label: 'Rating'       },
  ]
}

/* ── Trust line under the CTAs ────────────────────────────────────────────── */
export const TRUST_SIGNALS = [
  'No registration needed',
  'Instant confirmation',
  'Free first consultation',
]
