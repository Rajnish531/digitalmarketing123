import { useState } from 'react';
import { ArrowRight, ChevronDown, MessageCircle } from 'lucide-react';
import type { ServiceDefinition } from '../data/defaultServices.ts';
import { DigitalGrowthVisual } from '../components/DigitalGrowthVisual.tsx';
import { ScrollReveal } from '../components/ScrollReveal.tsx';

interface HomePageProps {
  services: Array<ServiceDefinition & { id?: string; isActive?: boolean }>;
  navigate: (to: string) => void;
}

const GROWTH_LAB_PREVIEW = [
  {
    id: 'seo_checker',
    category: 'Live Audit',
    title: 'Website SEO Checker',
    description: 'Inspect live public HTML: titles, meta descriptions, H1 hierarchy, canonicals, HTTPS, sitemap, alt tags, and Open Graph.',
  },
  {
    id: 'gmb_audit',
    category: 'Manual Checklist',
    title: 'Google Business Profile Audit',
    description: 'Evaluate profile completeness, local keywords, photo checklist, and review response readiness honestly.',
  },
  {
    id: 'social_audit',
    category: 'Manual Checklist',
    title: 'Social Media Profile Audit',
    description: 'Review bio clarity, contact paths, brand consistency, content pillars, and posting rhythm without scraping.',
  },
  {
    id: 'ads_planner',
    category: 'Interactive Calculator',
    title: 'Ads Budget Planner',
    description: 'Model transparent prospecting, testing, and retargeting splits using your own editable assumptions.',
  },
  {
    id: 'whatsapp_builder',
    category: 'Interactive Utility',
    title: 'WhatsApp Message Builder',
    description: 'Preview compliant welcome, enquiry, offer, and follow-up templates and generate safe click-to-chat URLs.',
  },
  {
    id: 'roi_calculator',
    category: 'Interactive Calculator',
    title: 'Marketing ROI Calculator',
    description: 'Calculate cost per lead, estimated customers, revenue, and gross profit using transparent formulas.',
  },
];

const HOME_FAQS = [
  {
    q: 'Are the Growth Lab audit tools genuinely free?',
    a: 'Yes. You can run preliminary checks, checklists, and calculators immediately without creating an account or paying a fee. Detailed expert reviews and ongoing management are optional paid services.',
  },
  {
    q: 'Do you guarantee Google rankings or specific lead volumes?',
    a: 'No. Search engines, ad auctions, and buyer behavior vary across industries and cities. We focus on sound technical foundations, honest reporting, disciplined testing, and fast lead follow-up.',
  },
  {
    q: 'What makes the Website SEO Checker different from generic mock tools?',
    a: 'It genuinely fetches accessible public HTML on our server with strict security checks and inspects real tags — never fabricated Lighthouse scores or random numbers.',
  },
  {
    q: 'Do you work with businesses outside India?',
    a: 'Yes. While rooted in India, our workflows, currency options (INR and USD), and reporting are built for both Indian and international clients.',
  },
  {
    q: 'Is my enquiry data kept private?',
    a: 'Yes. Lead submissions require explicit consent and are stored securely in our private PostgreSQL database accessible only to authorized GI DIGITAL administrators.',
  },
];

const INDUSTRIES = [
  'Healthcare & Clinics',
  'Education & Coaching',
  'Real Estate & Architecture',
  'Retail & D2C Brands',
  'Professional Services',
  'Hospitality & Wellness',
  'Manufacturing & B2B Exporters',
  'Local Service Businesses',
];

