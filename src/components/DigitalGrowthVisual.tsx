import { useEffect, useState } from 'react';
import { ArrowRight, Globe, MessageCircle, Search, Target, Users } from 'lucide-react';

interface FunnelStage {
  id: string;
  label: string;
  channel: string;
  description: string;
  action: string;
  href: string;
  icon: typeof Search;
}

const STAGES: FunnelStage[] = [
  {
    id: 'seo',
    label: 'Discoverability',
    channel: 'SEO & Local Search',
    description:
      'Clean technical HTML, structured headings, local categories, and helpful content make your business easy to find.',
    action: 'Inspect your website HTML',
    href: '/growth-lab?tool=seo_checker',
    icon: Search,
  },
  {
    id: 'ads',
    label: 'Targeted Reach',
    channel: 'Meta & Search Ads',
    description:
      'Disciplined prospecting and retargeting bring relevant visitors to a clear offer page without blind boosting.',
    action: 'Plan an ad budget split',
    href: '/growth-lab?tool=ads_planner',
    icon: Target,
  },
  {
    id: 'landing',
    label: 'Conversion Page',
    channel: 'Web & Landing Pages',
    description:
      'Fast, mobile-first pages match visitor intent with straightforward scope, trust signals, and consent-based forms.',
    action: 'Check landing page signals',
    href: '/growth-lab?tool=landing_checklist',
    icon: Globe,
  },
  {
    id: 'whatsapp',
    label: 'Fast Response',
    channel: 'WhatsApp Click-to-Chat',
    description:
      'Warm enquiries transition smoothly into structured WhatsApp conversations using compliant reply templates.',
    action: 'Build a WhatsApp link',
    href: '/growth-lab?tool=whatsapp_builder',
    icon: MessageCircle,
  },
  {
    id: 'crm',
    label: 'Structured Follow-Up',
    channel: 'Mini-CRM Pipeline',
    description:
      'Every enquiry is stored permanently with source attribution, status tracking, team notes, and follow-up dates.',
    action: 'Request a growth proposal',
    href: '/contact',
    icon: Users,
  },
];

interface DigitalGrowthVisualProps {
  navigate: (to: string) => void;
}

