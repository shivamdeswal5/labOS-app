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
    <div className="space-y-3 pt-1">
      <FormError title="Your changes were not saved" error={error} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" disabled={!isDirty || isSaving}>
          {isSaving ? 'Saving…' : 'Save'}
        </Button>
        {isDirty && !isSaving && (
          <Button type="button" variant="link" onClick={onDiscard} className="px-0">
            Undo changes
          </Button>
        )}
        {isSaved && !isDirty && (
          <span role="status" className="font-semibold text-signed">
            Saved
          </span>
        )}
      </div>
    </div>
  );
}
