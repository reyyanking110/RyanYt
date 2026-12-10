import type { Metadata } from 'next'
import LandingPage from '@/components/landing-page'

export const metadata: Metadata = {
  title: 'RyanYt — Your creator workflow, in one place',
  description: 'A private workspace for source-video uploads, rules-based metadata drafts and a YouTube channel connection flow.',
}

export default function Home() {
  return <LandingPage />
}