export function DigitalGrowthVisual({ navigate }: DigitalGrowthVisualProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STAGES.length);
    }, 3400);
    return () => window.clearInterval(timer);
  }, [paused]);

  const active = STAGES[activeIndex];
  const ActiveIcon = active.icon;

  return (
    <div
      className="bg-[#242326] text-[#F3EBDD] border border-[#43162F] rounded-sm overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left: Animated Orbital Digital Marketing Ecosystem SVG */}
        <div className="lg:col-span-6 relative flex items-center justify-center py-4">
          <svg
            viewBox="0 0 420 320"
            className="w-full max-w-[420px] h-auto overflow-visible"
            role="img"
            aria-label="Animated illustrative digital marketing ecosystem connecting search, paid ads, landing pages, WhatsApp, and CRM"
          >
            <defs>
              <linearGradient id="giCopperArc" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#681F43" />
                <stop offset="55%" stopColor="#C79A62" />
                <stop offset="100%" stopColor="#F3EBDD" />
              </linearGradient>
              <radialGradient id="giCoreGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#681F43" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#242326" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Subtle background depth wash */}
            <circle cx="210" cy="160" r="128" fill="url(#giCoreGlow)" />

            {/* Outer rotating dashed orbit ring */}
            <g className="animate-gi-slow-spin" style={{ transformOrigin: '210px 160px' }}>
              <circle
                cx="210"
                cy="160"
                r="116"
                fill="none"
                stroke="#C79A62"
                strokeOpacity="0.32"
                strokeWidth="1.2"
                strokeDasharray="6 10"
              />
              <circle cx="326" cy="160" r="4" fill="#C79A62" />
              <circle cx="94" cy="160" r="3" fill="#F3EBDD" fillOpacity="0.7" />
            </g>

            {/* Counter-rotating inner orbital ring */}
            <g className="animate-gi-reverse-spin" style={{ transformOrigin: '210px 160px' }}>
              <circle
                cx="210"
                cy="160"
                r="76"
                fill="none"
                stroke="#F3EBDD"
                strokeOpacity="0.2"
                strokeWidth="1"
                strokeDasharray="3 8"
              />
              <circle cx="210" cy="84" r="3" fill="#C79A62" />
            </g>

            {/* Animated growth trajectory arc */}
            <path
              d="M 48 258 C 120 242, 165 182, 224 146 S 320 76, 372 52"
              fill="none"
              stroke="url(#giCopperArc)"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="animate-gi-draw-arc"
            />

            {/* Flowing signal pulse along growth arc */}
            <path
              d="M 48 258 C 120 242, 165 182, 224 146 S 320 76, 372 52"
              fill="none"
              stroke="#F3EBDD"
              strokeWidth="1.2"
              strokeOpacity="0.65"
              className="animate-gi-flow-dash"
            />

            {/* Ascending trajectory arrow head */}
            <polygon points="374,50 361,48 367,61" fill="#F3EBDD" />

            {/* Subtle horizontal axis gridlines */}
            <line x1="36" y1="262" x2="386" y2="262" stroke="#F3EBDD" strokeOpacity="0.12" strokeWidth="1" />
            <line x1="36" y1="196" x2="386" y2="196" stroke="#F3EBDD" strokeOpacity="0.06" strokeWidth="1" />
            <line x1="36" y1="130" x2="386" y2="130" stroke="#F3EBDD" strokeOpacity="0.06" strokeWidth="1" />

            {/* 5 Interactive clickable stage nodes along the trajectory */}
            {[
              { x: 64, y: 248 },
              { x: 138, y: 204 },
              { x: 210, y: 156 },
              { x: 286, y: 104 },
              { x: 356, y: 60 },
            ].map((pt, idx) => {
              const isActive = idx === activeIndex;
              return (
                <g
                  key={STAGES[idx].id}
                  onClick={() => setActiveIndex(idx)}
                  className="cursor-pointer"
                >
                  {isActive && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="17"
                      fill="#C79A62"
                      fillOpacity="0.22"
                      stroke="#C79A62"
                      strokeWidth="1.5"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isActive ? 9 : 6.5}
                    fill={isActive ? '#C79A62' : '#43162F'}
                    stroke="#F3EBDD"
                    strokeWidth={isActive ? 2 : 1.2}
                    style={{ transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)' }}
                  />
                  <text
                    x={pt.x}
                    y={pt.y + 28}
                    textAnchor="middle"
                    fill={isActive ? '#F3EBDD' : '#B9B0A2'}
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </text>
                </g>
              );
            })}

            {/* Center brand monogram ring */}
            <circle cx="210" cy="160" r="24" fill="#43162F" fillOpacity="0.45" stroke="#C79A62" strokeOpacity="0.45" strokeWidth="1" />
          </svg>
        </div>

        {/* Right: Stage Selector & Animated Details */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wider text-[#C79A62]">
              Connected Growth Engine · Illustrative Workflow
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#FAF6F0] text-balance">
              Every digital channel feeds one enquiry system.
            </h2>
          </div>

          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Growth system stages">
            {STAGES.map((stage, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#C79A62] text-[#242326]'
                      : 'bg-white/5 text-[#D6CEC0] border border-white/15 hover:border-[#C79A62]/60'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')} {stage.label}
                </button>
              );
            })}
          </div>

          <div
            key={active.id}
            className="animate-gi-enter bg-white/5 border border-white/10 rounded-sm p-6 space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-sm bg-[#681F43] flex items-center justify-center text-[#C79A62]">
                <ActiveIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-[#C79A62]">{active.channel}</div>
                <div className="font-display text-xl font-semibold text-[#FAF6F0]">
                  {active.label}
                </div>
              </div>
            </div>
            <p className="text-sm text-[#DFD5C5] leading-relaxed">{active.description}</p>
            <button
              type="button"
              onClick={() => navigate(active.href)}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#C79A62] hover:text-[#F3EBDD] transition-colors"
            >
              {active.action}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] text-[#B9B0A2]">
            Illustrative workflow diagram showing how channels connect — not live analytics or
            guaranteed performance figures.
          </p>
        </div>
      </div>
    </div>
  );
}
