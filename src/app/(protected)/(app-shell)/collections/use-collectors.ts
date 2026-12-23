'use client';

import { useListMembers } from '@/features/labs/list-members/use-list-members';

/**
 * Who can be sent to collect samples. In a lab of one to three people the owner or technician often goes, so this is
 * everyone except the pathologist, phlebotomists first.
 */
export function useCollectors() {
  const { data: members = [], isLoading, error } = useListMembers();
  const collectors = members
    .filter((member) => member.role !== 'PATHOLOGIST')
    .sort((a, b) => Number(b.role === 'PHLEBOTOMIST') - Number(a.role === 'PHLEBOTOMIST'));
  return { collectors, isLoading, error };
}
