'use client';

import { PageFault, type PageFaultProps } from '@/components/shared/page-fault';

export default function RootError(props: PageFaultProps) {
  return (
    <main className="flex min-h-dvh">
      <PageFault {...props} />
    </main>
  );
}
