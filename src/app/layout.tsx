import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import QuickExit from '@/components/QuickExit';
import StealthToggle from '@/components/StealthToggle';

export const metadata: Metadata = {
  title: 'SafeSpeak',
  description:
    'Anonymous reporting with encryption, AI-assisted triage, and safety-first support.',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: { url: '/icon-192.png' },
  },
};

export const viewport: Viewport = {
  themeColor: '#2563eb',
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-night text-slate-100">
        <div className="fixed left-4 top-4 z-50 flex gap-2">
          <QuickExit />
          <StealthToggle />
        </div>
        <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-16">
          {children}
        </main>
      </body>
    </html>
  );
}
