import { ReportBarcode } from '@/components/ui/barcode';
import type { Sticker } from '../../sticker-modal.formatter';

interface SampleStickerProps {
  sticker: Sticker;
  labName: string | undefined;
}

/** One 50 × 25 mm label, in real size on the screen and on paper. */
export function SampleSticker({ sticker, labName }: SampleStickerProps) {
  return (
    <div className="sample-sticker w-[50mm] h-[25mm] px-[2mm] py-[1.2mm] flex flex-col justify-between overflow-hidden bg-white text-black font-mono leading-tight">
      <div className="flex justify-between gap-1 text-[6.5pt] font-bold">
        <span className="truncate">{labName}</span>
        <span className="truncate max-w-[60%]">{sticker.specimen}</span>
      </div>
      <div>
        <p className="truncate text-[8pt] font-bold">{sticker.patient}</p>
        <p className="truncate text-[6.5pt]">{sticker.tests}</p>
      </div>
      <div className="flex flex-col items-center">
        <ReportBarcode value={sticker.reportNumber} width={1} height={18} />
        <div className="w-full flex justify-between text-[6pt]">
          <span className="font-bold">{sticker.reportNumber}</span>
          <span>{sticker.registeredAt}</span>
        </div>
      </div>
    </div>
  );
}
