export interface DraftResultValue {
  parameterId: string;
  value: string;
  isOutOfRange?: boolean;
}

export interface GenerateClinicalRemarksRequest {
  draftValues?: DraftResultValue[];
}

export interface ClinicalRemarksResponse {
  impression: string;
}
