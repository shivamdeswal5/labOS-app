import { ReportBarcode } from '@/components/ui/barcode';
import type { Sticker } from '../../sticker-modal.formatter';

/** One 50 × 25 mm label, in real size on the screen and on paper. Who it is, the age, the sex and the tube are never cut; the list of tests may be. */
export function SampleSticker({ sticker }: { sticker: Sticker }) {
  return (
    <div className="sample-sticker flex h-[25mm] w-[50mm] flex-col justify-between overflow-hidden bg-white px-[2mm] py-[1.2mm] leading-[1.12] text-black">
      <div>
        <p className="text-[8pt] font-bold wrap-anywhere">{sticker.patientName}</p>
        <p className="text-[6.5pt]">
          <strong>{sticker.ageAndSex}</strong> · {sticker.specimen}
        </p>
        <p className="truncate text-[6pt]">{sticker.tests}</p>
      </div>
      <div className="flex flex-col items-center">
        <ReportBarcode value={sticker.reportNumber} width={1} height={16} />
        <div className="flex w-full justify-between text-[6pt]">
          <span className="font-bold">{sticker.reportNumber}</span>
          <span>{sticker.registeredAt}</span>
        </div>
      </div>
    </div>
  );
}
