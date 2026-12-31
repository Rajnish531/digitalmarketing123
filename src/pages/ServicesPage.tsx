import { ArrowRight } from 'lucide-react';
import type { ServiceDefinition } from '../data/defaultServices.ts';

interface ServicesPageProps {
  services: Array<ServiceDefinition & { id?: string }>;
  navigate: (to: string) => void;
}

export function ServicesPage({ services, navigate }: ServicesPageProps) {
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20 space-y-14">
      <div className="max-w-3xl space-y-4">
        <p className="text-xs font-semibold tracking-wider text-[#9F7541]">
          GI DIGITAL Services
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#242326] text-balance">
          Digital growth services designed for clear deliverables.
        </h1>
        <p className="text-base text-[#5A575E] leading-relaxed">
          We structure every engagement around practical execution, transparent scope, and honest
          measurement — never guaranteed ranking promises or bloated retainers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {services.map((service, idx) => (
          <article
            key={service.slug}
            className="bg-white border border-[#E4DAC9] rounded-sm p-7 flex flex-col justify-between gap-6 hover:border-[#681F43] transition-colors"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-[#9F7541] font-mono-tabular">
                <span>Service {String(idx + 1).padStart(2, '0')}</span>
                <button
                  type="button"
                  onClick={() => navigate(`/growth-lab?tool=${service.relatedToolId}`)}
                  className="font-sans font-medium text-[#681F43] underline underline-offset-4 hover:text-[#43162F]"
                >
                  Try matching free tool
                </button>
              </div>

              <h2 className="font-display text-2xl font-semibold text-[#242326]">
                {service.title}
              </h2>
              <p className="text-sm text-[#5A575E] leading-relaxed">{service.summary}</p>

              <ul className="space-y-1.5 pt-2 border-t border-[#E4DAC9] text-sm text-[#242326]">
                {service.included.slice(0, 3).map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-[#C79A62] font-bold">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate(`/services/${service.slug}`)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] rounded-sm transition-colors"
              >
                View full scope
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  navigate(`/contact?service=${encodeURIComponent(service.shortTitle)}`)
                }
                className="text-sm font-semibold text-[#43162F] underline underline-offset-4 hover:text-[#681F43]"
              >
                Request a proposal
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
