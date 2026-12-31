'use client';

import { PHONE } from '@/lib/phone-width';
import { useURLState } from './use-url-state';

/**
 * The record opened from a list, kept in the URL. On a phone it takes the place of the list, so it starts at the top,
 * and the phone's Back button returns to the list.
 */
export function useOpenedRecord(key: string) {
  const { getParam, setParams } = useURLState();
  const openRecord = (id: string, otherParams?: Record<string, string | null>) => {
    const isPhone = window.matchMedia(PHONE).matches;
    setParams({ ...otherParams, [key]: id }, { isNewStep: isPhone, scroll: isPhone });
  };
  return { openedId: getParam(key) || null, openRecord, closeRecord: () => setParams({ [key]: null }) };
}
