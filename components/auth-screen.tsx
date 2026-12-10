'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight, CheckCircle2, CircleAlert, LoaderCircle, Play, ShieldCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase'
import { youtubeErrorMessage } from '@/lib/youtube-ui-errors'

export default function AuthScreen({ initialMode = 'signin' }: { initialMode?: 'signin'|'signup' }){
 const router=useRouter(); const [mode,setMode]=useState<'signin'|'signup'|'reset'>(initialMode); const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [busy,setBusy]=useState(false); const [message,setMessage]=useState(''); const [error,setError]=useState('')
 useEffect(()=>{const params=new URLSearchParams(window.location.search);const authError=params.get('auth_error');const youtubeError=params.get('youtube_error');if(authError==='confirmation')setError('The email confirmation link could not be completed. Request a new link or try signing in.');else if(youtubeError)setError(youtubeErrorMessage(youtubeError))},[])
 async function submit(e:React.FormEvent){
  e.preventDefault();setBusy(true);setError('');setMessage('')
  try {
   const supabase=createClient()
   if(mode==='signin'){
    const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password})
    if(error)throw error
router.replace('/dashboard');router.refresh()
   } else if(mode==='signup'){
    const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:`${window.location.origin}/auth/callback`}})
    if(error)throw error
    if(data.session){router.replace('/dashboard');router.refresh()}else setMessage('Check your inbox for a confirmation link. You will sign in after confirming your email.')
   } else {
    const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:`${window.location.origin}/auth/callback?next=/account/password`})
    if(error)throw error
    setMessage('If an account exists for that email, a password reset link has been sent.')
   }
  }catch(err:any){setError(err?.message||'Unable to complete that request. Please try again.')}finally{setBusy(false)}
 }
 const heading=mode==='signin'?'Welcome back':mode==='signup'?'Create your account':'Reset your password'
 return <main className="flex min-h-screen items-center justify-center bg-ink px-4 py-10"><div className="w-full max-w-[410px]"><div className="mb-8 flex items-center justify-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold/40 bg-gold/10"><Play size={17} className="fill-gold text-gold"/></div><div><div className="text-[17px] font-semibold tracking-[-.03em]">Ryan<span className="text-gold">Yt</span></div><div className="mt-0.5 text-[9px] tracking-[.18em] text-muted">CREATE. AUTOMATE. GROW.</div></div></div><div className="rounded-2xl border border-line bg-panel p-6 shadow-2xl sm:p-8"><div className="mb-2 text-[10px] font-medium uppercase tracking-[.16em] text-gold">Creator workspace</div><h1 className="text-[23px] font-semibold tracking-[-.04em]">{heading}<span className="text-gold">.</span></h1><p className="mt-2 text-[12px] leading-5 text-[#92948c]">{mode==='signin'?'Sign in to access your private projects and videos.':mode==='signup'?'A secure workspace for your videos, drafts and channel workflow.':'We will email a secure password reset link if the address is registered.'}</p><form onSubmit={submit} className="mt-6 space-y-4"><div><label htmlFor="auth-email" className="mb-1.5 block text-[11px] font-medium text-[#d7d6cd]">Email</label><input id="auth-email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-[#141512] px-3 text-[12px] outline-none focus:border-[#9f8954]" placeholder="you@example.com"/></div>{mode!=='reset'&&<div><label htmlFor="auth-password" className="mb-1.5 block text-[11px] font-medium text-[#d7d6cd]">Password</label><input id="auth-password" type="password" autoComplete={mode==='signin'?'current-password':'new-password'} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-[#141512] px-3 text-[12px] outline-none focus:border-[#9f8954]" placeholder={mode==='signin'?'Your password':'At least 8 characters'}/></div>}{error&&<div role="alert" className="flex gap-2 rounded-lg border border-[#6c3f35] bg-[#38251f] p-3 text-[11px] leading-4 text-[#efb5a5]"><CircleAlert size={14} className="mt-0.5 shrink-0"/>{error}</div>}{message&&<div role="status" className="flex gap-2 rounded-lg border border-[#424738] bg-[#25291f] p-3 text-[11px] leading-4 text-[#c8d7b8]"><CheckCircle2 size={14} className="mt-0.5 shrink-0"/>{message}</div>}<button disabled={busy} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-gold text-[12px] font-semibold text-[#191812] transition hover:bg-[#ebcc80] disabled:opacity-60">{busy?<LoaderCircle size={15} className="animate-spin"/>:<>{mode==='signin'?'Sign in':mode==='signup'?'Create account':'Send reset link'}<ArrowRight size={14}/></>}</button></form><div className="mt-5 flex flex-wrap justify-between gap-x-4 gap-y-2 text-[11px]">{mode==='signin'?<><button onClick={()=>{setMode('signup');setError('');setMessage('')}} className="text-[#c9c9bf] hover:text-gold">Create an account</button><button onClick={()=>{setMode('reset');setError('');setMessage('')}} className="text-[#8e9088] hover:text-gold">Forgot password?</button></>:<button onClick={()=>{setMode('signin');setError('');setMessage('')}} className="text-[#c9c9bf] hover:text-gold">Back to sign in</button>}</div><div className="mt-6 flex items-center gap-2 border-t border-line pt-4 text-[10px] leading-4 text-[#7f8179]"><ShieldCheck size={14} className="shrink-0 text-gold"/>Your projects and uploads are private to your account.</div></div><div className="mt-4 text-center text-[10px] text-[#73756d]">You remain in control of every video and publication.</div><nav aria-label="Legal and home" className="mt-5 flex justify-center gap-5 text-[10px] text-[#85877e]"><Link href="/" className="hover:text-gold">Home</Link><Link href="/pages/privacy-policy" className="hover:text-gold">Privacy</Link><Link href="/pages/terms" className="hover:text-gold">Terms</Link></nav></div></main>
}
