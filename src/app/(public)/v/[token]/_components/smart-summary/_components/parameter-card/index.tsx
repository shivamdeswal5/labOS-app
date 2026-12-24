import { Badge } from '@/components/ui/badge';
import { TEXTS } from '../../smart-summary.constants';
import type { ExplainedResult, SummaryLanguage } from '../../smart-summary.interface';

const BADGE_VARIANTS = { IN_RANGE: 'success', OUT_OF_RANGE: 'warning', NOT_COMPARED: 'secondary' } as const;

interface ParameterCardProps {
  result: ExplainedResult;
  language: SummaryLanguage;
}

export function ParameterCard({ result, language }: ParameterCardProps) {
  const texts = TEXTS[language];
  const tip = result.tip[language];

  return (
    <li className="p-4 space-y-2 bg-card rounded-xl border border-border text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          {result.name}
          <Badge variant={BADGE_VARIANTS[result.status]}>{texts.status[result.status]}</Badge>
        </p>
        <p className="font-bold tabular-nums">
          {result.value} <span className="text-sm font-normal text-muted-foreground">{result.unit}</span>
        </p>
      </div>
      <p className="text-muted-foreground">
        <strong className="font-medium text-foreground">{texts.whatItIs}</strong>
        {result.explanation[language]}
      </p>
      {tip && (
        <p className="p-2 rounded-lg bg-muted text-muted-foreground">
          <strong className="font-medium text-foreground">{texts.tip}</strong>
          {tip}
        </p>
      )}
    </li>
  );
}
