import { useEffect, useState } from 'react';

const TICK_MS = 30_000;

/** The time, moving on every 30 seconds, so "20 min left" is never far off. It asks the backend nothing. */
export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, []);
  return now;
}
