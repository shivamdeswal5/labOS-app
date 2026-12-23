export interface ResultValue {
  parameterId: string;
  value: string;
  remarks?: string | null;
}

export interface EnterResultsRequest {
  values: ResultValue[];
  remarks?: string | null;
}
