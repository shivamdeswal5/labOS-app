'use client';

import { useMutation } from '@tanstack/react-query';
import { ArrowDownToLine } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ExportCsvButtonProps {
  /** Loads every matching row, not only the page on screen, and saves the file. */
  onExport: () => Promise<void>;
  disabled?: boolean;
}

export function ExportCsvButton({ onExport, disabled }: ExportCsvButtonProps) {
  const exportFile = useMutation({ mutationFn: onExport });

  return (
    <div>
      <Button type="button" variant="outline" onClick={() => exportFile.mutate()} disabled={disabled || exportFile.isPending} className="gap-1.5 text-sm">
        <ArrowDownToLine className="w-3.5 h-3.5" />
        {exportFile.isPending ? 'Preparing…' : 'Export CSV'}
      </Button>
      {exportFile.error && (
        <p role="alert" className="mt-1 text-sm text-destructive">
          The file was not saved: {exportFile.error.message}
        </p>
      )}
    </div>
  );
}
