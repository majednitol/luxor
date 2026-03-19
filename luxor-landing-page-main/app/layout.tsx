import './globals.css';

import type React from 'react';
import { Suspense } from 'react';

import { GeistMono } from 'geist/font/mono';
import { GeistSans } from 'geist/font/sans';
import type { Metadata } from 'next';

import { PasswordProtection } from '@/components/password-protection';
import { Analytics } from '@vercel/analytics/next';

export const metadata: Metadata = {
  title: "LXR Network - Revolutionary Blockchain Staking",
  description:
    "LXR Network introduces a deflationary staking model that drives sustainable value growth while rewarding ecosystem contributors.",
  generator: "Next.js",
  icons: {
    icon: "/favicon.ico",        // default favicon
    shortcut: "/favicon.ico",    // browser shortcut icon
    apple: "/favicon.ico",       // Apple touch icon
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <Suspense fallback={<div>Loading...</div>}>
          <PasswordProtection>{children}</PasswordProtection>
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
