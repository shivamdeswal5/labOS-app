/** The entries to mark as paid. Sending ids, not only the doctor, settles exactly what the owner saw on screen. */
export interface SettleCommissionRequest {
  entryIds: string[];
}
