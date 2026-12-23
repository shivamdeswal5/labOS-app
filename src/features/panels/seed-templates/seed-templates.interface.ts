export interface SeedTemplatesDto {
  templateIds: string[];
  /** The lab's own prices. */
  prices: { templateId: string; price: number }[];
}
