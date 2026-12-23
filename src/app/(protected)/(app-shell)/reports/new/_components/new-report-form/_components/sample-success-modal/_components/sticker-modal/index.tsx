'use client';

import { createPortal } from 'react-dom';
import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { useGetLab } from '@/features/labs/get-lab/use-get-lab';
import type { RegisteredSample } from '../../sample-success-modal.interface';
import { SampleSticker } from './_components/sample-sticker';
import { toStickers } from './sticker-modal.formatter';

/** Prints the stickers alone, one per page of the size of a label. */
const PRINT_STYLE = `
  #sticker-print-area { display: none; }
  @media print {
    @page { size: 50mm 25mm; margin: 0; }
    body > *:not(#sticker-print-area) { display: none !important; }
    #sticker-print-area { display: block !important; }
    #sticker-print-area .sample-sticker { break-after: page; }
    #sticker-print-area .sample-sticker:last-child { break-after: auto; }
  }
`;

interface StickerModalProps {
  onClose: () => void;
  sample: RegisteredSample;
}

export function StickerModal({ onClose, sample }: StickerModalProps) {
  const { data: lab } = useGetLab();
  const stickers = toStickers(sample);
  const renderedStickers = stickers.map((sticker) => <SampleSticker key={sticker.specimen} sticker={sticker} labName={lab?.name} />);

  return (
    <>
      <Modal
        isOpen
        onClose={onClose}
        size="md"
        title={stickers.length === 1 ? 'Print the sticker' : `Print ${stickers.length} stickers`}
        description="Labels of 50 × 25 mm, one for each kind of sample."
      >
        <div className="space-y-4">
          <div className="flex flex-wrap justify-center gap-3 p-4 rounded-xl border border-border bg-muted">{renderedStickers}</div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Back
            </Button>
            <Button type="button" size="sm" onClick={() => window.print()} className="gap-1.5">
              <Printer className="w-3.5 h-3.5" />
              Print
            </Button>
          </div>
        </div>
      </Modal>
      {createPortal(
        <div id="sticker-print-area">
          <style>{PRINT_STYLE}</style>
          {renderedStickers}
        </div>,
        document.body,
      )}
    </>
  );
}
