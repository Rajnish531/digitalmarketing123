export interface ServiceDefinition {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  whoItIsFor: string[];
  included: string[];
  processSteps: Array<{ step: string; title: string; detail: string }>;
  deliverables: string[];
  faqs: Array<{ q: string; a: string }>;
  relatedToolId: string;
  sortOrder: number;
}

export const DEFAULT_SERVICES: ServiceDefinition[] = [
  {
    slug: 'seo-services',
    title: 'Technical, On-Page & Off-Page SEO',
    shortTitle: 'SEO Services',
    summary:
      'Build search visibility grounded in clean crawlability, structured content, and honest authority-building — without risky shortcuts or unrealistic ranking guarantees.',
    whoItIsFor: [
      'Service businesses relying on inbound website enquiries',
      'B2B exporters and agencies targeting India and international search',
      'Growing e-commerce stores experiencing flat organic traffic',
      'Websites migrating or recovering from technical indexing issues',
    ],
    included: [
      'Technical crawl audit: HTTPS, canonicals, sitemaps, robots directives, heading structure',
      'Keyword research and search-intent mapping by funnel stage',
      'On-page optimization for titles, meta descriptions, copy hierarchy, and internal links',
      'Schema markup planning (Organization, Service, Breadcrumb, FAQ)',
      'Digital PR and ethical off-page link acquisition guidance',
      'Monthly search health review with prioritized actions',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Technical Baseline & Discovery',
        detail: 'Audit live HTML, indexing barriers, internal link depth, and business priorities.',
      },
      {
        step: '02',
        title: 'Intent & Architecture Blueprint',
        detail: 'Map priority keywords to service pages, landing pages, and practical FAQ resources.',
      },
      {
        step: '03',
        title: 'Implementation & Optimization',
        detail: 'Fix technical gaps, refine copy and metadata, and align structured data.',
      },
      {
        step: '04',
        title: 'Measurement & Iteration',
        detail: 'Review query impressions, enquiry quality, and technical regressions each month.',
      },
    ],
    deliverables: [
      'Technical SEO audit report with priority matrix',
      'Keyword-to-URL mapping sheet',
      'Optimized metadata and page-structure briefs',
      'Monthly action summary and transparent status review',
    ],
    faqs: [
      {
        q: 'Do you guarantee #1 rankings on Google?',
        a: 'No. No ethical agency can guarantee specific Google rankings because search algorithms change constantly and competition varies by market. We guarantee structured execution and transparent reporting.',
      },
      {
        q: 'How long before SEO produces measurable movement?',
        a: 'Technical fixes can show crawl improvements within weeks. Meaningful organic enquiry growth typically builds over 3 to 6 months depending on competition, site history, and publishing consistency.',
      },
      {
        q: 'Can you audit my website before I commit?',
        a: 'Yes. Start with our free preliminary Website SEO Checker in Growth Lab for an instant technical HTML snapshot, then request a detailed expert review if you want deeper prioritization.',
      },
    ],
    relatedToolId: 'seo_checker',
    sortOrder: 1,
  },
  {
    slug: 'local-seo-google-business',
    title: 'Local SEO & Google Business Profile Optimization',
    shortTitle: 'Local SEO & GMB',
    summary:
      'Help nearby customers find, trust, and call your business by tightening your profile completeness, category alignment, review response plan, and local landing pages.',
    whoItIsFor: [
      'Clinics, diagnostics labs, dental studios, and healthcare providers',
      'Restaurants, salons, gyms, and retail storefronts',
      'Home services, real estate offices, and city-based consultants',
      'Multi-location brands standardizing regional profile quality',
    ],
    included: [
      'Google Business Profile completeness and consistency review',
      'Primary and secondary category alignment guidance',
      'Business description, service menu, and Q&A drafting',
      'NAP (Name, Address, Phone) audit across core directories',
      'Photo checklist and review-response workflow templates',
      'Local city/service landing page recommendations',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Profile & Visibility Checklist',
        detail: 'Audit every customer-provided and publicly visible detail against local search best practices.',
      },
      {
        step: '02',
        title: 'Positioning & Local Keywords',
        detail: 'Align service categories, descriptions, and website location pages with local search intent.',
      },
      {
        step: '03',
        title: 'Trust & Review Systems',
        detail: 'Establish ethical customer review requests and consistent reply scripts for positive and critical feedback.',
      },
      {
        step: '04',
        title: 'Ongoing Maintenance',
        detail: 'Track profile updates, seasonal hours, offers, and local content cadence.',
      },
    ],
    deliverables: [
      'Complete GMB Optimization Checklist & Action Plan',
      'Rewritten profile description and service catalog copy',
      'Review request message templates and response playbook',
      'Local citation cleanup list',
    ],
    faqs: [
      {
        q: 'Can you access my private Google Business Profile Insights automatically?',
        a: 'No. Our free preliminary tool uses only details you provide. Deeper account management requires authorized Owner/Manager access granted directly by you.',
      },
      {
        q: 'Do you buy or post fake Google reviews?',
        a: 'Never. Fake reviews violate platform policies and risk permanent suspension. We build ethical review-request workflows for real customers.',
      },
    ],
    relatedToolId: 'gmb_audit',
    sortOrder: 2,
  },
  {
    slug: 'meta-advertising',
    title: 'Facebook & Instagram Advertising',
    shortTitle: 'Meta Advertising',
    summary:
      'Run disciplined paid social campaigns built around clear audience hypotheses, clean creative testing, honest conversion tracking, and transparent budget pacing.',
    whoItIsFor: [
      'D2C brands launching hero products or seasonal offers',
      'Clinics, educators, and service providers generating lead enquiries',
      'Local businesses promoting high-intent regional offers',
      'Founders tired of boosting posts without measurable lead quality',
    ],
    included: [
      'Campaign objective and funnel structure design',
      'Budget pacing split across prospecting, retargeting, and testing',
      'Ad copy variations and creative brief direction',
      'Lead form / WhatsApp / landing page destination alignment',
      'Pixel and conversion event verification checklist',
      'Weekly optimization review focused on cost-per-qualified-lead',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Economics & Objective Setup',
        detail: 'Define realistic cost-per-lead benchmarks from your average order value and close rate.',
      },
      {
        step: '02',
        title: 'Creative & Funnel Preparation',
        detail: 'Prepare sharp messaging angles and friction-free lead forms or landing pages.',
      },
      {
        step: '03',
        title: 'Structured Launch & Testing',
        detail: 'Launch clean ad sets with disciplined budget guardrails — never blind scaling.',
      },
      {
        step: '04',
        title: 'Lead Quality Feedback Loop',
        detail: 'Tie ad sets to real CRM outcomes so spend shifts toward qualified enquiries.',
      },
    ],
    deliverables: [
      'Campaign architecture and budget allocation sheet',
      'Ad copy angles and visual creative briefs',
      'Tracking and landing page readiness checklist',
      'Transparent performance review deck',
    ],
    faqs: [
      {
        q: 'Is ad spend included in your service fee?',
        a: 'No. Ad spend is paid directly to Meta from your own ad account so you retain 100% ownership of your billing, data, and pixel history.',
      },
      {
        q: 'Are ROI calculator projections guaranteed Meta results?',
        a: 'No. Our Ads Budget Planner and ROI Calculator use editable scenario assumptions purely for planning — actual costs depend on market competition, creative quality, and follow-up speed.',
      },
    ],
    relatedToolId: 'ads_planner',
    sortOrder: 3,
  },
  {
    slug: 'whatsapp-automation',
    title: 'WhatsApp Business Marketing & Automation',
    shortTitle: 'WhatsApp Automation',
    summary:
      'Turn website visits and ad enquiries into fast, structured WhatsApp conversations using compliant templates, click-to-chat journeys, and human-friendly follow-up flows.',
    whoItIsFor: [
      'High-enquiry businesses losing leads due to slow replies',
      'Education institutes, clinics, and real estate teams booking appointments',
      'Retail and B2B teams managing quotes and catalog enquiries',
      'Brands adopting official WhatsApp Business API workflows',
    ],
    included: [
      'WhatsApp Business profile and catalog optimization',
      'Click-to-chat link architecture for website, ads, and GMB',
      'Template library: welcome, enquiry reply, offer, reminder, follow-up',
      'Lead qualification flow design before agent handoff',
      'Opt-in consent and compliance documentation checklist',
      'Roadmap for official WhatsApp Business Platform integration',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Enquiry Path Mapping',
        detail: 'Identify every touchpoint where prospects should start a WhatsApp chat.',
      },
      {
        step: '02',
        title: 'Template & Script Crafting',
        detail: 'Write concise, helpful, consent-respecting replies in English and optional Hindi.',
      },
      {
        step: '03',
        title: 'Setup & Qualification Rules',
        detail: 'Configure quick replies, greeting messages, labels, and optional official API handoff.',
      },
      {
        step: '04',
        title: 'Consent & Response Discipline',
        detail: 'Review reply speed, opt-out handling, and conversion to booked calls.',
      },
    ],
    deliverables: [
      'Ready-to-use WhatsApp Business message template pack',
      'Click-to-chat campaign links for web, email, and social',
      'Lead qualification flow diagram',
      'Compliance & consent checklist',
    ],
    faqs: [
      {
        q: 'Do you support unsolicited bulk WhatsApp blasting?',
        a: 'No. Unsolicited bulk messaging violates WhatsApp policies and risks permanent number bans. We focus exclusively on opt-in enquiries, click-to-chat flows, and official template compliance.',
      },
      {
        q: 'Can the free Growth Lab WhatsApp Builder send messages automatically?',
        a: 'No. It safely builds compliant message previews and click-to-chat links. Live automated messaging requires an authorized WhatsApp Business Platform integration.',
      },
    ],
    relatedToolId: 'whatsapp_builder',
    sortOrder: 4,
  },
  {
    slug: 'social-media-management',
    title: 'Social Media Content & Account Management',
    shortTitle: 'Social Media',
    summary:
      'Build consistent brand authority across Instagram, Facebook, and LinkedIn with editorial content calendars, clear CTAs, and purposeful community engagement.',
    whoItIsFor: [
      'Founders and service brands needing steady, credible social presence',
      'Consumer businesses upgrading visual consistency and bio clarity',
      'B2B teams translating expertise into LinkedIn carousels and posts',
      'Agencies and local brands needing structured monthly calendars',
    ],
    included: [
      'Profile bio, contact, link, and highlight restructuring',
      'Content pillar architecture (education, proof, process, offers)',
      'Monthly editorial calendar and caption drafting',
      'Visual direction guidelines aligned with your brand palette',
      'Posting schedule discipline and comment/DM handoff checklist',
      'Monthly content learnings review',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Profile & Content Audit',
        detail: 'Review bio clarity, brand tone, posting rhythm, and conversion paths.',
      },
      {
        step: '02',
        title: 'Editorial Pillar System',
        detail: 'Define repeatable themes tailored to real buyer objections and questions.',
      },
      {
        step: '03',
        title: 'Production & Publishing',
        detail: 'Produce clean copy, visual briefs, and scheduled posts with approval workflows.',
      },
      {
        step: '04',
        title: 'Refinement',
        detail: 'Double down on formats that drive genuine enquiries and saves.',
      },
    ],
    deliverables: [
      'Social media profile optimization playbook',
      'Monthly content pillar calendar with captions and CTAs',
      'Visual consistency brief for posts, reels, and carousels',
      'Monthly review of supplied metrics and next-month tests',
    ],
    faqs: [
      {
        q: 'Do you promise viral follower counts?',
        a: 'No. Vanity follower spikes rarely translate into revenue. We focus on clear positioning, consistent publishing, and turning viewers into qualified enquiries.',
      },
      {
        q: 'Will I review posts before they go live?',
        a: 'Yes. Every content calendar goes through your review and approval before scheduling.',
      },
    ],
    relatedToolId: 'social_audit',
    sortOrder: 5,
  },
  {
    slug: 'email-marketing',
    title: 'Email Marketing & Lead Nurturing',
    shortTitle: 'Email Marketing',
    summary:
      'Stay top-of-mind with warm leads through structured welcome sequences, thoughtful follow-up emails, and clean list hygiene — built for deliverability and trust.',
    whoItIsFor: [
      'B2B service firms with multi-week buying cycles',
      'Businesses generating enquiries that do not buy on day one',
      'D2C stores building retention and repeat purchase flows',
      'Consultants and educators nurturing newsletter audiences',
    ],
    included: [
      'Consent-based list segmentation and hygiene checklist',
      'Welcome, follow-up, and re-engagement sequence writing',
      'Campaign calendar and plain-text vs visual testing',
      'Domain authentication checklist (SPF, DKIM, DMARC guidance)',
      'Clear unsubscribe and compliance best practices',
    ],
    processSteps: [
      {
        step: '01',
        title: 'List & Deliverability Check',
        detail: 'Verify permission status, sender domain readiness, and existing touchpoints.',
      },
      {
        step: '02',
        title: 'Sequence Architecture',
        detail: 'Write helpful multi-step journeys tailored to each enquiry source.',
      },
      {
        step: '03',
        title: 'Launch & Test',
        detail: 'Test subject lines, CTAs, and send timing without overwhelming subscribers.',
      },
      {
        step: '04',
        title: 'Ongoing Hygiene',
        detail: 'Monitor bounces, replies, and unsubscribes to protect inbox placement.',
      },
    ],
    deliverables: [
      '3-to-5 email welcome and follow-up sequence scripts',
      'Deliverability readiness checklist (SPF/DKIM/DMARC)',
      'Segmentation blueprint and campaign calendar',
    ],
    faqs: [
      {
        q: 'Can you email purchased or scraped contact lists?',
        a: 'No. We work exclusively with permission-based lists to protect your sender reputation, comply with privacy standards, and achieve real engagement.',
      },
    ],
    relatedToolId: 'roi_calculator',
    sortOrder: 6,
  },
  {
    slug: 'website-landing-pages',
    title: 'Website & Landing Page Development',
    shortTitle: 'Web & Landing Pages',
    summary:
      'Design fast, mobile-first websites and focused landing pages engineered to communicate clearly, load cleanly, and turn qualified visitors into real enquiries.',
    whoItIsFor: [
      'Growing businesses outgrowing dated or slow websites',
      'Paid-ad advertisers needing dedicated campaign landing pages',
      'Agencies and consultants launching clear service architectures',
      'Teams preparing multilingual (English + Hindi) web foundations',
    ],
    included: [
      'Information architecture and conversion-focused wireframes',
      'Responsive, accessible UI built with semantic HTML and modern React/TypeScript',
      'On-page SEO foundations: metadata, Open Graph, canonicals, JSON-LD',
      'Validated lead forms, WhatsApp click-to-chat, and consent logging',
      'Core Web Vitals hygiene and image optimization',
      'Clean modular codebase ready for future CMS or database scaling',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Goals & Wireframe',
        detail: 'Structure page hierarchy around the buyer’s exact questions and primary CTA.',
      },
      {
        step: '02',
        title: 'Visual Design & Copy',
        detail: 'Pair editorial clarity with your brand identity and concise, honest messaging.',
      },
      {
        step: '03',
        title: 'Engineering & QA',
        detail: 'Build responsive layouts, accessible forms, SEO tags, and safe validation.',
      },
      {
        step: '04',
        title: 'Launch & Handoff',
        detail: 'Deploy cleanly with documentation so your team owns the asset completely.',
      },
    ],
    deliverables: [
      'Mobile-first production website or campaign landing page',
      'Technical SEO & accessibility baseline verification',
      'Lead capture integration and confirmation workflow',
      'Clean documentation and ownership handoff',
    ],
    faqs: [
      {
        q: 'Will my website work cleanly on mobile phones?',
        a: 'Yes. Every layout is designed mobile-first and checked across phone, tablet, and desktop viewports.',
      },
      {
        q: 'Do you support future Hindi language content?',
        a: 'Yes. Our copy structure and typography support clean English-first content with a straightforward path to add Hindi translations later.',
      },
    ],
    relatedToolId: 'landing_checklist',
    sortOrder: 7,
  },
  {
    slug: 'lead-generation-cro',
    title: 'Lead Generation & Conversion Optimization',
    shortTitle: 'Lead Gen & CRO',
    summary:
      'Fix the leaks between visitor arrival and closed enquiry by aligning landing page clarity, frictionless forms, WhatsApp response speed, and structured CRM follow-up.',
    whoItIsFor: [
      'Businesses paying for clicks that rarely turn into enquiries',
      'Sales teams overwhelmed by unqualified or unorganized leads',
      'Founders seeking disciplined follow-up tracking without bloat',
      'Service websites with high traffic and low form completion',
    ],
    included: [
      'Funnel friction and message-match audit across key entry pages',
      'Form simplification, trust placement, and explicit consent UX',
      'Structured mini-CRM pipeline (New → Contacted → Qualified → Converted)',
      'Follow-up cadence and WhatsApp/call handoff playbooks',
      'UTM attribution setup so every enquiry traces back to its source',
    ],
    processSteps: [
      {
        step: '01',
        title: 'Funnel Leak Review',
        detail: 'Examine landing pages, forms, CTAs, and response lag for avoidable drop-offs.',
      },
      {
        step: '02',
        title: 'Conversion Redesign',
        detail: 'Streamline forms, tighten headlines, and clarify next steps above the fold.',
      },
      {
        step: '03',
        title: 'CRM & Attribution Wiring',
        detail: 'Capture source, service interest, and consent directly into a structured lead pipeline.',
      },
      {
        step: '04',
        title: 'Iteration Cycle',
        detail: 'Review lead quality weekly with sales feedback to refine targeting and pages.',
      },
    ],
    deliverables: [
      'Prioritized conversion audit and page wireframe notes',
      'Lead capture & CRM stage workflow',
      'UTM naming guide and enquiry response playbook',
    ],
    faqs: [
      {
        q: 'Can you fix conversion rate without analytics access?',
        a: 'We can audit UX clarity, mobile viewport, forms, and message match immediately using our Landing Page Conversion Checklist. Quantitative conversion rate measurement requires your own authorized analytics setup.',
      },
    ],
    relatedToolId: 'landing_checklist',
    sortOrder: 8,
  },
];

export const LEAD_STATUSES = [
  'New',
  'Contacted',
  'Qualified',
  'Proposal Sent',
  'Negotiation',
  'Converted',
  'Lost',
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];
