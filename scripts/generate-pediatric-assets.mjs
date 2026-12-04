/**
 * generate-pediatric-assets.mjs
 *
 * Builds the transparent vector artwork used by the "Pediatric Journey"
 * homepage section. Everything is plain SVG so it stays crisp at any size,
 * keeps a transparent background, and can be layered inside the 3D scene.
 *
 * Run:  node scripts/generate-pediatric-assets.mjs
 * Out:  public/assets/pediatric/*.svg
 */

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outDir = resolve(__dirname, '../public/assets/pediatric')
mkdirSync(outDir, { recursive: true })

const BODY = 'M 268 258 C 210 258 168 292 146 344 C 118 412 128 496 166 566 C 198 626 252 664 306 664 C 350 664 384 632 410 586 C 446 522 468 446 468 378 C 468 318 444 278 402 260 C 366 244 322 240 292 244 C 282 246 274 250 268 258 Z'

const AORTA = 'M 356 296 C 350 234 362 180 398 154 C 432 130 478 138 500 170 C 514 190 516 216 510 242'
const PULMONARY = 'M 320 292 C 298 230 278 186 242 164 C 208 144 170 154 150 184'
const SVC = 'M 262 272 C 254 214 258 174 268 140'
const IVC = 'M 212 556 C 206 600 208 642 216 676'
const ATRIAL = 'M 268 258 C 246 228 212 218 190 234 C 168 250 164 282 176 304 C 188 326 216 330 236 314'

const AORTA_BRANCHES = [
  'M 400 150 C 398 124 396 108 390 94',
  'M 438 138 C 442 116 448 102 456 90',
  'M 474 148 C 484 130 494 118 506 108',
]
const AORTA_DESCENDING = 'M 510 238 C 508 292 498 330 482 360 C 472 380 464 398 458 416'
const PA_BRANCHES = [
  'M 152 182 C 134 214 122 250 116 288',
  'M 168 192 C 196 220 214 252 224 290',
]

const SEPTUM = 'M 302 262 C 296 330 300 404 316 486 C 324 526 328 560 330 592'
const AV_GROOVE = 'M 172 340 C 240 372 330 378 452 332'
const CORONARIES = [
  'M 330 300 C 300 350 280 420 268 500',
  'M 300 380 C 340 400 372 430 392 470',
  'M 250 470 C 280 500 300 530 310 570',
]

const CHAMBERS = [
  { cx: 224, cy: 330, rx: 48, ry: 56 },
  { cx: 264, cy: 474, rx: 66, ry: 90 },
  { cx: 380, cy: 312, rx: 44, ry: 42 },
  { cx: 388, cy: 472, rx: 58, ry: 92 },
]

/* ── Shared defs ──────────────────────────────────────────────────────── */
const commonDefs = `
  <radialGradient id="hb" cx="38%" cy="28%" r="80%">
    <stop offset="0%" stop-color="#ff93a8"/>
    <stop offset="26%" stop-color="#e63a5f"/>
    <stop offset="62%" stop-color="#b21d45"/>
    <stop offset="100%" stop-color="#5c0c2b"/>
  </radialGradient>
  <linearGradient id="hv" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#ff9aab"/>
    <stop offset="40%" stop-color="#d92b54"/>
    <stop offset="100%" stop-color="#70112f"/>
  </linearGradient>
  <linearGradient id="hp" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#b05f8b"/>
    <stop offset="100%" stop-color="#45142f"/>
  </linearGradient>
  <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stop-color="#9df4ff"/>
    <stop offset="55%" stop-color="#18B8E6" stop-opacity=".45"/>
    <stop offset="100%" stop-color="#18B8E6" stop-opacity=".08"/>
  </linearGradient>
  <radialGradient id="halo" cx="50%" cy="45%" r="55%">
    <stop offset="0%" stop-color="#18B8E6" stop-opacity=".35"/>
    <stop offset="60%" stop-color="#1565D8" stop-opacity=".12"/>
    <stop offset="100%" stop-color="#1565D8" stop-opacity="0"/>
  </radialGradient>
  <filter id="soft" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="20"/>
  </filter>
  <clipPath id="bodyClip"><path d="${BODY}"/></clipPath>
  <pattern id="scan" width="7" height="7" patternUnits="userSpaceOnUse">
    <path d="M0 7H7" stroke="#ffffff" stroke-opacity=".055" stroke-width="1"/>
  </pattern>
`

