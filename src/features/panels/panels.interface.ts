/** GRID exists in the backend but has no editor yet. */
export type ParameterInputType = 'NUMBER' | 'TEXT' | 'DROPDOWN' | 'GRID';

export type NormalRangeType = 'numeric' | 'text' | 'gender_specific' | 'by_age';

export interface GenderRange {
  min: number;
  max: number;
}

export interface AgeLimit {
  value: number;
  unit: 'days' | 'months' | 'years';
}

export interface AgeRange {
  /** Missing: both sexes. */
  sex?: 'MALE' | 'FEMALE';
  /** Included. Missing: from birth. */
  from?: AgeLimit;
  /** Not included. Missing: no end. */
  to?: AgeLimit;
  min?: number;
  max?: number;
  panicLow?: number;
  panicHigh?: number;
}

/** As the lab sets it up. On a report the backend has already chosen the range for the patient, so it is never `by_age` there. */
export interface StructuredNormalRange {
  type: NormalRangeType;
  min?: number;
  max?: number;
  male?: GenderRange;
  female?: GenderRange;
  text?: string;
  /** Only for `by_age`. */
  ages?: AgeRange[];
  panicLow?: number;
  panicHigh?: number;
}

export interface MasterParameter {
  id: string;
  name: string;
  nameLocal: string | null;
  unit: string | null;
  inputType: ParameterInputType;
  options: string[] | null;
  method: string | null;
  normalRange: StructuredNormalRange | null;
  /** The range as the lab reads and edits it; `normalRange` is what is saved. */
  referenceText: string;
  sortOrder: number;
}

export interface MasterSection {
  id: string;
  name: string;
  sortOrder: number;
  parameters: MasterParameter[];
}

export interface MasterPanel {
  id: string;
  code: string | null;
  name: string;
  category: string;
  price: number;
  /** What to collect, one entry per tube. Empty: the lab has not set it. */
  specimens: string[];
  tatMinutes: number | null;
  /** What one test costs the lab. Null when it is not set, or for people who do not set prices. */
  cost: number | null;
  /** False: kept for old reports, but not offered for new samples. */
  isOffered: boolean;
  needsFasting: boolean;
  doneThisMonth: number;
  sortOrder: number;
  sections: MasterSection[];
  updatedAt: string;
}
