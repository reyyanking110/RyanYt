import type { Metadata } from 'next'
import { LegalLayout } from '@/components/public-site'

export const metadata: Metadata = {
  title: 'Privacy Policy — RyanYt',
  description: 'Learn what RyanYt collects, how YouTube and Google data is processed, and how to disconnect or request deletion.',
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return <section id={id} className="scroll-mt-8"><h2 className="mb-3 text-lg font-semibold tracking-[-.02em] text-[#f1f0eb]">{title}</h2><div className="space-y-3">{children}</div></section>
}

const linkClass = 'text-[#d6bd7e] underline underline-offset-4 hover:text-white'

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout title="Privacy Policy" subtitle="This policy describes RyanYt's current account, private video upload, and YouTube channel connection features. It is written to reflect the implementation in this release, including features that are not yet available.">
      <p><strong className="text-[#f1f0eb]">Operator identity and contact are owner-provided placeholders.</strong> RyanYt is the product name. Before public launch, the owner must replace <code>[OWNER LEGAL NAME OR ORGANIZATION]</code> with the responsible legal identity and <code>[PRIVACY CONTACT EMAIL]</code> with a monitored address. No legal entity, address, or support email is asserted by this draft.</p>

      <Section id="information" title="1. Information we collect">
        <p><strong className="text-[#f1f0eb]">Account information.</strong> When you register or sign in, Supabase Auth processes your email address, account identifier, authentication credentials and session information. RyanYt uses the authenticated account identifier to associate private files and YouTube connection records with your account. Passwords are handled by Supabase Auth; RyanYt's application code does not read or store password values.</p>
        <p><strong className="text-[#f1f0eb]">Workspace and upload information.</strong> If you upload a source video, RyanYt stores the video file in a private Supabase Storage bucket and stores a database record containing its original filename, MIME type, byte size, upload status, creation time, object path and account identifier. Current uploads are limited to MP4, MOV, WebM or MKV and 50 MiB per file. The product may also process the text topic you submit to generate local, rules-based metadata suggestions; this endpoint does not use an LLM.</p>
        <p><strong className="text-[#f1f0eb]">YouTube and Google data.</strong> If you connect YouTube, RyanYt receives the authorization code and tokens needed for the OAuth flow. During the callback it calls YouTube Data API v3 <code>channels.list</code> with <code>part=snippet</code> and <code>mine=true</code>. The current implementation reads the channel ID, channel title and default thumbnail URL returned by YouTube, plus the granted scope names and connection timestamp. It does not currently retrieve YouTube videos, comments, channel analytics, audience information, or publish content.</p>
        <p>The Google OAuth implementation requests these scopes: <code>https://www.googleapis.com/auth/youtube.readonly</code> and <code>https://www.googleapis.com/auth/youtube.upload</code>. The read scope is used to retrieve the channel details described above. The upload scope is currently requested and its grant is recorded, but this RyanYt release does <strong className="text-[#f1f0eb]">not</strong> upload or publish videos to YouTube. RyanYt does not currently call an upload endpoint. The owner should reassess whether that additional scope is needed before submitting the production app for Google verification.</p>
      </Section>

      <Section id="use" title="2. How we use information">
        <ul className="list-disc space-y-2 pl-5">
          <li>To create and authenticate your RyanYt account, maintain your signed-in session, and provide account support.</li>
          <li>To keep your uploaded source videos and their library records in your private workspace, and to show your upload history.</li>
          <li>To generate the rules-based metadata draft you request, and to show the draft back to you for review.</li>
          <li>When you choose to connect YouTube, to complete OAuth, fetch and display the authorized channel's ID, title and thumbnail, show connection status, and allow you to disconnect.</li>
          <li>To protect the service, troubleshoot errors, enforce these terms, and comply with legal obligations.</li>
        </ul>
        <p>RyanYt does not currently provide video publishing, scheduling, YouTube Analytics sync, or automated editing. We do not use Google user data for advertising, sell it, or provide it to data brokers. Google user data is handled only for the disclosed YouTube connection functions and by the service providers needed to operate them.</p>
      </Section>

      <Section id="tokens" title="3. OAuth tokens, encryption and security">
        <p>The Google access token is used transiently during the callback to request the channel snippet and is not written to the RyanYt database or returned to browser code. The OAuth refresh token is encrypted on the server with AES-256-GCM using a separately configured 32-byte key. The database stores the ciphertext, nonce/IV and authentication tag alongside the account's channel record. The refresh token is not exposed to browser code. In the current implementation it is retrieved server-side only for the disconnect-time revocation request; RyanYt does not currently use it to refresh tokens for ongoing API access.</p>
        <p>The OAuth flow uses PKCE, a signed, expiring state cookie bound to the authenticated RyanYt user, and HTTP-only cookies. The YouTube connection table has row-level security enabled, no direct browser table grants or policies, and user-scoped database procedures. Production traffic is expected to use HTTPS. These measures reduce risk but cannot guarantee absolute security; users should use unique passwords and protect their Google and RyanYt accounts.</p>
      </Section>

      <Section id="storage-retention" title="4. Storage, retention and deletion">
        <p>Account information is retained while the RyanYt account exists and as needed for security, support and legal obligations. YouTube channel details, granted scopes and the encrypted refresh-token envelope remain in the connection table until you disconnect, request deletion, or the account is removed. Disconnecting removes the local YouTube connection records and attempts to revoke the refresh token with Google; if Google's revocation cannot be confirmed, the app still removes its local records and reports that status.</p>
        <p>Uploaded source files and their metadata have no automatic expiry in the current implementation. There is not yet an in-product delete-file or delete-account control. Removing the Supabase Auth user cascades the related database metadata and YouTube connection rows, but the current storage schema does not automatically delete the raw video objects. A deletion request must therefore include removal of stored video objects; the operator must complete and confirm that cleanup. We do not promise a specific deletion timeline until the owner publishes a support process.</p>
        <p>To request access, correction or deletion of account data or uploaded content, email <code>[PRIVACY CONTACT EMAIL — OWNER MUST REPLACE BEFORE LAUNCH]</code> from the account email and describe the request. Do not send passwords or OAuth tokens. To revoke Google's authorization directly, visit <a className={linkClass} href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">Google Account third-party connections</a>; this revokes Google's grant but does not itself remove RyanYt's stored records, so also contact the privacy address or use Disconnect in RyanYt's Channels area.</p>
      </Section>

      <Section id="processors" title="5. Service providers, sharing and disclosure">
        <p>RyanYt uses Supabase for authentication, Postgres database and private object storage; Vercel for website hosting and application execution; and Google OAuth and YouTube API Services when a user connects a channel. These providers process data as necessary to supply their services and under their own terms and privacy documentation. For example, app requests and infrastructure may generate operational/security logs. RyanYt does not intentionally disclose user information to unrelated parties for their own advertising.</p>
        <p>We may disclose information if required by law, to respond to valid legal process, to protect users or service security, or in connection with a transfer of the service subject to appropriate notice and legal requirements. We do not sell personal information or YouTube data.</p>
      </Section>

      <Section id="google" title="6. Google and YouTube disclosures">
        <p>Use of YouTube API Services is subject to the <a className={linkClass} href="https://developers.google.com/youtube/terms/api-services-terms-of-service" target="_blank" rel="noreferrer">YouTube API Services Terms of Service</a>. Google's <a className={linkClass} href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noreferrer">Google API Services User Data Policy, including Limited Use requirements</a>, applies to data obtained through Google APIs. Google's <a className={linkClass} href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Privacy Policy</a> describes Google's own processing. YouTube API Services usage may also be reviewed through Google's <a className={linkClass} href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer">Google security and connected-app controls</a>.</p>
        <p>RyanYt's use of Google data is limited to the purposes described in this policy: channel identity display and management of the OAuth connection. Google data is not sold, used for advertising, or disclosed to third parties for their independent purposes. The channel information and encrypted token described above are stored for the retention periods stated here. The in-product Channels screen provides a connection disclosure and a Disconnect action.</p>
      </Section>

      <Section id="rights" title="7. Your choices and rights">
        <p>You can choose not to connect YouTube and can use the public website without signing in. You can disconnect a connected channel in RyanYt's Channels area; this removes the saved connection and attempts Google revocation. You may also revoke access in your Google Account. For account-data, video-file, correction or deletion requests, contact the owner at the placeholder email above. Depending on your location, you may have additional rights to access, correct, delete, restrict or object to processing, or complain to a data-protection authority. Applicable rights and response duties depend on the law governing the request.</p>
      </Section>

      <Section id="children" title="8. Children's privacy and age requirements">
        <p>RyanYt is a general creator-workflow service and is not directed to children under 13. We do not knowingly seek personal information from children under 13. Users connecting a Google or YouTube account must also meet Google's applicable age and account requirements in their country. If local law requires a higher age to use this service independently, that higher age applies; minors who may use the service must have any legally required parent or guardian permission. The current product does not perform age verification. If you believe a child has provided information, contact <code>[PRIVACY CONTACT EMAIL — OWNER MUST REPLACE BEFORE LAUNCH]</code>.</p>
      </Section>

      <Section id="updates" title="9. Changes to this policy">
        <p>We may update this policy when the service, data practices or legal requirements change. We will update the date and publish the revised text here; where required, we will provide notice and obtain renewed consent before using Google data for a materially new purpose. Do not rely on an older copy. The owner must keep this policy and the in-product disclosure synchronized with the actual product.</p>
      </Section>

      <Section id="contact" title="10. Contact and owner action required">
        <p>Privacy requests and questions: <code>[PRIVACY CONTACT EMAIL — OWNER MUST REPLACE BEFORE PUBLIC LAUNCH]</code>. Responsible operator/legal name and jurisdiction: <code>[OWNER MUST PROVIDE LEGAL NAME / ORGANIZATION AND APPLICABLE LOCATION]</code>. These are intentional placeholders, not active contact details. The owner must replace them and establish a deletion-response process before relying on this page for Google verification.</p>
      </Section>
    </LegalLayout>
  )
}