/* ── 1. Painted heart ─────────────────────────────────────────────────── */
const heart = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 700" width="600" height="700" fill="none">
  <defs>${commonDefs}</defs>

  <!-- atmosphere -->
  <ellipse cx="300" cy="430" rx="250" ry="270" fill="url(#halo)" opacity=".9"/>

  <!-- great vessels -->
  <g stroke-linecap="round" fill="none">
    <path d="${PULMONARY}" stroke="#3b1027" stroke-width="38" opacity=".9"/>
    <path d="${PULMONARY}" stroke="url(#hp)" stroke-width="32"/>
    <path d="${PULMONARY}" stroke="#ffb6c4" stroke-opacity=".18" stroke-width="6"/>
    ${PA_BRANCHES.map(b => `<path d="${b}" stroke="#3b1027" stroke-width="26"/>`).join('\n    ')}
    ${PA_BRANCHES.map(b => `<path d="${b}" stroke="url(#hp)" stroke-width="20"/>`).join('\n    ')}

    <path d="${AORTA_DESCENDING}" stroke="#4a0b22" stroke-width="54" opacity=".75"/>
    <path d="${AORTA_DESCENDING}" stroke="url(#hv)" stroke-width="46" opacity=".92"/>

    <path d="${AORTA}" stroke="#4a0b22" stroke-width="56" opacity=".9"/>
    <path d="${AORTA}" stroke="url(#hv)" stroke-width="48"/>
    <path d="${AORTA}" stroke="#ffd0d8" stroke-opacity=".22" stroke-width="8" transform="translate(-7 -8)"/>

    ${AORTA_BRANCHES.map(b => `<path d="${b}" stroke="url(#hv)" stroke-width="13"/>`).join('\n    ')}

    <path d="${SVC}" stroke="#4a0b22" stroke-width="30" opacity=".85"/>
    <path d="${SVC}" stroke="url(#hv)" stroke-width="24"/>
    <path d="${IVC}" stroke="#4a0b22" stroke-width="32" opacity=".85"/>
    <path d="${IVC}" stroke="url(#hv)" stroke-width="26"/>
  </g>

  <!-- body -->
  <path d="${BODY}" fill="url(#hb)"/>

  <!-- surface shading, clipped to the silhouette -->
  <g clip-path="url(#bodyClip)">
    <rect width="600" height="700" fill="url(#scan)"/>
    <ellipse cx="236" cy="330" rx="188" ry="210" fill="#ffffff" opacity=".07"/>
    <path d="M 382 246 C 470 330 482 476 398 604 L 620 720 L 620 180 Z" fill="#2a0614" opacity=".42"/>
    <path d="M 128 300 C 190 250 268 244 330 258 L 300 320 C 236 310 176 330 128 382 Z" fill="#ffb0bd" opacity=".10"/>

    <!-- atrial appendage -->
    <path d="${ATRIAL}" fill="url(#hv)" opacity=".92"/>
    <path d="${ATRIAL}" stroke="#5c0c2b" stroke-opacity=".4" stroke-width="2"/>

    <!-- chambers and grooves -->
    <path d="${AV_GROOVE}" stroke="#5c0c2b" stroke-opacity=".3" stroke-width="4"/>
    <path d="${AV_GROOVE}" stroke="#ffc2cc" stroke-opacity=".1" stroke-width="1.5"/>
    <path d="${SEPTUM}" stroke="#4d0a22" stroke-opacity=".38" stroke-width="5"/>
    <path d="${SEPTUM}" stroke="#ffb3c0" stroke-opacity=".14" stroke-width="1.5"/>
    <path d="M 190 540 C 220 578 250 606 282 622 C 250 610 214 578 182 536 Z" fill="#3f0a1d" opacity=".28"/>
    ${CORONARIES.map(c => `<path d="${c}" stroke="#ff9aa8" stroke-opacity=".32" stroke-width="3" stroke-linecap="round"/>`).join('\n    ')}

    <!-- ventricle glints -->
    <path d="M 196 470 C 226 512 252 560 268 610" stroke="#ffd6de" stroke-opacity=".22" stroke-width="9" stroke-linecap="round"/>
    <path d="M 404 384 C 396 440 380 494 350 544" stroke="#ffd6de" stroke-opacity=".12" stroke-width="14" stroke-linecap="round"/>
  </g>

  <!-- rim light -->
  <path d="${BODY}" stroke="url(#rim)" stroke-width="2.6" stroke-opacity=".7"/>
  <path d="M 156 352 C 138 424 152 500 196 566" stroke="#9df4ff" stroke-opacity=".42" stroke-width="4" stroke-linecap="round"/>
  <path d="M 236 246 C 268 238 304 238 336 246" stroke="#ffe3e8" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/>
