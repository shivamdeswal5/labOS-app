import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { FaultListener } from '@/components/layout/fault-listener';
import { AuthProvider } from '@/providers/auth-provider';
import { QueryProvider } from '@/providers/query-provider';
import { schibstedGrotesk } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Pathiq', template: '%s | Pathiq' },
  description: 'Samples, results, reports and bills for small diagnostic labs.',
  icons: {
    icon: [
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
};

/** `cover` gives the bottom bar the real size of the phone's own bar (safe-area-inset). */
export const viewport: Viewport = { themeColor: '#06323a', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // Browser extensions change these two tags before React starts.
    <html lang="en" className={schibstedGrotesk.variable} suppressHydrationWarning>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased" suppressHydrationWarning>
        <FaultListener />
        <QueryProvider>
          <AuthProvider>{children}</AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
