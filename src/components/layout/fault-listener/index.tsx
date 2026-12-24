'use client';

import { useEffect } from 'react';
import { reportFault } from '@/features/monitoring/report-fault/report-fault.service';

/** Catches faults outside the drawing of a page: in clicks, timers and unfinished requests. `PageFault` has the rest. */
export function FaultListener() {
  useEffect(() => {
    const handleError = (event: ErrorEvent) => reportFault(event.error);
    const handleRejection = (event: PromiseRejectionEvent) => reportFault(event.reason);
    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleRejection);
    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, []);

  return null;
}
