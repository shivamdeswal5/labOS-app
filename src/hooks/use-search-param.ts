'use client';

import { useState } from 'react';
import { useURLState } from './use-url-state';

/**
 * Search text kept in the URL, so a filtered list can be reloaded or shared. The box keeps its own copy: the URL
 * updates a moment later and would drop letters while typing fast. A new search starts at page one.
 */
export function useSearchParam(key = 'search'): [string, (text: string) => void] {
  const { getParam, setParams } = useURLState();
  const urlText = getParam(key);
  const [text, setText] = useState(urlText);
  const [seenUrlText, setSeenUrlText] = useState(urlText);
  const [sentTexts, setSentTexts] = useState<string[]>([]);

  // The URL changed. Our own typing arriving late is ignored; a change made elsewhere (header search, Back button,
  // "Clear filters") goes into the box.
  if (urlText !== seenUrlText) {
    setSeenUrlText(urlText);
    if (!sentTexts.includes(urlText)) setText(urlText);
    if (!sentTexts.includes(urlText) || urlText === text) setSentTexts([]);
  }

  const changeText = (next: string) => {
    setText(next);
    setSentTexts([...sentTexts, next]);
    setParams({ [key]: next, page: null });
  };
  return [text, changeText];
}
