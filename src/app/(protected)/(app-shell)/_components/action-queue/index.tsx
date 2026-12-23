import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { DashboardStats } from '@/features/reports/get-dashboard-stats/get-dashboard-stats.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { cn } from '@/lib/utils';
import { toActionItems } from './action-queue.formatter';

interface ActionQueueProps {
  /** Undefined while loading. */
  stats?: DashboardStats;
}

export function ActionQueue({ stats }: ActionQueueProps) {
  const { canAccessRoute } = useRBAC();

  if (!stats) return <div aria-label="Loading" className="h-40 rounded-lg border border-border bg-muted/40 animate-pulse" />;

  const items = toActionItems(stats).filter(({ href }) => canAccessRoute(href.split('?')[0]));

  return (
    <section className="rounded-lg border border-border bg-card overflow-hidden">
      <h2 className="px-4 py-2.5 bg-muted/50 border-b border-border text-xs font-semibold text-muted-foreground">Waiting for you</h2>

      {items.length === 0 ? (
        <div className="py-8 px-4 flex flex-col items-center gap-2 text-center">
          <CheckCircle2 className="w-8 h-8 text-emerald-500" />
          <p className="text-sm font-semibold text-foreground">Nothing is waiting</p>
        </div>
      ) : (
        <ul className="divide-y divide-border">
          {items.map((item) => (
            <li
              key={item.id}
              className={cn('p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3', item.isUrgent && 'bg-destructive/5')}
            >
              <div>
                <p className={cn('text-sm font-semibold', item.isUrgent ? 'text-destructive' : 'text-foreground')}>{item.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.detail}</p>
              </div>
              <Button
                asChild
                size="sm"
                variant={item.isUrgent ? 'destructive' : 'outline'}
                className="h-8 text-xs gap-1 shrink-0 self-start sm:self-auto"
              >
                <Link href={item.href}>
                  {item.action}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
