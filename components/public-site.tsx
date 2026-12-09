import Link from 'next/link'
import { Play } from 'lucide-react'

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" aria-label="RyanYt home" className="inline-flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/40 bg-gold/10">
        <Play size={17} className="fill-gold text-gold" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-[17px] font-semibold tracking-[-.03em]">Ryan<span className="text-gold">Yt</span></span>
        {!compact && <span className="mt-0.5 block text-[9px] tracking-[.18em] text-muted">CREATE. AUTOMATE. GROW.</span>}
      </span>
    </Link>
  )
}

export function PublicHeader() {
  return (
    <header className="border-b border-line bg-[#141512]">
      <div className="mx-auto flex min-h-[72px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Brand />
        <nav aria-label="Main navigation" className="flex items-center gap-2 sm:gap-3">
          <Link href="/login" className="rounded-lg px-3 py-2 text-[12px] font-medium text-[#d0d0c8] transition hover:bg-white/[.05] hover:text-white">Log in</Link>
          <Link href="/signup" className="rounded-lg bg-gold px-3.5 py-2.5 text-[12px] font-semibold text-[#191812] transition hover:bg-[#ebcc80]">Get started</Link>
        </nav>
      </div>
    </header>
  )
}

export function PublicFooter() {
  return (
    <footer className="border-t border-line bg-[#141512]">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Brand compact />
        <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-[#a2a49b]">
          <Link href="/pages/privacy-policy" className="transition hover:text-gold">Privacy Policy</Link>
          <Link href="/pages/terms" className="transition hover:text-gold">Terms of Service</Link>
          <Link href="/login" className="transition hover:text-gold">Log in</Link>
        </nav>
        <p className="text-[10px] text-[#73756d]">© {new Date().getFullYear()} RyanYt</p>
      </div>
    </footer>
  )
}

export function LegalLayout({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ink text-[#f1f0eb]">
      <PublicHeader />
      <main className="mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="mb-10 border-b border-line pb-8">
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[.18em] text-gold">RyanYt · Legal</p>
          <h1 className="text-3xl font-semibold tracking-[-.04em] sm:text-4xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#a2a49b]">{subtitle}</p>
          <p className="mt-4 text-[11px] text-[#777971]">Last updated: December 9, 2026</p>
        </div>
        <article className="legal-copy space-y-9 text-[13px] leading-7 text-[#c4c5bc]">
          {children}
        </article>
      </main>
      <PublicFooter />
    </div>
  )
}
