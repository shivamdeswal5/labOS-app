import type { UpdateLabDto } from '../update-lab/update-lab.interface';

/** POST /labs body (CreateLabDto): the lab and its owner's profile. */
export interface CreateLabDto extends UpdateLabDto {
  ownerFullName: string;
  planSlug: string;
  billingCycle: string;
}
