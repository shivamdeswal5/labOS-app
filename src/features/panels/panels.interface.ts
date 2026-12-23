/** GRID exists in the backend but has no editor yet. */
export type ParameterInputType = 'NUMBER' | 'TEXT' | 'DROPDOWN' | 'GRID';

export type NormalRangeType = 'numeric' | 'text' | 'gender_specific';

export interface GenderRange {
  min: number;
  max: number;
}

export interface StructuredNormalRange {
  type: NormalRangeType;
  min?: number;
  max?: number;
  male?: GenderRange;
  female?: GenderRange;
  text?: string;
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
  specimenType: string | null;
  tatMinutes: number | null;
  sortOrder: number;
  sections: MasterSection[];
  updatedAt: string;
}
