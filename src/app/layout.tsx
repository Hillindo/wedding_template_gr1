import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
const inter = Inter({ subsets: ['latin'] })

const title = process.env.OG_TITLE || 'Wedding Invitation'
const description = process.env.OG_DESCRIPTION || 'You are invited to celebrate our wedding.'
const openGraphUrl = process.env.OG_URL || undefined
const openGraphImage = process.env.OG_IMAGE || undefined

export const metadata: Metadata = {
  title,
  description,
  metadataBase: openGraphUrl ? new URL(openGraphUrl) : undefined,
  openGraph: {
    title,
    description,
    url: openGraphUrl,
    type: 'website',
    images: openGraphImage ? [{ url: openGraphImage, width: 720, height: 400 }] : [],
  },
  icons: {
    icon: '/logo/iconpastinikah.svg',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
