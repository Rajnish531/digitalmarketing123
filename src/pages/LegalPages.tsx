export function PrivacyPolicyPage() {
  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-8 py-16 space-y-6 text-sm text-[#242326] leading-relaxed">
      <div className="space-y-2 pb-6 border-b border-[#E4DAC9]">
        <p className="text-xs font-semibold tracking-wider text-[#9F7541]">Legal</p>
        <h1 className="font-display text-4xl font-semibold text-[#242326]">Privacy Policy</h1>
        <p className="text-xs text-[#5A575E]">Last updated: December 2026 · GI DIGITAL by Global Infosoft</p>
      </div>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold">1. Information We Collect</h2>
        <p className="text-[#5A575E]">
          When you voluntarily submit an enquiry or request a detailed growth report, we collect
          the contact and business details you enter (name, business name, mobile/WhatsApp number,
          optional email, website URL, city/country, service interest, and consent timestamp). We do
          not collect passwords or sensitive financial credentials.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold">2. How We Use Information</h2>
        <p className="text-[#5A575E]">
          Submitted information is used solely to review your request, deliver preliminary or
          detailed audit reports, and follow up through the channels you consented to. Optional
          marketing updates are sent only if you explicitly check the separate marketing consent
          checkbox.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold">3. Preliminary Audit Tools</h2>
        <p className="text-[#5A575E]">
          The Website SEO Checker fetches only publicly accessible HTTP/HTTPS HTML and blocks
          private, local, or password-protected targets. Audit snapshots are stored with a unique
          non-sequential reference code and contain no private customer contact details on public
          report links.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold">4. Data Retention &amp; Removal</h2>
        <p className="text-[#5A575E]">
          Enquiry records are stored in a secured PostgreSQL database restricted to authorized GI
          DIGITAL team members. You may request access, correction, or deletion of your enquiry
          record by emailing infogi@globalinfosoft.in.
        </p>
      </section>
    </article>
  );
}

export function TermsPage() {
  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-8 py-16 space-y-6 text-sm text-[#242326] leading-relaxed">
      <div className="space-y-2 pb-6 border-b border-[#E4DAC9]">
        <p className="text-xs font-semibold tracking-wider text-[#9F7541]">Legal</p>
        <h1 className="font-display text-4xl font-semibold text-[#242326]">Terms &amp; Conditions</h1>
        <p className="text-xs text-[#5A575E]">Last updated: December 2026 · GI DIGITAL by Global Infosoft</p>
      </div>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold">1. Preliminary Growth Lab Tools</h2>
        <p className="text-[#5A575E]">
          Tools inside Growth Lab are provided for educational and preliminary assessment purposes.
          Checklist scores represent completeness based only on supplied details — they are not
          Google scores, Meta estimates, or ranking predictions. Calculator outputs are illustrative
          scenarios based on user-entered assumptions.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold">2. Acceptable Use</h2>
        <p className="text-[#5A575E]">
          You agree to submit only public website URLs that you own or have permission to review.
          Abusive scanning, automated scraping, or attempts to probe private/internal networks are
          prohibited and rate-limited.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold">3. No Guaranteed Outcomes</h2>
        <p className="text-[#5A575E]">
          Digital marketing results depend on market competition, offer quality, website
          experience, and response speed. GI DIGITAL does not guarantee #1 search rankings, fixed
          lead counts, or revenue targets.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-xl font-semibold">4. WhatsApp &amp; Communication Compliance</h2>
        <p className="text-[#5A575E]">
          Our WhatsApp Message Builder generates click-to-chat links only and does not send
          automated or unsolicited bulk messages. Users are responsible for complying with local
          privacy laws and platform messaging policies.
        </p>
      </section>
    </article>
  );
}
