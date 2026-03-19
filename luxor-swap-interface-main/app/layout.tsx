import './globals.css';

import type React from 'react';
import { Suspense } from 'react';

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

import { WalletContextProvider } from '@/components/wallet-provider';
import { Analytics } from '@vercel/analytics/next';

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
})

export const metadata: Metadata = {
  title: "LUXOR Swap - Purchase LXR Tokens",
  description: "Purchase LXR tokens with SOL on Solana blockchain",
  generator: "Next.js",
  icons: {
    icon: "/favicon.ico",        // default favicon
    shortcut: "/favicon.ico",    // browser shortcut icon
    apple: "/favicon.ico",       // Apple touch icon
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`font-sans ${inter.variable} antialiased`}>
        <WalletContextProvider>
          <Suspense fallback={null}>{children}</Suspense>
        </WalletContextProvider>
        <Analytics />
      </body>
    </html>
  )
}
