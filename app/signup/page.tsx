import type { Metadata } from 'next'
import AuthScreen from '@/components/auth-screen'

export const metadata: Metadata = { title: 'Get started — RyanYt', robots: { index: false, follow: true } }

export default function SignupPage() {
  return <AuthScreen initialMode="signup" />
}
