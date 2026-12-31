import { useEffect, useState } from 'react';
import { Layout } from './components/Layout.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ServicesPage } from './pages/ServicesPage.tsx';
import { ServiceDetailPage } from './pages/ServiceDetailPage.tsx';
import { GrowthLabPage } from './pages/GrowthLabPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { PrivacyPolicyPage, TermsPage } from './pages/LegalPages.tsx';
import { ReportViewPage } from './pages/ReportViewPage.tsx';
import { AdminPage } from './pages/AdminPage.tsx';
import { DEFAULT_SERVICES, type ServiceDefinition } from './data/defaultServices.ts';
import { updatePageMeta, useAppRouter } from './utils/router.ts';
import { captureUtmAttribution } from './utils/utm.ts';

export default function App() {
  const { route, navigate } = useAppRouter();
  const [services, setServices] = useState<Array<ServiceDefinition & { id?: string }>>(
    DEFAULT_SERVICES,
  );

  // Capture UTM/referrer once on entry
  useEffect(() => {
    captureUtmAttribution();
  }, []);

  // Load CMS-managed services from PostgreSQL when available
  useEffect(() => {
    let active = true;
    fetch('/api/services')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.services) && data.services.length > 0) {
          setServices(data.services);
        }
      })
      .catch(() => {
        // Fallback to bundled defaults cleanly
      });
    return () => {
      active = false;
    };
  }, []);

  // Dynamic per-route SEO title, description, canonical URL
  useEffect(() => {
    const p = route.pathname;
    if (p === '/') {
      updatePageMeta(
        'GI DIGITAL — Digital Presence. Measurable Growth.',
        'Turn digital visibility into measurable business growth through SEO, local search, paid ads, WhatsApp automation, and free Growth Lab audit tools.',
        '/',
      );
    } else if (p === '/services') {
      updatePageMeta(
        'Digital Marketing Services — GI DIGITAL',
        'Explore SEO, Local SEO & GMB, Meta advertising, WhatsApp automation, social media, email marketing, web development, and CRO services.',
        '/services',
      );
    } else if (p.startsWith('/services/')) {
      const slug = p.replace('/services/', '');
      const svc = services.find((s) => s.slug === slug);
      updatePageMeta(
        `${svc ? svc.title : 'Service'} — GI DIGITAL`,
        svc ? svc.summary : 'Digital growth service by GI DIGITAL (Global Infosoft).',
        p,
      );
    } else if (p === '/growth-lab') {
      updatePageMeta(
        'Growth Lab — Free Preliminary SEO & Marketing Audit Tools | GI DIGITAL',
        'Run free preliminary Website SEO checks, Google Business Profile checklists, Ads Budget planning, WhatsApp link builder, and ROI calculations.',
        '/growth-lab',
      );
    } else if (p === '/contact') {
      updatePageMeta(
        'Contact & Request a Proposal — GI DIGITAL',
        'Request a tailored digital marketing proposal or detailed audit review from GI DIGITAL by Global Infosoft.',
        '/contact',
      );
    } else if (p === '/admin') {
      updatePageMeta('Admin CRM — GI DIGITAL', 'Protected team CRM workspace.', '/admin');
    } else if (p === '/privacy-policy') {
      updatePageMeta('Privacy Policy — GI DIGITAL', 'How GI DIGITAL handles enquiry data.', p);
    } else if (p === '/terms') {
      updatePageMeta('Terms & Conditions — GI DIGITAL', 'Terms governing GI DIGITAL tools.', p);
    }
  }, [route.pathname, services]);

  const renderPage = () => {
    const p = route.pathname;

    if (p === '/') {
      return <HomePage services={services} navigate={navigate} />;
    }
    if (p === '/services') {
      return <ServicesPage services={services} navigate={navigate} />;
    }
    if (p.startsWith('/services/')) {
      const slug = p.replace('/services/', '');
      const service =
        services.find((s) => s.slug === slug) ??
        DEFAULT_SERVICES.find((s) => s.slug === slug);
      if (service) {
        return <ServiceDetailPage service={service} navigate={navigate} />;
      }
      return <ServicesPage services={services} navigate={navigate} />;
    }
    if (p === '/growth-lab') {
      return <GrowthLabPage initialTool={route.params.get('tool')} navigate={navigate} />;
    }
    if (p === '/contact') {
      return (
        <ContactPage
          defaultService={route.params.get('service') ?? undefined}
          defaultUrl={route.params.get('url') ?? undefined}
          auditReference={route.params.get('ref') ?? undefined}
        />
      );
    }
    if (p.startsWith('/reports/')) {
      const ref = p.replace('/reports/', '');
      return <ReportViewPage referenceCode={ref} navigate={navigate} />;
    }
    if (p === '/privacy-policy') {
      return <PrivacyPolicyPage />;
    }
    if (p === '/terms') {
      return <TermsPage />;
    }
    if (p === '/admin') {
      return <AdminPage navigate={navigate} />;
    }

    // 404 fallback
    return (
      <div className="max-w-xl mx-auto px-5 py-24 text-center space-y-5">
        <p className="text-xs font-mono-tabular text-[#9F7541]">404</p>
        <h1 className="font-display text-3xl font-semibold text-[#242326]">Page not found</h1>
        <p className="text-sm text-[#5A575E]">
          The page you requested does not exist. Explore our services or Growth Lab tools instead.
        </p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="px-5 py-2.5 text-sm font-semibold bg-[#681F43] text-[#FAF6F0] rounded-sm"
        >
          Back to Home
        </button>
      </div>
    );
  };

  return (
    <Layout currentPath={route.pathname} navigate={navigate}>
      {renderPage()}
    </Layout>
  );
}
