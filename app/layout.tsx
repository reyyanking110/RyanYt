import type { Metadata } from 'next'
import './globals.css'
export const metadata: Metadata = { title: 'RyanYt — Create. Automate. Grow.', description: 'A thoughtful workspace for creating and managing your YouTube workflow.' }
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body>{children}</body></html> }
