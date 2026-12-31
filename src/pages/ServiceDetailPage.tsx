import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { ServiceDefinition } from '../data/defaultServices.ts';
import { LeadCaptureForm } from '../components/LeadCaptureForm.tsx';

interface ServiceDetailPageProps {
  service: ServiceDefinition;
  navigate: (to: string) => void;
}

const TOOL_LABELS: Record<string, string> = {
  seo_checker: 'Website SEO Checker',
  gmb_audit: 'Google Business Profile Checklist Audit',
  social_audit: 'Social Media Profile Audit',
  ads_planner: 'Ads Budget Planner',
  whatsapp_builder: 'WhatsApp Message Builder',
  keyword_ideas: 'Keyword Idea Generator',
  roi_calculator: 'Marketing ROI Calculator',
  landing_checklist: 'Landing Page Conversion Checklist',
};

export function ServiceDetailPage({ service, navigate }: ServiceDetailPageProps) {
  const toolLabel = TOOL_LABELS[service.relatedToolId] || 'Growth Lab';

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-16">
      <div className="space-y-6 max-w-4xl">
        <button
          type="button"
          onClick={() => navigate('/services')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#681F43] hover:text-[#43162F]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all services
        </button>

        <p className="text-xs font-semibold tracking-wider text-[#9F7541]">
          {service.shortTitle} · GI DIGITAL
        </p>

        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#242326] text-balance leading-tight">
          {service.title}
        </h1>

        <p className="text-base sm:text-lg text-[#5A575E] leading-relaxed">{service.summary}</p>

        <div className="flex flex-wrap items-center gap-3.5 pt-2">
          <a
            href="#request-proposal"
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] rounded-sm transition-colors"
          >
            Request a Proposal
            <ArrowRight className="w-4 h-4" />
          </a>
          <button
            type="button"
            onClick={() => navigate(`/growth-lab?tool=${service.relatedToolId}`)}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#43162F] bg-[#F3EBDD] border border-[#D8CCB8] hover:bg-[#EAE0CE] rounded-sm transition-colors"
          >
            Open Free {toolLabel}
          </button>
        </div>
      </div>

      {/* Who it's for + What's included */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-[#E4DAC9] pt-12">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#242326]">Who It Is For</h2>
          <ul className="space-y-3">
            {service.whoItIsFor.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-[#242326]">
                <span className="text-[#C79A62] font-bold mt-0.5">·</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-7 space-y-4 bg-white border border-[#E4DAC9] rounded-sm p-7">
          <h2 className="font-display text-2xl font-semibold text-[#242326]">What Is Included</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5">
            {service.included.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-[#242326]">
                <Check className="w-4 h-4 text-[#681F43] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Process */}
      <div className="space-y-8 border-t border-[#E4DAC9] pt-12">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#242326]">
          How We Execute
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {service.processSteps.map((step) => (
            <div key={step.step} className="space-y-2 border-t-2 border-[#681F43] pt-4">
              <div className="font-mono-tabular text-xs font-medium text-[#9F7541]">
                {step.step}
              </div>
              <h3 className="font-display text-lg font-semibold text-[#242326]">{step.title}</h3>
              <p className="text-sm text-[#5A575E] leading-relaxed">{step.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Deliverables + FAQs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[#E4DAC9] pt-12">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#242326]">Key Deliverables</h2>
          <ul className="space-y-2.5">
            {service.deliverables.map((d) => (
              <li
                key={d}
                className="text-sm text-[#242326] py-2.5 border-b border-[#E4DAC9]"
              >
                {d}
              </li>
            ))}
          </ul>
          <p className="text-xs text-[#5A575E] leading-relaxed pt-2">
            Note: We do not promise guaranteed search rankings, ad clicks, leads, or sales. We
            commit to clear deliverables, transparent communication, and ethical execution.
          </p>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#242326]">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-[#E4DAC9] border-y border-[#E4DAC9]">
            {service.faqs.map((faq) => (
              <div key={faq.q} className="py-4 space-y-1.5">
                <h3 className="text-sm font-semibold text-[#242326]">{faq.q}</h3>
                <p className="text-sm text-[#5A575E] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Inline Proposal Form */}
      <div id="request-proposal" className="pt-4 max-w-3xl">
        <LeadCaptureForm
          defaultService={service.shortTitle}
          leadSource={`service_page:${service.slug}`}
          heading={`Request a Proposal for ${service.shortTitle}`}
          subheading="Share your website and goals — our team will reply with practical next steps."
          submitLabel="Request Service Proposal"
        />
      </div>
    </div>
  );
}
