interface LoadErrorsProps {
  errors: (Error | null | undefined)[];
}

/** One line on pages with several queries: missing data must never look like "nothing here" or "₹0". */
export function LoadErrors({ errors }: LoadErrorsProps) {
  const messages = [...new Set(errors.filter((error) => error != null).map((error) => error.message))];
  if (messages.length === 0) return null;

  return (
    <p role="alert" className="p-3 rounded-lg border border-destructive/20 bg-destructive/5 text-sm text-destructive">
      Some information could not be loaded, so this page is incomplete: {messages.join('; ')}
    </p>
  );
}
