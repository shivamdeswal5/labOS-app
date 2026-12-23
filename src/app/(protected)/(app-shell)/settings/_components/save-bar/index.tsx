import { FormError } from '@/components/form/form-error';
import { Button } from '@/components/ui/button';

interface SaveBarProps {
  isDirty: boolean;
  isSaving: boolean;
  isSaved: boolean;
  error: Error | null;
  onDiscard: () => void;
}

/** The end of a settings form: what happened, and the buttons to save or go back to what is stored. */
export function SaveBar({ isDirty, isSaving, isSaved, error, onDiscard }: SaveBarProps) {
  return (
    <div className="space-y-3 pt-4 border-t border-border">
      <FormError title="Your changes were not saved" error={error} />
      <div className="flex items-center justify-end gap-3">
        {isDirty && <span className="text-xs text-muted-foreground">Not saved yet</span>}
        {isSaved && !isDirty && (
          <span role="status" className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
            Saved
          </span>
        )}
        <Button type="button" variant="outline" size="sm" onClick={onDiscard} disabled={!isDirty || isSaving}>
          Undo changes
        </Button>
        <Button type="submit" size="sm" disabled={!isDirty || isSaving}>
          {isSaving ? 'Saving…' : 'Save'}
        </Button>
      </div>
    </div>
  );
}
