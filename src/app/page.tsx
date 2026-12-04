import { getSiteSettings }      from '@/lib/firestore/settings'
import { getPublishedDiseases }  from '@/lib/firestore/diseases'
import { getPublishedCampaigns } from '@/lib/firestore/campaigns'
import { getPublishedReviews }   from '@/lib/firestore/reviews'
import { getPublishedGallery }   from '@/lib/firestore/gallery'
import { getPublishedBlogs }     from '@/lib/firestore/blogs'
import { getApprovedNGOs }       from '@/lib/firestore/ngos'
import { getHeroSlides }         from '@/lib/firestore/heroSlides'
import { homePageGraph, buildMetadata } from '@/lib/seo'
import type { Metadata } from 'next'

import HeroSection             from '@/components/home/HeroSection'
import StatsStrip              from '@/components/home/StatsStrip'
import PediatricJourneySection from '@/components/home/PediatricJourneySection'
import GovernmentSchemesSection from '@/components/home/GovernmentSchemesSection'
import VideoSection            from '@/components/home/VideoSection'
import DiseasesSection         from '@/components/home/DiseasesSection'
import MythsSection            from '@/components/home/MythsSection'
import CardiologyTypesSection  from '@/components/home/CardiologyTypesSection'
import CampaignHighlight       from '@/components/home/CampaignHighlight'
import NGOSection              from '@/components/home/NGOSection'
import BlogsPreview            from '@/components/home/BlogsPreview'
import ReviewsCarousel         from '@/components/home/ReviewsCarousel'
import GallerySection          from '@/components/home/GallerySection'
import AppointmentCTA          from '@/components/home/AppointmentCTA'
import DonateSection           from '@/components/home/DonateSection'

export const revalidate = 60

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings()
  return buildMetadata({
    title:       s.siteTitle || 'UpBeat Heart',
    description: s.siteDescription || `Expert cardiology care by ${s.doctorName}. Book appointments, learn about heart conditions, and access patient assistance programs.`,
    path:        '/',
    image:       s.ogImageUrl,
    settings:    s,
    type:        'website',
    keywords: [
      'cardiologist',
      'cardiology',
      'heart specialist',
      'heart doctor',
      s.doctorName,
      s.hospitalName,
      'heart treatment India',
      'cardiac care',
      'heart disease specialist',
      'patient assistance cardiology',
    ].filter(Boolean) as string[],
  })
}

export default async function HomePage() {
  const [settings, diseases, campaigns, reviews, gallery, blogs, ngos, heroSlides] = await Promise.all([
    getSiteSettings(),
    getPublishedDiseases(20),
    getPublishedCampaigns(3),
    getPublishedReviews(),
    getPublishedGallery(),
    getPublishedBlogs(3),
    getApprovedNGOs(),
    getHeroSlides(),
  ])

  const s  = settings.homeSections
  const hc = settings.homeContent

  // Rich @graph structured data for home page
  const graph = homePageGraph(settings)

  return (
    <>
      {/* ── Structured Data: Full @graph (Physician + Org + WebSite + WebPage) ── */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
      />

      <main>
        {/* 1. Hero — always visible */}
        <HeroSection settings={settings} slides={heroSlides} speciality={hc.hero} />

        {/* 2. Stats strip */}
        {s.stats           && <StatsStrip content={hc.stats} />}

        {/* 2a. Paediatric & congenital cardiology — 70s 3D treatment film */}
        {s.pediatricJourney && (
          <PediatricJourneySection doctorName={settings.doctorName} content={hc.pediatricJourney} />
        )}

        {/* 2b. Government schemes — Ayushman / CSI / RBSK / CGHS */}
        {s.govSchemes      && <GovernmentSchemesSection content={hc.govSchemes} />}

        {/* 3. Patient Education video */}
        {s.video           && <VideoSection settings={settings} />}

        {/* 4. Diseases section */}
        {s.diseases        && <DiseasesSection diseases={diseases} />}

        {/* 4b. CHD myths section */}
        {s.myths           && <MythsSection content={hc.myths} />}

        {/* 4c. Types of Cardiology — six specialty cards */}
        {s.cardiologyTypes && <CardiologyTypesSection content={hc.cardiologyTypes} />}

        {/* 5. Active patient assistance campaigns */}
        {s.campaigns       && <CampaignHighlight campaigns={campaigns} />}

        {/* 6. NGO partners */}
        {s.ngo             && <NGOSection ngos={ngos} />}

        {/* 7. Latest blogs */}
        {s.blogs           && <BlogsPreview blogs={blogs} />}

        {/* 8. Gallery section */}
        {s.gallery         && <GallerySection items={gallery} />}

        {/* 9. Patient reviews carousel */}
        {s.reviews         && <ReviewsCarousel reviews={reviews} />}

        {/* 10. Donate section */}
        {s.donate          && <DonateSection settings={settings} />}

        {/* 11. Book appointment CTA */}
        {s.appointment     && <AppointmentCTA settings={settings} content={hc.appointment} />}
      </main>
    </>
  )
}
