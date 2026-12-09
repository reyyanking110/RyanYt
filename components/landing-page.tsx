import Link from 'next/link'
import { ArrowRight, Check, FileVideo2, LockKeyhole, Sparkles, Youtube } from 'lucide-react'
import { PublicFooter, PublicHeader } from '@/components/public-site'

const features = [
  {
    icon: Youtube,
    title: 'Connect your YouTube channel',
    copy: 'Once Google OAuth is configured for this deployment, connect a channel and see its identity as returned by YouTube. The current connection phase does not publish or upload videos.',
    label: 'OAuth setup required',
  },
  {
    icon: LockKeyhole,
    title: 'Keep source footage private',
    copy: 'Upload MP4, MOV, WebM or MKV source clips to a private, account-scoped workspace. Current uploads are limited to 50 MB per file.',
    label: 'Private storage',
  },
  {
    icon: Sparkles,
    title: 'Draft metadata suggestions',
    copy: 'Create local, rules-based title, description and tag suggestions. They are drafts for you to review—not AI output or a publishing action.',
    label: 'Creator workflow',
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ink text-[#f1f0eb]">
      <PublicHeader />
      <main>
        <section className="border-b border-line bg-[#111210]">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1.15fr_.85fr] lg:items-center lg:gap-16">
            <div>
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#3c3c32] px-3 py-1.5 text-[10px] font-medium uppercase tracking-[.15em] text-[#c6b583]"><span className="h-1.5 w-1.5 rounded-full bg-gold" />A calmer creator workspace</p>
              <h1 className="max-w-2xl text-4xl font-semibold leading-[1.08] tracking-[-.055em] sm:text-5xl lg:text-[58px]">Your YouTube workflow, <span className="text-gold">in one place.</span></h1>
              <p className="mt-6 max-w-xl text-[15px] leading-7 text-[#a4a69d]">RyanYt helps creators keep source clips, channel connection and early video-planning tasks together—with clear control over what stays private and what gets shared.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/signup" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-gold px-5 text-[13px] font-semibold text-[#191812] transition hover:bg-[#ebcc80]">Get started <ArrowRight size={15} aria-hidden="true" /></Link>
                <Link href="/login" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-[#414239] px-5 text-[13px] font-medium text-[#e0e0d8] transition hover:bg-white/[.04]">Log in</Link>
              </div>
              <p className="mt-4 text-[11px] leading-5 text-[#777971]">No automatic publishing. YouTube connection currently retrieves channel details only.</p>
            </div>
            <div className="rounded-2xl border border-[#38392f] bg-[#171815] p-5 sm:p-7">
              <div className="flex items-start justify-between gap-4 border-b border-line pb-5">
                <div><p className="text-[10px] uppercase tracking-[.16em] text-[#85877e]">A workspace for</p><h2 className="mt-2 text-lg font-semibold tracking-[-.03em]">Your next video draft</h2></div>
                <span className="rounded-lg border border-[#4a473a] bg-[#222119] p-2.5 text-gold"><FileVideo2 size={18} aria-hidden="true" /></span>
              </div>
              <ul className="mt-5 space-y-4 text-[12px] text-[#bcbdb4]">
                {['Private source-video uploads (up to 50 MB)', 'A connected channel identity from YouTube', 'Reviewable, rules-based metadata drafts'].map(item => <li key={item} className="flex items-start gap-3"><Check size={15} className="mt-0.5 shrink-0 text-[#b7a36d]" aria-hidden="true" /><span>{item}</span></li>)}
              </ul>
              <div className="mt-6 rounded-xl border border-line bg-[#121310] p-4">
                <div className="flex items-center gap-2 text-[11px] font-medium text-[#e1dfd5]"><LockKeyhole size={14} className="text-gold" aria-hidden="true" />Your account, your control</div>
                <p className="mt-2 text-[11px] leading-5 text-[#85877e]">Connected channel details and uploaded footage are associated with your account. Review our <Link href="/pages/privacy-policy" className="text-[#d6bd7e] underline underline-offset-4 hover:text-white">Privacy Policy</Link>.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-[10px] font-medium uppercase tracking-[.18em] text-gold">What works today</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-.04em] sm:text-3xl">A focused foundation for your workflow</h2>
            <p className="mt-3 text-[13px] leading-6 text-[#92948c]">The current product combines secure account access with practical creator tools. Features still in development are not presented as available.</p>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">
            {features.map(({ icon: Icon, title, copy, label }) => (
              <article key={title} className="rounded-xl border border-line bg-panel p-5 sm:p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#4a473a] bg-[#222119] text-gold"><Icon size={18} aria-hidden="true" /></div>
                <p className="mt-5 text-[9px] font-medium uppercase tracking-[.16em] text-[#85877e]">{label}</p>
                <h3 className="mt-2 text-[15px] font-semibold tracking-[-.02em]">{title}</h3>
                <p className="mt-2 text-[12px] leading-6 text-[#92948c]">{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-line bg-[#151612]">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between">
            <div><p className="text-[10px] font-medium uppercase tracking-[.18em] text-gold">Built for creator control</p><h2 className="mt-2 text-xl font-semibold tracking-[-.03em]">A connected channel is not a published video.</h2><p className="mt-2 max-w-2xl text-[12px] leading-6 text-[#92948c]">RyanYt can show YouTube channel details after you authorize access. Publishing, scheduling, analytics sync and automated editing are not currently available.</p></div>
            <Link href="/signup" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#55503d] px-4 text-[12px] font-medium text-[#e2d7b8] transition hover:bg-white/[.04]">Create your workspace <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  )
}
