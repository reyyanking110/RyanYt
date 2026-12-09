import Workspace from '@/components/workspace'
import LandingPage from '@/components/landing-page'
import { createServerSupabaseClient } from '@/lib/supabase-server'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'RyanYt — Your creator workflow, in one place',
  description: 'A private workspace for source-video uploads, rules-based metadata drafts and a YouTube channel connection flow.',
}

export default async function Home() {
  const supabase = await createServerSupabaseClient()
  if (!supabase) return <LandingPage />
  try {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) return <Workspace userId={user.id} userEmail={user.email ?? ''} />
  } catch {
    // Authentication outages must not block access to the public homepage.
  }
  return <LandingPage />
}
