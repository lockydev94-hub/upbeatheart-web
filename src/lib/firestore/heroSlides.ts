/**
 * getHeroSlides()
 * Reads the admin-managed homepage slider from Firestore: `heroSlides`.
 *
 * Slides are sorted by their `order` field in JS (no composite index needed).
 * If the collection has never been populated, or every slide is switched off,
 * the built-in defaults are returned so the hero always has content.
 *
 * Cache: tags ['content', 'hero-slides'] — the admin API route already busts
 * 'content' after any content save; ISR revalidate: 60 is the safety net.
 */
import { unstable_cache } from 'next/cache'

import { getAdminDb } from '@/lib/firebase-admin'
import { sanitizeForClient } from '@/lib/sanitize'
import { DEFAULT_HERO_SLIDES } from '@/components/home/hero/heroData'
import type { HeroSlide } from '@/types/firestore'

function normalize(id: string, raw: Record<string, unknown>, index: number): HeroSlide {
  return {
    id,
    kicker:   typeof raw.kicker   === 'string' ? raw.kicker   : '',
    label:    typeof raw.label    === 'string' ? raw.label    : '',
    age:      typeof raw.age      === 'string' ? raw.age      : '',
    icon:     (typeof raw.icon    === 'string' ? raw.icon     : 'heart-pulse') as HeroSlide['icon'],
    headline: typeof raw.headline === 'string' ? raw.headline : '',
    detail:   typeof raw.detail   === 'string' ? raw.detail   : '',
    chips:    Array.isArray(raw.chips) ? raw.chips.filter((c): c is string => typeof c === 'string') : [],
    accent:   typeof raw.accent   === 'string' && raw.accent ? raw.accent : '#5B9BFF',
    imageUrl: typeof raw.imageUrl === 'string' ? raw.imageUrl : '',
    order:    typeof raw.order    === 'number' ? raw.order : index,
    active:   raw.active !== false,
  }
}

async function fetchHeroSlides(): Promise<HeroSlide[]> {
  try {
    const db = getAdminDb()
    const snap = await db.collection('heroSlides').get()

    // Collection never configured → show the built-in slider.
    if (snap.empty) return DEFAULT_HERO_SLIDES

    const slides = snap.docs
      .map((d, i) => normalize(d.id, sanitizeForClient(d.data()) as Record<string, unknown>, i))
      .filter((s) => s.headline)
      .sort((a, b) => a.order - b.order)

    const active = slides.filter((s) => s.active)
    return active.length ? active : DEFAULT_HERO_SLIDES
  } catch (e) {
    console.error('[heroSlides] fetch error:', e)
    return DEFAULT_HERO_SLIDES
  }
}

export const getHeroSlides = unstable_cache(
  fetchHeroSlides,
  ['hero-slides'],
  { revalidate: 60, tags: ['content', 'hero-slides'] },
)
