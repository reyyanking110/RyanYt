import { redirect } from 'next/navigation'
import Workspace from '@/components/workspace'
import { createServerSupabaseClient } from '@/lib/supabase-server'

export default async function PrivateWorkspaceLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerSupabaseClient()
  if (!supabase) redirect('/login')

  let user: { id: string; email?: string } | null = null
  try {
    const result = await supabase.auth.getUser()
    user = result.error ? null : result.data.user
  } catch {
    // Fail closed for private workspace routes if Auth cannot verify the session.
  }
  if (!user) redirect('/login')

  return <>
    <Workspace userId={user.id} userEmail={user.email ?? ''} />
    {children}
  </>
}
