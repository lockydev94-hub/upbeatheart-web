/**
 * Home-page section copy — defaults and merge helper.
 *
 * The admin dashboard edits `settings/site.homeContent` from Admin → Website.
 * These defaults mirror the shipped copy, so the site keeps working before the
 * first save and when individual fields are missing.
 */
import type { HomeContent } from '@/types/firestore'

export const DEFAULT_HOME_CONTENT: HomeContent = {
  hero: {
    eyebrow: 'Speciality',
    title:   'Paediatric Cardiology',
    lead:    'Focuses on',
    summary: 'One heart specialist for the whole journey — from the first scan to adult life.',
  },
  stats: {
    label: 'Trusted by thousands across the region',
    items: [
      { value: 1000, suffix: '+', label: 'Patients Treated',  desc: 'Lives touched through expert cardiology care' },
      { value: 10,   suffix: '+', label: 'Years Experience',  desc: 'Over a decade of dedicated cardiac specialisation' },
      { value: 150,  suffix: '+', label: 'Campaigns Funded',  desc: 'Patient assistance cases successfully supported' },
      { value: 5,    suffix: '+', label: 'NGO Partners',      desc: 'Trusted organisations in our care network' },
    ],
  },
  govSchemes: {
    eyebrow:        'Support Our Cause',
    titlePrefix:    'Cardiac care made',
    titleHighlight: 'affordable',
    titleSuffix:    '.',
    subtitle:       'We accept India’s major government and professional-body programs so that cost is never the reason you delay a heart check-up.',
    items: [
      {
        abbr:       'PM-JAY',
        title:      'Ayushman Bharat',
        subtitle:   "India's flagship health cover",
        blurb:      'Up to ₹5 lakh per family per year for secondary and tertiary care — cashless treatment at empanelled hospitals.',
        coverage:   '₹5 Lakh',
        eligible:   'Families listed in SECC database',
        highlights: ['Cashless hospitalisation', 'Pre-existing conditions covered', 'Pan-India portability'],
      },
      {
        abbr:       'CSI',
        title:      'Cardiological Society of India',
        subtitle:   'National cardiac professional body',
        blurb:      "Active member of India's premier cardiology society — care aligned with national protocols and continuing cardiac education.",
        coverage:   '',
        eligible:   'All patients at par rates',
        highlights: ['MCI-recognised protocols', 'CME-accredited practice', 'Evidence-based treatment plans'],
      },
      {
        abbr:       'RBSK',
        title:      'Rashtriya Bal Swasthya Karyakram',
        subtitle:   'National child health mission',
        blurb:      'Free screening, early treatment and follow-up for children 0–18 years — including congenital & acquired heart disease.',
        coverage:   '0–18 yrs',
        eligible:   'All children, school-based screening',
        highlights: ['Congenital heart screening', 'Free cardiac surgery referral', 'School health-camp tie-up'],
      },
      {
        abbr:       'CGHS',
        title:      'Central Government Health Scheme',
        subtitle:   'For central-govt employees & pensioners',
        blurb:      'Comprehensive OPD, indoor and investigations cover for serving / retired central government employees and their dependents.',
        coverage:   '',
        eligible:   'CGHS card holders & dependents',
        highlights: ['Cashless OPD & IPD', 'Reimbursement for procedures', 'Investigations empanelled'],
      },
    ],
  },
  myths: {
    eyebrow:        'Debunking Heart Myths',
    titlePrefix:    'Myths',
    titleHighlight: 'About Congenital Heart',
    titleSuffix:    'Disease',
    subtitle:       'Believing a myth can be as dangerous as the disease itself. Here are the most common ones — so you can tell fact from fiction.',
    items: [
      {
        title: 'Not every cardiologist treats every condition',
        body:  'Congenital heart disease needs a specialist who understands CHD — not every cardiac doctor treats it.',
      },
      {
        title: 'All holes in the heart close on their own',
        body:  'Some defects never close and silently damage the heart over time. Only a doctor can say if one will.',
      },
      {
        title: 'CHD only affects children',
        body:  'Thousands of adults live with congenital defects. Care does not stop when childhood does.',
      },
      {
        title: 'High cholesterol only affects adults',
        body:  'Cholesterol problems can quietly begin young — and high cholesterol is only one of many heart-disease risk factors.',
      },
    ],
  },
  cardiologyTypes: {
    eyebrow:        'The Six Pillars of Cardiac Care',
    titlePrefix:    'Types of',
    titleHighlight: 'Cardiology',
    titleSuffix:    '',
    subtitle:       'Heart medicine is a deep field. Each branch trains for a different problem — here is every specialty you might meet, in plain language.',
    items: [
      {
        subtitle:   'For everyday heart care',
        title:      'General Cardiology',
        blurb:      'Comprehensive evaluation of chest pain, palpitations, blood pressure and risk factors — your first stop for any heart concern.',
        highlights: ['ECG & Echo review', 'BP / cholesterol plan', 'Second-opinion consult'],
      },
      {
        subtitle:   'Adult procedures & stents',
        title:      'Interventional Cardiology',
        blurb:      'Catheter-based treatment of blocked arteries — angioplasty and stenting performed without open surgery, faster recovery, smaller scars.',
        highlights: ['Angioplasty & stenting', 'Complex coronary work', 'Heart-team decision support'],
      },
      {
        subtitle:   'Heart rhythm specialists',
        title:      'Electrophysiology',
        blurb:      'Diagnosis and treatment of irregular heartbeats — ablation, device implantation and rhythm drug therapy for safer, steadier living.',
        highlights: ['AF / SVT / VT ablation', 'Pacemaker & ICD care', 'Holter & loop monitoring'],
      },
      {
        subtitle:   'Stop problems before they start',
        title:      'Preventive Cardiology',
        blurb:      'Lipid, diabetes, lifestyle and family-risk programs built around you — precise risk scoring, structured reduction, regular follow-up.',
        highlights: ['10-year risk score', 'Lipid & apo-B management', 'Lifestyle coaching'],
      },
      {
        subtitle:   'Hearts from newborn to teen',
        title:      'Paediatric Cardiology',
        blurb:      'Evaluation of murmurs, congenital heart disease and chest symptoms in children — with parents fully briefed at every step.',
        highlights: ['Newborn screening', 'CHD follow-up', 'School & sports clearance'],
      },
      {
        subtitle:   'See the heart in detail',
        title:      'Cardiac Imaging',
        blurb:      'Echocardiography, stress imaging and CT/MRI of the heart performed and interpreted by a cardiologist — reports your doctor can act on.',
        highlights: ['2D & 3D echocardiography', 'Treadmill / stress echo', 'CT coronary angiography'],
      },
    ],
  },
  pediatricJourney: {
    eyebrow:        'Paediatric & congenital cardiology · 3D case film',
    titlePrefix:    'From the first scan to a',
    titleHighlight: 'full childhood.',
    titleSuffix:    '',
    subtitle:       '{doctor} treats children born with holes, narrow valves and complex congenital heart disease. This is the treatment path, shown in 42 seconds of 3D.',
    treatments: [
      'Device closure — ASD / VSD / PDA',
      'Balloon valvuloplasty',
      'Stenting for coarctation',
      'Coil embolisation — MAPCAs',
      'Diagnostic cardiac catheterisation',
      'Fetal & paediatric echocardiography',
    ],
    chapters: [
      {
        title:   'A murmur, a question',
        summary: 'Screening and a careful exam pick up the first clue — a murmur or a low oxygen reading.',
        detail:  'Pulse oximetry, feeding and growth history, and a focused cardiac examination tell us whether a child needs imaging.',
      },
      {
        title:   'Seeing the defect in 3D',
        summary: 'Paediatric echo maps the hole — its size, position and shunt — before any decision is made.',
        detail:  '2D and colour-Doppler echocardiography measure the VSD, ASD or PDA and show how much work each chamber is doing.',
      },
      {
        title:   'Planning the route',
        summary: 'In the cath lab, a fine catheter measures pressures and confirms a device can close the hole.',
        detail:  'Femoral venous access → IVC → right atrium → across the defect. Pressure and shunt measurements choose the device size.',
      },
      {
        title:   'Closing the hole',
        summary: 'A collapsible occluder unfolds on both sides of the defect and seals it from within.',
        detail:  'The device is positioned under fluoroscopy and echo, checked for stability, then released — no open-heart surgery, no sternal scar.',
      },
      {
        title:   'Confirming the repair',
        summary: 'Repeat imaging shows no leftover shunt. Oxygen saturation climbs and the heart works less.',
        detail:  'A final angiogram checks the device, nearby valves and blood flow before the catheter is gently removed.',
      },
      {
        title:   'Growing up strong',
        summary: 'Most children go home the next day and return to school, play and regular follow-up.',
        detail:  'Follow-up visits track rhythm, device position and growth — often continuing into adult congenital heart care.',
      },
    ],
  },
  appointment: {
    titlePrefix:    'Your Heart Deserves',
    titleHighlight: 'Expert Care',
    subtitle:       "Book your consultation in minutes — no registration required. We'll confirm your slot within 2 hours.",
  },
}

