import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Solar Policy Intelligence | Lumen Energy',
  description: 'Market intelligence dashboard for solar policy news, regulatory activity, and search trends by US state.',
}

export const viewport: Viewport = {
  themeColor: '#0f1117',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="bg-[#0f1117]">
      <body>{children}</body>
    </html>
  )
}
