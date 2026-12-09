import type { Metadata } from 'next'
import { LegalLayout } from '@/components/public-site'

export const metadata: Metadata = {
  title: 'Terms of Service — RyanYt',
  description: 'Terms for using the RyanYt creator workspace, private video uploads and YouTube channel connection.',
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section><h2 className="mb-3 text-lg font-semibold tracking-[-.02em] text-[#f1f0eb]">{title}</h2><div className="space-y-3">{children}</div></section>
}

const linkClass = 'text-[#d6bd7e] underline underline-offset-4 hover:text-white'

export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Service" subtitle="These terms describe the current RyanYt service and the responsibilities that apply when you use it. Please review them before creating an account, uploading content or connecting YouTube.">
      <p><strong className="text-[#f1f0eb]">Operator details are placeholders.</strong> RyanYt is a product name. The owner must replace <code>[OWNER LEGAL NAME OR ORGANIZATION]</code>, <code>[APPLICABLE JURISDICTION]</code> and <code>[SUPPORT CONTACT EMAIL]</code> before public launch. This page does not invent a company, address or governing jurisdiction.</p>

      <Section title="1. Acceptance and eligibility">
        <p>By accessing or using RyanYt, you agree to these Terms and the <a className={linkClass} href="/pages/privacy-policy">Privacy Policy</a>. If you do not agree, do not create an account or use the service. You must be at least 13 years old and meet any higher minimum age required by the laws where you live; if you are not legally able to agree to these Terms, a parent or legal guardian must review and approve your use where permitted by law. You must meet Google's own age and account requirements to connect Google or YouTube.</p>
      </Section>

      <Section title="2. Service description and current limitations">
        <p>RyanYt currently provides account registration and sign-in, private source-video uploads (MP4, MOV, WebM or MKV, up to 50 MiB per file), an upload history, local rules-based video metadata suggestions, and an optional Google OAuth connection that displays channel identity information returned by YouTube.</p>
        <p>The current release does not publish or upload videos to YouTube, schedule posts, sync YouTube Analytics, edit/render videos, generate captions or create thumbnails. A YouTube connection does not cause RyanYt to change, upload or publish anything to your channel. Features may change, be limited or be withdrawn; we will update public descriptions and notices as functionality changes.</p>
      </Section>

      <Section title="3. Accounts and security">
        <p>You are responsible for providing accurate account information, keeping your sign-in credentials confidential, securing access to your email account and notifying the operator promptly if you suspect unauthorized access. Do not share access to your account in a way that bypasses these Terms. You are responsible for activity conducted through your account except where applicable law provides otherwise.</p>
      </Section>

      <Section title="4. Connecting Google or YouTube accounts">
        <p>You may choose to connect a Google/YouTube account. RyanYt requests the scopes <code>youtube.readonly</code> and <code>youtube.upload</code>. The current connection flow reads your YouTube channel ID, title and default thumbnail to display connection details; although the upload scope is requested, the current product does not call YouTube upload or publishing endpoints. Review the Google consent screen and Privacy Policy before granting access. Do not connect an account you do not own or have authority to manage.</p>
        <p>You may disconnect through RyanYt's Channels area and revoke access directly in <a className={linkClass} href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">Google Account connected-app settings</a>. Disconnect removes RyanYt's local connection records and attempts to revoke the Google refresh token; if provider revocation fails, use Google's controls to revoke separately. You remain bound by Google's and YouTube's applicable terms, including the <a className={linkClass} href="https://developers.google.com/youtube/terms/api-services-terms-of-service" target="_blank" rel="noreferrer">YouTube API Services Terms</a> and Google API Services User Data Policy.</p>
      </Section>

      <Section title="5. User content, ownership and copyright">
        <p>You retain your rights to videos, files and text that you submit, subject to rights held by others. You represent that you own or have the permissions, licenses and legal rights necessary to upload and use that content through RyanYt. You must not upload content that infringes copyright, privacy, publicity, trademark or other rights, or content you are not authorized to store.</p>
        <p>You grant the operator and its service providers a limited, non-exclusive permission to host, store, transmit and process your submitted content only as reasonably needed to provide, secure and support the features you use, and as otherwise permitted by the Privacy Policy or required by law. This permission ends when the content is deleted, subject to backups, legal obligations and the current service's deletion limitations described in the Privacy Policy. You remain responsible for copies and rights in your content.</p>
      </Section>

      <Section title="6. YouTube API rules">
        <p>You must use connected Google and YouTube services in accordance with Google's terms, policies, API documentation and any consent granted. You may not use RyanYt to evade API limits, access another person's channel without authorization, scrape or abuse API data, misrepresent the application's use of YouTube data, or facilitate a policy violation. YouTube API data may be refreshed, removed or restricted as required by Google's terms and policies. Do not assume RyanYt stores or displays information beyond the channel identity fields described in the Privacy Policy.</p>
      </Section>

      <Section title="7. Acceptable use and prohibited activities">
        <p>You may not use RyanYt to violate law or another person's rights; upload malware or unlawful material; interfere with the service or its security; probe, bypass or weaken authentication, access controls or row-level security; reverse engineer or overload the service; impersonate another person or Google/YouTube; misuse OAuth credentials or tokens; or use the service to harass, defraud, surveil or harm others. You may not resell or redistribute Google/YouTube data or use it outside the purposes disclosed to users and permitted by Google.</p>
      </Section>

      <Section title="8. Third-party services">
        <p>RyanYt depends on third parties including Supabase for authentication, database and storage; Vercel for hosting; and Google/YouTube for OAuth and YouTube API Services. Their services are subject to their own terms, availability, privacy practices and technical controls. The operator does not control third-party services and is not responsible for their independent acts or outages. Your use of those services may require separate agreements with the provider.</p>
      </Section>

      <Section title="9. Availability, changes, suspension and termination">
        <p>RyanYt is provided on an evolving basis. We do not promise uninterrupted availability, error-free operation, continued support for a feature, successful recovery of a file, or a particular result from metadata suggestions. We may suspend or restrict access where reasonably necessary to protect the service or users, address suspected abuse or security issues, comply with law, or enforce these Terms. Where appropriate and lawful, we will provide notice and an opportunity to address the issue.</p>
        <p>You may stop using RyanYt at any time and disconnect YouTube. The present release does not offer self-service account or video deletion; see the Privacy Policy for how to request deletion. Termination does not remove your responsibility for prior violations or automatically revoke a Google grant unless you disconnect or revoke it with Google.</p>
      </Section>

      <Section title="10. Disclaimers and limitation of liability">
        <p>To the extent permitted by applicable law, RyanYt is provided “as is” and “as available,” without warranties of merchantability, fitness for a particular purpose, non-infringement or uninterrupted availability. Nothing in these Terms excludes a warranty or liability that cannot legally be excluded.</p>
        <p>To the maximum extent permitted by law, the operator will not be liable for indirect, incidental, special, consequential, exemplary or punitive damages, or loss of data, profits, revenue or goodwill arising from use or inability to use the service or a third-party service. To the maximum extent permitted by law, the operator's aggregate liability for claims relating to the service is limited to the maximum amount the law permits. Any specific monetary cap must be completed by the owner with legal advice for the applicable jurisdiction before launch. These limits do not apply where prohibited by law or to liability that cannot legally be limited.</p>
      </Section>

      <Section title="11. Changes to these Terms">
        <p>We may revise these Terms to reflect service or legal changes. The updated version will be posted on this page with a revised date. If a change materially affects your rights or requires consent, we will provide notice and obtain any consent required before it applies. Continued use after an effective change constitutes acceptance only to the extent allowed by law.</p>
      </Section>

      <Section title="12. Governing law and contact">
        <p>Applicable law and dispute venue: <code>[OWNER MUST PROVIDE APPLICABLE JURISDICTION AND VENUE]</code>. Nothing here removes any mandatory consumer protections or rights that apply where you live.</p>
        <p>Questions about these Terms: <code>[SUPPORT CONTACT EMAIL — OWNER MUST REPLACE BEFORE PUBLIC LAUNCH]</code>. Operator legal name: <code>[OWNER LEGAL NAME OR ORGANIZATION]</code>. These are placeholders and are not active support or legal contact details.</p>
      </Section>
    </LegalLayout>
  )
}
