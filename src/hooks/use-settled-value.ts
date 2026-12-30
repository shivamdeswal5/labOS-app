'use client';

import { useEffect, useState } from 'react';

/** How long someone must stop typing before the backend is asked. */
export const TYPING_PAUSE_MS = 300;

/** Follows a value once it stops changing, so a search asks once and not for every letter. */
export function useSettledValue<TValue>(value: TValue): TValue {
  const [settledValue, setSettledValue] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettledValue(value), TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [value]);
  return settledValue;
}
