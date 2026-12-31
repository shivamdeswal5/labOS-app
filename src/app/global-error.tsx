'use client';

import { PageFault, type PageFaultProps } from '@/components/shared/page-fault';
import { schibstedGrotesk } from './fonts';
import './globals.css';

/** Only when the root layout itself breaks. It replaces the whole document, so it brings its own font and styles. */
export default function GlobalError(props: PageFaultProps) {
  return (
    <html lang="en" className={schibstedGrotesk.variable}>
      <body className="flex min-h-dvh bg-background font-sans text-foreground antialiased">
        <title>Pathiq</title>
        <PageFault {...props} />
      </body>
    </html>
  );
}
