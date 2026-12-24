import { describeFailure } from '@/config/api-error';

interface FormErrorProps {
  /** What did not happen, e.g. "The invoice was not saved". */
  title: string;
  error: Error | null | undefined;
}

/** Why the server refused the form. Renders nothing while there is no error. */
export function FormError({ title, error }: FormErrorProps) {
  if (!error) return null;
  return (
    <p role="alert" className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
      {describeFailure(title, error)}
    </p>
  );
}