/** Merge a possibly-partial stored document with the built-in copy. */
export function mergeHomeContent(raw: unknown): HomeContent {
  const stored = (raw && typeof raw === 'object' ? raw : {}) as Partial<HomeContent>
  const d = DEFAULT_HOME_CONTENT
  const text = (v: unknown, fallback: string) =>
    typeof v === 'string' && v.trim() ? v : fallback
  const heading = (key: 'govSchemes' | 'myths' | 'cardiologyTypes' | 'pediatricJourney') => {
    const s = (stored[key] ?? {}) as Partial<HomeContent[typeof key]>
    return {
      eyebrow:        text(s.eyebrow, d[key].eyebrow),
      titlePrefix:    text(s.titlePrefix, d[key].titlePrefix),
      titleHighlight: text(s.titleHighlight, d[key].titleHighlight),
      titleSuffix:    typeof s.titleSuffix === 'string' ? s.titleSuffix : d[key].titleSuffix,
      subtitle:       text(s.subtitle, d[key].subtitle),
    }
  }

  const storedStats = Array.isArray(stored.stats?.items) ? stored.stats.items : []
  const storedSchemes = Array.isArray(stored.govSchemes?.items) ? stored.govSchemes.items : []
  const storedMyths = Array.isArray(stored.myths?.items) ? stored.myths.items : []
  const storedCardio = Array.isArray(stored.cardiologyTypes?.items) ? stored.cardiologyTypes.items : []

  return {
    hero: {
      eyebrow: text(stored.hero?.eyebrow, d.hero.eyebrow),
      title:   text(stored.hero?.title, d.hero.title),
      lead:    text(stored.hero?.lead, d.hero.lead),
      summary: text(stored.hero?.summary, d.hero.summary),
    },
    stats: {
      label: text(stored.stats?.label, d.stats.label),
      items: storedStats.length
        ? storedStats.map((s, i) => ({
            value:  typeof s.value === 'number' ? s.value : (d.stats.items[i]?.value ?? 0),
            suffix: text(s.suffix, d.stats.items[i]?.suffix ?? ''),
            label:  text(s.label, d.stats.items[i]?.label ?? `Stat ${i + 1}`),
            desc:   text(s.desc, d.stats.items[i]?.desc ?? ''),
          }))
        : d.stats.items,
    },
    govSchemes: {
      ...heading('govSchemes'),
      items: storedSchemes.length
        ? storedSchemes.map((s, i) => ({
            abbr:       text(s.abbr, d.govSchemes.items[i]?.abbr ?? ''),
            title:      text(s.title, d.govSchemes.items[i]?.title ?? `Scheme ${i + 1}`),
            subtitle:   text(s.subtitle, d.govSchemes.items[i]?.subtitle ?? ''),
            blurb:      text(s.blurb, d.govSchemes.items[i]?.blurb ?? ''),
            coverage:   typeof s.coverage === 'string' ? s.coverage : (d.govSchemes.items[i]?.coverage ?? ''),
            eligible:   text(s.eligible, d.govSchemes.items[i]?.eligible ?? ''),
            highlights: Array.isArray(s.highlights) ? s.highlights.filter(Boolean) : (d.govSchemes.items[i]?.highlights ?? []),
          }))
        : d.govSchemes.items,
    },
    myths: {
      ...heading('myths'),
      items: storedMyths.length
        ? storedMyths.map((m, i) => ({
            title: text(m.title, d.myths.items[i]?.title ?? `Myth ${i + 1}`),
            body:  text(m.body, d.myths.items[i]?.body ?? ''),
          }))
        : d.myths.items,
    },
    cardiologyTypes: {
      ...heading('cardiologyTypes'),
      items: storedCardio.length
        ? storedCardio.map((c, i) => ({
            subtitle:   text(c.subtitle, d.cardiologyTypes.items[i]?.subtitle ?? ''),
            title:      text(c.title, d.cardiologyTypes.items[i]?.title ?? `Specialty ${i + 1}`),
            blurb:      text(c.blurb, d.cardiologyTypes.items[i]?.blurb ?? ''),
            highlights: Array.isArray(c.highlights) ? c.highlights.filter(Boolean) : (d.cardiologyTypes.items[i]?.highlights ?? []),
          }))
        : d.cardiologyTypes.items,
    },
    pediatricJourney: {
      ...heading('pediatricJourney'),
      treatments: d.pediatricJourney.treatments.map((fallback, i) =>
        text(stored.pediatricJourney?.treatments?.[i], fallback),
      ),
      chapters: d.pediatricJourney.chapters.map((fallback, i) => ({
        title:   text(stored.pediatricJourney?.chapters?.[i]?.title, fallback.title),
        summary: text(stored.pediatricJourney?.chapters?.[i]?.summary, fallback.summary),
        detail:  text(stored.pediatricJourney?.chapters?.[i]?.detail, fallback.detail),
      })),
    },
    appointment: {
      titlePrefix:    text(stored.appointment?.titlePrefix, d.appointment.titlePrefix),
      titleHighlight: text(stored.appointment?.titleHighlight, d.appointment.titleHighlight),
      subtitle:       text(stored.appointment?.subtitle, d.appointment.subtitle),
    },
  }
}
