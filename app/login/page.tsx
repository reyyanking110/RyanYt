import type { Metadata } from 'next'
import AuthScreen from '@/components/auth-screen'

export const metadata: Metadata = { title: 'Log in — RyanYt', robots: { index: false, follow: true } }

export default function LoginPage() {
  return <AuthScreen initialMode="signin" />
}
