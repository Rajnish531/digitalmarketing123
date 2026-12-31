import { useState, type ReactNode } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { ReadingProgressBar } from './ScrollReveal.tsx';

interface LayoutProps {
  currentPath: string;
  navigate: (to: string) => void;
  children: ReactNode;
}

const NAV_ITEMS = [
  { label: 'Services', href: '/services' },
  { label: 'Growth Lab', href: '/growth-lab' },
  { label: 'Process', href: '/#how-it-works' },
  { label: 'Contact', href: '/contact' },
  { label: 'Admin', href: '/admin' },
];

export function Layout({ currentPath, navigate, children }: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const rawWhatsApp = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ?? '';
  const cleanWhatsApp = rawWhatsApp.replace(/\D+/g, '');
  const rawContactEmail = (import.meta.env.VITE_CONTACT_EMAIL as string | undefined)?.trim();
  const contactEmail =
    !rawContactEmail || rawContactEmail.toLowerCase() === 'infogi@globalinfosot.in'
      ? 'infogi@globalinfosoft.in'
      : rawContactEmail;

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    navigate(href);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#242326]">
      <ReadingProgressBar />
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FAF6F0]/95 backdrop-blur-sm border-b border-[#E4DAC9]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Supplied Brand Logo (proportions preserved strictly) */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/');
            }}
            className="flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#681F43] rounded-sm"
            aria-label="GI DIGITAL Home"
          >
            <img
              src="/assets/aistudio/generated-logo-concept_a42c7d89.png"
              alt="GI DIGITAL by Global Infosoft"
              referrerPolicy="no-referrer"
              className="h-11 md:h-14 w-auto object-contain mix-blend-multiply"
            />
          </a>

          {/* Zone 2: 5 single-line nav links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#5A575E]"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.href !== '/#how-it-works' &&
                (currentPath === item.href ||
                  (item.href !== '/' && currentPath.startsWith(`${item.href}/`)));
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.href);
                  }}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    active
                      ? 'text-[#681F43] border-[#681F43]'
                      : 'border-transparent hover:text-[#242326] hover:border-[#C79A62]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action CTA (+ mobile menu trigger) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleLinkClick('/growth-lab')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] transition-colors rounded-sm whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C79A62] focus-visible:ring-offset-2"
            >
              Free Growth Audit
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#242326] border border-[#E4DAC9] rounded-sm bg-white hover:bg-[#F3EBDD] transition-colors"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation panel */}
        {mobileOpen && (
          <nav
            aria-label="Mobile"
            className="lg:hidden border-t border-[#E4DAC9] bg-[#FAF6F0] px-5 py-4 space-y-1"
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.href);
                }}
                className="block py-3 px-2 text-base font-medium text-[#242326] border-b border-[#E4DAC9]/60 hover:text-[#681F43]"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => handleLinkClick('/growth-lab')}
              className="w-full mt-3 py-3 px-4 text-sm font-semibold text-[#FAF6F0] bg-[#681F43] hover:bg-[#43162F] rounded-sm transition-colors"
            >
              Free Growth Audit
            </button>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#242326] text-[#F3EBDD] border-t border-[#43162F] mt-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
          <div className="md:col-span-5 space-y-5">
            <div className="inline-flex items-center gap-3.5">
              <img
                src="/assets/aistudio/gi-digital-favicon_8d5047e5.png"
                alt="GI DIGITAL emblem"
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-md object-contain"
              />
              <div>
                <div className="font-display text-xl font-semibold tracking-tight text-[#F3EBDD]">
                  GI DIGITAL
                </div>
                <div className="text-xs text-[#C79A62] tracking-wide">
                  BY GLOBAL INFOSOFT
                </div>
              </div>
            </div>
            <p className="text-sm text-[#D6CEC0] leading-relaxed max-w-md">
              Digital Presence. Measurable Growth. Practical SEO, local visibility, paid
              advertising, WhatsApp workflows, and conversion-focused web engineering for India
              and international businesses.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-sm">
              <a
                href={`mailto:${contactEmail}`}
                className="text-[#F3EBDD] underline underline-offset-4 decoration-[#C79A62] hover:text-[#C79A62] transition-colors"
              >
                {contactEmail}
              </a>
              <span aria-hidden="true" className="text-[#5A575E]">
                ·
              </span>
              <span className="text-[#D6CEC0]">globalinfosoft.in</span>
            </div>
            {cleanWhatsApp && (
              <div className="pt-1">
                <a
                  href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                    'Hello GI DIGITAL, I would like to discuss a growth audit for my business.',
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#43162F] text-[#F3EBDD] border border-[#C79A62]/40 hover:border-[#C79A62] rounded-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#C79A62]" />
                  Message on WhatsApp
                </a>
              </div>
            )}
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-[#C79A62]">Core Services</h3>
            <ul className="space-y-2.5 text-sm text-[#D6CEC0]">
              <li>
                <a
                  href="/services/seo-services"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/services/seo-services');
                  }}
                  className="hover:text-white transition-colors"
                >
                  SEO Services
                </a>
              </li>
              <li>
                <a
                  href="/services/local-seo-google-business"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/services/local-seo-google-business');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Local SEO &amp; GMB
                </a>
              </li>
              <li>
                <a
                  href="/services/meta-advertising"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/services/meta-advertising');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Facebook &amp; Instagram Ads
                </a>
              </li>
              <li>
                <a
                  href="/services/whatsapp-automation"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/services/whatsapp-automation');
                  }}
                  className="hover:text-white transition-colors"
                >
                  WhatsApp Automation
                </a>
              </li>
              <li>
                <a
                  href="/services/website-landing-pages"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/services/website-landing-pages');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Web &amp; Landing Pages
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-[#C79A62]">Growth Lab</h3>
            <ul className="space-y-2.5 text-sm text-[#D6CEC0]">
              <li>
                <a
                  href="/growth-lab?tool=seo_checker"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/growth-lab?tool=seo_checker');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Website SEO Checker
                </a>
              </li>
              <li>
                <a
                  href="/growth-lab?tool=gmb_audit"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/growth-lab?tool=gmb_audit');
                  }}
                  className="hover:text-white transition-colors"
                >
                  GMB Checklist Audit
                </a>
              </li>
              <li>
                <a
                  href="/growth-lab?tool=ads_planner"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/growth-lab?tool=ads_planner');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Ads Budget Planner
                </a>
              </li>
              <li>
                <a
                  href="/growth-lab?tool=whatsapp_builder"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/growth-lab?tool=whatsapp_builder');
                  }}
                  className="hover:text-white transition-colors"
                >
                  WhatsApp Builder
                </a>
              </li>
              <li>
                <a
                  href="/growth-lab?tool=roi_calculator"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/growth-lab?tool=roi_calculator');
                  }}
                  className="hover:text-white transition-colors"
                >
                  ROI Calculator
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-[#C79A62]">Company</h3>
            <ul className="space-y-2.5 text-sm text-[#D6CEC0]">
              <li>
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/contact');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Request a Proposal
                </a>
              </li>
              <li>
                <a
                  href="/privacy-policy"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/privacy-policy');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </a>
              </li>
              <li>
                <a
                  href="/terms"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/terms');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Terms &amp; Conditions
                </a>
              </li>
              <li>
                <a
                  href="/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/admin');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Team Sign-In
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[#B9B0A2]">
            <span>© {new Date().getFullYear()} GI DIGITAL by Global Infosoft. All rights reserved.</span>
            <span>English default · Hindi-ready architecture</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
