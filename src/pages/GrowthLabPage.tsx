import { useEffect, useRef, useState } from 'react';
import { SeoCheckerTool } from '../components/tools/SeoCheckerTool.tsx';
import {
  GmbAuditTool,
  LandingChecklistTool,
  SocialAuditTool,
} from '../components/tools/ChecklistAuditTools.tsx';
import {
  AdsBudgetPlannerTool,
  KeywordIdeasTool,
  RoiCalculatorTool,
  WhatsAppBuilderTool,
} from '../components/tools/CalculatorTools.tsx';
import { LeadCaptureForm } from '../components/LeadCaptureForm.tsx';

export type GrowthToolId =
  | 'seo_checker'
  | 'gmb_audit'
  | 'social_audit'
  | 'landing_checklist'
  | 'ads_planner'
  | 'whatsapp_builder'
  | 'keyword_ideas'
  | 'roi_calculator';

const TOOL_GROUPS: Array<{
  modeLabel: string;
  tools: Array<{ id: GrowthToolId; label: string }>;
}> = [
  {
    modeLabel: 'Live Audit',
    tools: [
      { id: 'seo_checker', label: 'Website SEO Checker' },
      { id: 'landing_checklist', label: 'Landing Page Checklist' },
    ],
  },
  {
    modeLabel: 'Guided / Manual Checklist',
    tools: [
      { id: 'gmb_audit', label: 'Google Business Profile' },
      { id: 'social_audit', label: 'Social Media Audit' },
    ],
  },
  {
    modeLabel: 'Interactive Demo / Calculator',
    tools: [
      { id: 'ads_planner', label: 'Ads Budget Planner' },
      { id: 'whatsapp_builder', label: 'WhatsApp Builder' },
      { id: 'keyword_ideas', label: 'Keyword Ideas' },
      { id: 'roi_calculator', label: 'ROI Calculator' },
    ],
  },
];

interface GrowthLabPageProps {
  initialTool?: string | null;
  navigate: (to: string) => void;
}

export function GrowthLabPage({ initialTool, navigate }: GrowthLabPageProps) {
  const validIds = new Set<string>(TOOL_GROUPS.flatMap((g) => g.tools.map((t) => t.id)));
  const [activeTool, setActiveTool] = useState<GrowthToolId>(
    initialTool && validIds.has(initialTool) ? (initialTool as GrowthToolId) : 'seo_checker',
  );
  const [leadContext, setLeadContext] = useState<{
    toolType: string;
    service: string;
    url: string;
    auditReference: string | null;
  } | null>(null);
  const leadSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialTool && validIds.has(initialTool)) {
      setActiveTool(initialTool as GrowthToolId);
    }
  }, [initialTool]);

  const handleRequestReport = (ctx: {
    toolType: string;
    service: string;
    url: string;
    auditReference: string | null;
  }) => {
    setLeadContext(ctx);
    requestAnimationFrame(() => {
      leadSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-10">
      <div className="space-y-3 max-w-3xl">
        <p className="text-xs font-semibold tracking-wider text-[#9F7541]">
          GI DIGITAL Growth Lab
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#242326] text-balance">
          Free preliminary audits &amp; growth calculators.
        </h1>
        <p className="text-sm sm:text-base text-[#5A575E] leading-relaxed">
          Try every tool without creating an account. Each category clearly distinguishes real
          public HTML checks from manual checklists and illustrative planning calculators.
        </p>
      </div>

      {/* Mode-grouped tool switcher */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-[#F3EBDD] border border-[#E4DAC9] rounded-sm p-4">
        {TOOL_GROUPS.map((group) => (
          <div key={group.modeLabel} className="lg:col-span-4 space-y-2">
            <div className="text-[11px] font-semibold text-[#681F43] px-1">
              {group.modeLabel}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {group.tools.map((t) => {
                const active = activeTool === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setActiveTool(t.id);
                      navigate(`/growth-lab?tool=${t.id}`);
                    }}
                    className={`px-3 py-2 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#681F43] text-[#FAF6F0]'
                        : 'bg-white text-[#242326] border border-[#D8CCB8] hover:border-[#681F43]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Active Tool Workspace */}
      <div>
        {activeTool === 'seo_checker' && (
          <SeoCheckerTool onRequestReport={handleRequestReport} navigate={navigate} />
        )}
        {activeTool === 'gmb_audit' && (
          <GmbAuditTool onRequestReport={handleRequestReport} />
        )}
        {activeTool === 'social_audit' && (
          <SocialAuditTool onRequestReport={handleRequestReport} />
        )}
        {activeTool === 'landing_checklist' && (
          <LandingChecklistTool onRequestReport={handleRequestReport} />
        )}
        {activeTool === 'ads_planner' && (
          <AdsBudgetPlannerTool onRequestReport={handleRequestReport} />
        )}
        {activeTool === 'whatsapp_builder' && (
          <WhatsAppBuilderTool onRequestReport={handleRequestReport} />
        )}
        {activeTool === 'keyword_ideas' && (
          <KeywordIdeasTool onRequestReport={handleRequestReport} />
        )}
        {activeTool === 'roi_calculator' && (
          <RoiCalculatorTool onRequestReport={handleRequestReport} />
        )}
      </div>

      {/* Optional detailed report request form (never blocks basic result!) */}
      <div ref={leadSectionRef} className="pt-8 border-t border-[#E4DAC9] max-w-3xl">
        <LeadCaptureForm
          defaultService={leadContext?.service || 'Detailed Audit Review'}
          defaultWebsiteUrl={leadContext?.url || ''}
          leadSource="growth_lab"
          toolType={leadContext?.toolType || activeTool}
          auditReference={leadContext?.auditReference || null}
          heading="Get My Detailed Growth Report"
          subheading="Optional: ask the GI DIGITAL team to review your preliminary result personally and send a prioritized roadmap."
          submitLabel="Request Detailed Expert Review"
        />
      </div>
    </div>
  );
}
