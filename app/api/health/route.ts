import { NextResponse } from 'next/server'
export async function GET(){return NextResponse.json({service:'RyanYt web',status:'ok',integrations:{supabaseConfigured:Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),videoServiceConfigured:Boolean(process.env.VIDEO_API_URL)}})}
