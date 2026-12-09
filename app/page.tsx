import Workspace from '@/components/workspace'
import AuthScreen from '@/components/auth-screen'
import { createServerSupabaseClient } from '@/lib/supabase-server'

export default async function Home(){
 const supabase=await createServerSupabaseClient()
 if(!supabase) return <Workspace />
 const {data:{user}}=await supabase.auth.getUser()
 if(!user) return <AuthScreen />
 return <Workspace userId={user.id} userEmail={user.email ?? ''} />
}