export function HomePage({ services, navigate }: HomePageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const rawWhatsApp = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ?? '';
  const cleanWhatsApp = rawWhatsApp.replace(/\D+/g, '');

  return (
    <div>
      {/* 1. Asymmetric Editorial Hero */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-16 md:pt-16 md:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <p className="text-xs font-semibold tracking-wider text-[#681F43]">
                GI DIGITAL by Global Infosoft · India &amp; Global
              </p>

              <h1 className="font-display text-[clamp(2.25rem,4.1vw,3.6rem)] font-semibold leading-[1.08] tracking-tight text-[#242326] text-balance">
                Your Business Deserves More Than Just Online Presence.
              </h1>

              <p className="text-base sm:text-lg text-[#5A575E] leading-relaxed max-w-xl">
                We turn digital visibility into meaningful business growth through SEO,
                advertising, automation, and intelligent marketing.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => navigate('/growth-lab?tool=seo_checker')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] rounded-sm transition-colors whitespace-nowrap"
                >
                  GET A FREE GROWTH AUDIT
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/growth-lab')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#43162F] bg-[#F3EBDD] hover:bg-[#EAE0CE] border border-[#D8CCB8] rounded-sm transition-colors whitespace-nowrap"
                >
                  EXPLORE GROWTH LAB
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#5A575E] pt-3 border-t border-[#E4DAC9]">
                <span className="whitespace-nowrap">No account needed for basic tools</span>
                <span className="whitespace-nowrap">Honest preliminary diagnostics</span>
                <span className="whitespace-nowrap">Zero guaranteed-ranking hype</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            {/* Subtle spinning copper compass ring echoing global growth arrow motif */}
            <svg
              aria-hidden="true"
              viewBox="0 0 120 120"
              className="hidden md:block w-24 h-24 absolute -top-7 -right-7 z-10 pointer-events-none animate-gi-slow-spin"
            >
              <circle
                cx="60"
                cy="60"
                r="52"
                fill="none"
                stroke="#C79A62"
                strokeWidth="1.2"
                strokeDasharray="6 8"
                strokeOpacity="0.6"
              />
              <circle cx="60" cy="8" r="3" fill="#681F43" />
              <circle cx="60" cy="112" r="2.5" fill="#C79A62" />
            </svg>

            <div className="h-full min-h-[280px] sm:min-h-[380px] rounded-sm overflow-hidden border border-[#E4DAC9] bg-[#F3EBDD]">
              <img
                src="/src/assets/images/gi_hero_artwork_1798710112191.jpg"
                alt="Architectural sculpture representing measured digital growth in warm ivory, brushed copper, and deep burgundy glass"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover animate-gi-hero-drift"
              />
            </div>
          </div>
        </div>

        {/* Full-width quiet capability strip below hero split */}
        <div className="mt-12 pt-8 border-t border-[#E4DAC9] grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="font-mono-tabular text-sm font-medium text-[#681F43]">01</div>
            <div className="font-semibold text-sm text-[#242326] mt-1">Search &amp; Local SEO</div>
            <p className="text-xs text-[#5A575E] mt-1 leading-relaxed">
              Technical clarity and local visibility grounded in clean site structure.
            </p>
          </div>
          <div>
            <div className="font-mono-tabular text-sm font-medium text-[#681F43]">02</div>
            <div className="font-semibold text-sm text-[#242326] mt-1">Paid Social Ads</div>
            <p className="text-xs text-[#5A575E] mt-1 leading-relaxed">
              Disciplined Facebook &amp; Instagram lead campaigns with clear tracking.
            </p>
          </div>
          <div>
            <div className="font-mono-tabular text-sm font-medium text-[#681F43]">03</div>
            <div className="font-semibold text-sm text-[#242326] mt-1">WhatsApp Workflows</div>
            <p className="text-xs text-[#5A575E] mt-1 leading-relaxed">
              Fast, consent-based click-to-chat journeys and reply templates.
            </p>
          </div>
          <div>
            <div className="font-mono-tabular text-sm font-medium text-[#681F43]">04</div>
            <div className="font-semibold text-sm text-[#242326] mt-1">Conversion &amp; CRM</div>
            <p className="text-xs text-[#5A575E] mt-1 leading-relaxed">
              Structured landing pages and lead pipelines so enquiries do not slip away.
            </p>
          </div>
        </div>

        {/* Interactive Animated Digital Marketing Growth Ecosystem */}
        <ScrollReveal className="mt-16" delayMs={80}>
          <DigitalGrowthVisual navigate={navigate} />
        </ScrollReveal>
      </section>

      {/* 2. Services Overview — Asymmetric numbered editorial grid */}
      <section className="bg-white border-y border-[#E4DAC9] py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-[#E4DAC9]">
            <div className="space-y-3 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#9F7541]">
                Core Capabilities
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#242326] text-balance">
                Focused digital marketing services built around enquiries.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#681F43] hover:text-[#43162F] whitespace-nowrap shrink-0"
            >
              View all 8 services
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 border-b border-[#E4DAC9]">
            {services.slice(0, 8).map((service, idx) => (
              <div
                key={service.slug}
                className="py-8 md:p-7 md:border-b md:border-r border-[#E4DAC9] flex flex-col justify-between gap-6 hover:bg-[#FAF6F0]/70 transition-colors"
              >
                <div className="space-y-3">
                  <div className="font-mono-tabular text-xs font-medium text-[#9F7541]">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#242326] leading-snug">
                    {service.shortTitle}
                  </h3>
                  <p className="text-sm text-[#5A575E] leading-relaxed">
                    {service.summary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/services/${service.slug}`)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#681F43] hover:text-[#43162F] self-start"
                >
                  Explore scope
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Growth Lab Showcase — Our Main USP */}
      <section className="py-20 max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-12">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold tracking-wider text-[#681F43]">
              GI DIGITAL Growth Lab
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#242326] text-balance">
              Test practical preliminary audit tools before hiring anyone.
            </h2>
            <p className="text-sm sm:text-base text-[#5A575E] leading-relaxed max-w-xl">
              Every tool clearly states whether it runs a live public HTML inspection, a guided
              manual checklist, or an interactive planning calculation. No fake scores, no forced
              signup wall.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigate('/growth-lab')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#FAF6F0] bg-[#43162F] hover:bg-[#681F43] rounded-sm transition-colors"
              >
                Open All 8 Growth Lab Tools
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/9] rounded-sm overflow-hidden border border-[#E4DAC9] bg-[#242326]">
              <img
                src="/src/assets/images/gi_growth_lab_editorial_1798710113220.jpg"
                alt="Editorial strategy table with ivory paper grids, burgundy notebook, and copper architectural ruler"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <ScrollReveal className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GROWTH_LAB_PREVIEW.map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => navigate(`/growth-lab?tool=${tool.id}`)}
              className="text-left bg-white border border-[#E4DAC9] hover:border-[#681F43] hover:-translate-y-0.5 rounded-sm p-6 flex flex-col justify-between gap-5 transition-all duration-200 group"
            >
              <div className="space-y-2.5">
                <div className="text-xs font-medium text-[#9F7541]">{tool.category}</div>
                <h3 className="font-display text-xl font-semibold text-[#242326] group-hover:text-[#681F43] transition-colors">
                  {tool.title}
                </h3>
                <p className="text-sm text-[#5A575E] leading-relaxed">{tool.description}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#681F43]">
                Try tool
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
          ))}
        </ScrollReveal>
      </section>

      {/* 4. How It Works */}
      <section id="how-it-works" className="bg-[#43162F] text-[#F3EBDD] py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold tracking-wider text-[#C79A62]">How We Work</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#FAF6F0] text-balance">
              From honest preliminary review to disciplined execution.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 border-t border-white/15 pt-10">
            {[
              {
                step: '01',
                title: 'Run a Preliminary Check',
                detail: 'Use Growth Lab tools to inspect your website HTML, local profile checklist, or ad economics immediately.',
              },
              {
                step: '02',
                title: 'Share Business Goals',
                detail: 'Optionally request a detailed expert review with your city, service priority, and budget comfort.',
              },
              {
                step: '03',
                title: 'Receive a Clear Plan',
                detail: 'We review every enquiry manually and prepare a prioritized roadmap with transparent scope and limitations.',
              },
              {
                step: '04',
                title: 'Execute & Measure',
                detail: 'Implement fixes, launch tracked campaigns, and monitor actual enquiry quality through clean follow-up.',
              },
            ].map((item) => (
              <div key={item.step} className="space-y-3">
                <div className="font-mono-tabular text-sm text-[#C79A62]">{item.step}</div>
                <h3 className="font-display text-xl font-semibold text-[#FAF6F0]">{item.title}</h3>
                <p className="text-sm text-[#DFD5C5] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us + Honesty Commitment */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-sm overflow-hidden border border-[#E4DAC9] bg-[#F3EBDD]">
              <img
                src="/src/assets/images/gi_strategy_workspace_1798710112581.jpg"
                alt="Calm editorial agency meeting room with warm ivory walls, burgundy chairs, dark graphite table, and copper light"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold tracking-wider text-[#9F7541]">
              Why GI DIGITAL
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#242326] text-balance">
              Built on plain reporting and zero fabricated proof.
            </h2>
            <p className="text-sm sm:text-base text-[#5A575E] leading-relaxed">
              Many agency websites display invented client logos, placeholder star ratings, and
              guaranteed ranking promises. We intentionally omit unverified claims. Case studies
              and client outcomes are published here only when real, verifiable project data is
              approved for sharing.
            </p>

            <ul className="space-y-4 pt-2 border-t border-[#E4DAC9]">
              <li className="flex gap-4">
                <span className="font-mono-tabular text-xs font-medium text-[#681F43] pt-1">01</span>
                <div>
                  <div className="text-sm font-semibold text-[#242326]">Clear Scope Before Spend</div>
                  <p className="text-sm text-[#5A575E] mt-0.5">
                    Every proposal separates technical fixes, content deliverables, and optional paid ad spend.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="font-mono-tabular text-xs font-medium text-[#681F43] pt-1">02</span>
                <div>
                  <div className="text-sm font-semibold text-[#242326]">Ownership Stays With You</div>
                  <p className="text-sm text-[#5A575E] mt-0.5">
                    Your website domain, ad accounts, pixel history, and enquiry database remain yours.
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <span className="font-mono-tabular text-xs font-medium text-[#681F43] pt-1">03</span>
                <div>
                  <div className="text-sm font-semibold text-[#242326]">Consent-First Lead Systems</div>
                  <p className="text-sm text-[#5A575E] mt-0.5">
                    No unsolicited WhatsApp blasting or purchased email lists — just clean inbound growth.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 6. Industries Served */}
      <section className="bg-[#F3EBDD] border-y border-[#E4DAC9] py-16">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#242326]">
              Industries We Support
            </h2>
            <p className="text-sm text-[#5A575E]">
              Practical search, advertising, and enquiry workflows across local and B2B markets.
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-8 gap-y-4 border-t border-[#D8CCB8] pt-6">
            {INDUSTRIES.map((ind) => (
              <div key={ind} className="text-sm font-medium text-[#242326] py-1.5 border-b border-[#D8CCB8]/60">
                {ind}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQs */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 py-20 space-y-8">
        <div className="space-y-2 text-center">
          <p className="text-xs font-semibold tracking-wider text-[#9F7541]">Common Questions</p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#242326]">
            Straight answers before we start.
          </h2>
        </div>

        <div className="divide-y divide-[#E4DAC9] border-y border-[#E4DAC9]">
          {HOME_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left text-base font-semibold text-[#242326] hover:text-[#681F43] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-[#681F43] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm text-[#5A575E] leading-relaxed max-w-2xl">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. Final Enquiry CTA Band */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="bg-[#681F43] text-[#FAF6F0] rounded-sm p-8 sm:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-balance">
              First make it work. Then make it big.
            </h2>
            <p className="text-sm sm:text-base text-[#EBDCE3] leading-relaxed">
              Run a free preliminary check in Growth Lab or request a tailored proposal from our
              team at GI DIGITAL.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold bg-[#F3EBDD] text-[#43162F] hover:bg-white rounded-sm transition-colors whitespace-nowrap"
            >
              Request a Proposal
              <ArrowRight className="w-4 h-4" />
            </button>
            {cleanWhatsApp && (
              <a
                href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                  'Hello GI DIGITAL, I would like to request a growth consultation.',
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-semibold border border-[#C79A62] text-[#FAF6F0] hover:bg-[#43162F] rounded-sm transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 text-[#C79A62]" />
                WhatsApp Us
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
