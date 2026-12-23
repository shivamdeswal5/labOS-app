export interface QueryErrorStateProps {
  /** What failed to load, e.g. "Couldn't load invoices". */
  title: string;
  /** The query's error; its message is shown when it is an Error (ApiError extends Error). */
  error: unknown;
  onRetry: () => void;
  isRetrying?: boolean;
  className?: string;
}