</svg>
`

/* ── 2. Holographic wireframe shell (depth layer) ─────────────────────── */
const wireframe = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 700" width="600" height="700" fill="none">
  <defs>
    <linearGradient id="wf" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#9df4ff"/>
      <stop offset="55%" stop-color="#18B8E6"/>
      <stop offset="100%" stop-color="#1565D8"/>
    </linearGradient>
    <filter id="wfGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="5" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <g stroke="url(#wf)" stroke-width="2" opacity=".85" filter="url(#wfGlow)" stroke-linecap="round">
    <path d="${BODY}"/>
    <path d="${AORTA}"/>
    <path d="${PULMONARY}"/>
    <path d="${SVC}"/>
    <path d="${IVC}"/>
    ${AORTA_BRANCHES.map(b => `<path d="${b}"/>`).join('\n    ')}
    <path d="${ATRIAL}"/>
    <path d="${SEPTUM}" stroke-opacity=".55"/>
    <path d="${AV_GROOVE}" stroke-opacity=".4"/>
  </g>
  <g stroke="url(#wf)" fill="none" stroke-width="1" opacity=".38">
    ${[300, 360, 420, 480, 540, 600].map(y => `<path d="M ${150 + (y - 300) * 0.12} ${y} C 260 ${y - 25} 360 ${y + 25} ${455 - (y - 300) * 0.16} ${y - 6}"/>`).join('\n    ')}
    ${CHAMBERS.map(c => `<ellipse cx="${c.cx}" cy="${c.cy}" rx="${c.rx}" ry="${c.ry}"/>`).join('\n    ')}
  </g>
</svg>
`

/* ── 3. Perspective grid backdrop ─────────────────────────────────────── */
const gridLines = []
const vp = { x: 760, y: 220 }
for (let x = -400; x <= 2000; x += 70) {
  gridLines.push(`<path d="M ${vp.x} ${vp.y} L ${x} 900"/>`)
}
for (let i = 0; i < 15; i++) {
  const t = i / 14
  const y = vp.y + Math.pow(t, 2.1) * 680
  gridLines.push(`<ellipse cx="${vp.x}" cy="${y}" rx="${180 + t * 1500}" ry="${12 + t * 150}"/>`)
}
const grid = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1520 900" width="1520" height="900" fill="none">
  <defs>
    <radialGradient id="fade" cx="50%" cy="60%" r="65%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity=".9"/>
      <stop offset="65%" stop-color="#ffffff" stop-opacity=".35"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <mask id="m"><rect width="1520" height="900" fill="url(#fade)"/></mask>
    <linearGradient id="gl" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#18B8E6" stop-opacity=".65"/>
      <stop offset="100%" stop-color="#1565D8" stop-opacity=".18"/>
    </linearGradient>
  </defs>
  <g mask="url(#m)" stroke="url(#gl)" stroke-width="1.2" opacity=".55">
    ${gridLines.join('\n    ')}
  </g>
</svg>
`

const files = {
  'heart-hologram.svg': heart,
  'heart-wireframe.svg': wireframe,
  'holo-grid.svg': grid,
}

for (const [name, contents] of Object.entries(files)) {
  writeFileSync(resolve(outDir, name), contents, 'utf8')
  console.log(`✓ generated public/assets/pediatric/${name} (${(contents.length / 1024).toFixed(1)} kB)`)
}
