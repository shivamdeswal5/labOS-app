export interface DaySummary {
  /** Money given back is taken off. */
  receivedToday: number;
  /** Left to pay where the report is signed. */
  toCollect: number;
  patientsToday: number;
  /** Visits of today, and older ones, whose sample is not taken yet. */
  visitsLeft: number;
  /** Sent to another lab, result not here yet. */
  sentOutWaiting: number;
}
