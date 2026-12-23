'use client';

import { useQuery } from '@tanstack/react-query';
import { subscriptionQueryKeys } from '../subscription.query-keys';
import { listPlans } from './list-plans.service';

export const useListPlans = () =>
  useQuery({ queryKey: subscriptionQueryKeys.plans(), queryFn: listPlans, staleTime: 5 * 60 * 1000 });
