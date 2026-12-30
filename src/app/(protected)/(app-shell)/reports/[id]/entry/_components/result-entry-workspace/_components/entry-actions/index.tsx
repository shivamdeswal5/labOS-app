import { FormError } from '@/components/form/form-error';
import { Button } from '@/components/ui/button';
import type { ReadResult } from '@/lib/read-results';
import { goToResult } from '../../result-field';
import type { SaveState } from '../../use-save-results';

interface EntryActionsProps {
  enteredCount: number;
  testCount: number;
  nextEmpty?: ReadResult;
  /** Undefined for someone who may not sign. */
  onSign?: () => void;
  isSignable: boolean;
  isSigning: boolean;
  signError: Error | null;
  onSave: () => void;
  saveState: SaveState;
}

/** How far it is, whether it is saved, and signing. Always at the bottom of the screen. */
export function EntryActions({ enteredCount, testCount, nextEmpty, onSign, isSignable, isSigning, signError, onSave, saveState }: EntryActionsProps) {
  return (
    <footer className="sticky bottom-0 z-10 space-y-2.5 bg-card px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] shadow-[0_-1px_0_var(--color-border)] max-sm:order-last sm:rounded-b-3xl sm:px-7 sm:py-3">
      <FormError title="The report was not signed" error={signError} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p>
          <strong className="font-semibold">
            {enteredCount} of {testCount}
          </strong>{' '}
          entered
        </p>
        {nextEmpty && enteredCount > 0 && (
          <Button type="button" variant="link" onClick={() => goToResult(nextEmpty.id)} className="hidden px-0 sm:inline-flex">
            Next: {nextEmpty.name}
          </Button>
        )}
        <div role="status" className="flex min-w-0 flex-1 items-center gap-3 max-sm:text-sm">
          {saveState.error ? (
            <>
              <span className="font-semibold text-destructive">Not saved: {saveState.error}</span>
              <Button type="button" variant="link" onClick={onSave} className="px-0">
                Try again
              </Button>
            </>
          ) : (
            <span className="text-muted-foreground">{saveState.isSaving ? 'Saving…' : enteredCount > 0 ? 'Draft saved' : 'Saves as you go'}</span>
          )}
        </div>
        {onSign && (
          <Button type="button" onClick={onSign} disabled={!isSignable} title="Ctrl+Enter">
            {isSigning ? 'Signing…' : 'Check and sign'}
          </Button>
        )}
      </div>
    </footer>
  );
}
