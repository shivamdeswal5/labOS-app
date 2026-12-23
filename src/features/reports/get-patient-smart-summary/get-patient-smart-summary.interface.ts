export interface SmartSummaryParameter {
  parameterName: string;
  value: string;
  unit: string | null;
  status: 'OPTIMAL' | 'ATTENTION_NEEDED';
  explanationEn: string;
  explanationHi: string;
  lifestyleTipEn?: string | null;
  lifestyleTipHi?: string | null;
}

export interface PatientSmartSummary {
  overviewTextEn: string;
  overviewTextHi: string;
  testedCount: number;
  abnormalCount: number;
  highlightedParameters: SmartSummaryParameter[];
  consultationRecommendationEn: string;
  consultationRecommendationHi: string;
}
