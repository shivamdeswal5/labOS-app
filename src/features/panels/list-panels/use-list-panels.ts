'use client';

import { useQuery } from '@tanstack/react-query';
import { panelsQueryKeys } from '../panels.query-keys';
import { listPanels } from './list-panels.service';

export const useListPanels = () =>
  useQuery({ queryKey: panelsQueryKeys.list(), queryFn: listPanels, staleTime: 5 * 60 * 1000 });
