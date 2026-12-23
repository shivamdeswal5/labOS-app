/** The part of a report needed to send its link. */
export interface SendableReport {
  id: string;
  reportNumber: string;
  shareToken: string;
  patient?: { id?: string; name?: string | null; phone?: string | null } | null;
  reportPanels?: { panel?: { name: string } | null }[] | null;
}
