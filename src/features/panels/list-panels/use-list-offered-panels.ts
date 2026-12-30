'use client';

import { useQuery } from '@tanstack/react-query';
import { panelsQueryKeys } from '../panels.query-keys';
import type { MasterPanel } from '../panels.interface';
import { listPanels } from './list-panels.service';

const onlyOffered = (panels: MasterPanel[]) => panels.filter(({ isOffered }) => isOffered);

/** The tests to choose from for a new sample, visit or bill. Shares its request with `useListPanels`. */
export const useListOfferedPanels = () =>
  useQuery({ queryKey: panelsQueryKeys.list(), queryFn: listPanels, staleTime: 5 * 60 * 1000, select: onlyOffered });
