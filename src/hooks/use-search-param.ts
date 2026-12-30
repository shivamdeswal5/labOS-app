'use client';

import { useEffect, useEffectEvent, useState } from 'react';
import { TYPING_PAUSE_MS } from './use-settled-value';
import { useURLState } from './use-url-state';

/**
 * Search text kept in the URL, so a filtered list can be reloaded or shared: the text in the box, how to change it, and
 * the text in the URL to search with. The URL follows when typing pauses, so a list is asked for once and not for every
 * letter. A new search starts at page one.
 */
export function useSearchParam(key = 'search'): [text: string, changeText: (text: string) => void, urlText: string] {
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

  const sendToUrl = useEffectEvent(() => {
    setSentTexts([...sentTexts, text]);
    setParams({ [key]: text, page: null });
  });
  useEffect(() => {
    if (text === urlText) return;
    const timer = setTimeout(sendToUrl, TYPING_PAUSE_MS);
    return () => clearTimeout(timer);
  }, [text, urlText]);

  return [text, setText, urlText];
}
