'use client';

import { useQuery } from '@tanstack/react-query';
import { panelsQueryKeys } from '../panels.query-keys';
import { listTemplates } from './list-templates.service';

export const useListTemplates = () =>
  useQuery({ queryKey: panelsQueryKeys.templates(), queryFn: listTemplates, staleTime: 30 * 60 * 1000 });
