import { Mail, MessageCircle, Globe2, Clock } from 'lucide-react';
import { LeadCaptureForm } from '../components/LeadCaptureForm.tsx';

interface ContactPageProps {
  defaultService?: string;
  defaultUrl?: string;
  auditReference?: string;
}

export function ContactPage({ defaultService, defaultUrl, auditReference }: ContactPageProps) {
  const rawWhatsApp = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ?? '';
  const cleanWhatsApp = rawWhatsApp.replace(/\D+/g, '');
  const rawContactEmail = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim();
  const contactEmail =
    !rawContactEmail || rawContactEmail.toLowerCase() === 'infogi@globalinfosot.in'
      ? 'infogi@globalinfosoft.in'
      : rawContactEmail;

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-4">
            <p className="text-xs font-semibold tracking-wider text-[#9F7541]">
              Contact &amp; Proposals
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#242326] text-balance">
              Let’s plan practical, measurable growth.
            </h1>
            <p className="text-sm sm:text-base text-[#5A575E] leading-relaxed">
              Submit your business details to request a tailored digital marketing proposal or a
              detailed review of a preliminary Growth Lab audit. Every enquiry is reviewed by a
              human strategist.
            </p>
          </div>

          <div className="space-y-5 pt-6 border-t border-[#E4DAC9] text-sm">
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#681F43] mt-1 shrink-0" />
              <div>
                <div className="font-semibold text-[#242326]">Email</div>
                <a
                  href={`mailto:${contactEmail}`}
                  className="text-[#5A575E] hover:text-[#681F43] underline underline-offset-4"
                >
                  {contactEmail}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Globe2 className="w-4 h-4 text-[#681F43] mt-1 shrink-0" />
              <div>
                <div className="font-semibold text-[#242326]">Markets Served</div>
                <p className="text-[#5A575E]">India &amp; international clients (English / Hindi-ready)</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#681F43] mt-1 shrink-0" />
              <div>
                <div className="font-semibold text-[#242326]">Honest Follow-Up</div>
                <p className="text-[#5A575E]">
                  Enquiries are saved directly in our CRM. Our team reviews and responds on business
                  days without automated spam calls.
                </p>
              </div>
            </div>

            {cleanWhatsApp && (
              <div className="pt-2">
                <a
                  href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                    'Hello GI DIGITAL, I would like to request a proposal.',
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] bg-[#43162F] hover:bg-[#681F43] rounded-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#C79A62]" />
                  Start a WhatsApp Enquiry
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <LeadCaptureForm
            defaultService={defaultService || 'SEO Services'}
            defaultWebsiteUrl={defaultUrl || ''}
            auditReference={auditReference || null}
            leadSource="contact_page"
            heading="Request a Proposal"
            subheading="Complete the form below. We save your enquiry only after confirming consent."
            submitLabel="Submit Proposal Request"
          />
        </div>
      </div>
    </div>
  );
}
