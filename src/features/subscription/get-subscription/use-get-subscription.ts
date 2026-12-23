'use client';

import { useQuery } from '@tanstack/react-query';
import { subscriptionQueryKeys } from '../subscription.query-keys';
import { getSubscription } from './get-subscription.service';

export const useGetSubscription = () =>
  useQuery({ queryKey: subscriptionQueryKeys.current(), queryFn: getSubscription, staleTime: 30 * 1000 });
