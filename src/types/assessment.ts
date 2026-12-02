export type RiskCategory = 'low' | 'moderate' | 'high';
export type QualityStatus = 'optimal' | 'acceptable' | 'review_needed';

export type FieldSectionId =
  | 'demographics'
  | 'vitals'
  | 'metabolic'
  | 'lifestyle';

export interface SelectOption {
  label: string;
  value: string;
}

export interface DatasetSchemaField {
  key: string;
  label: string;
  section: FieldSectionId;
  type: 'number' | 'select';
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  description: string;
  tooltip: string;
  required: boolean;
  options?: SelectOption[];
  clinicalReference?: string;
  isProvisional?: boolean;
}

export interface DatasetSchemaProfile {
  id: string;
  name: string;
  version: string;
  description: string;
  isProvisional: boolean;
  fields: DatasetSchemaField[];
}

export type AssessmentInputValues = Record<string, string>;

export interface QualityFlag {
  fieldKey: string;
  fieldLabel: string;
  message: string;
  severity: 'info' | 'warning';
}

export interface QualityCheckResult {
  overallScore: number;
  status: QualityStatus;
  completenessPct: number;
  flags: QualityFlag[];
}

export interface FeatureContribution {
  featureKey: string;
  featureLabel: string;
  valueDisplay: string;
  shapValue: number;
  direction: 'risk_increasing' | 'risk_reducing';
  clinicalNote: string;
}

export interface AssessmentRecord {
  id: string;
  patientRef: string;
  createdAt: string;
  schemaId: string;
  schemaName: string;
  input: AssessmentInputValues;
  riskProbability: number;
  riskCategory: RiskCategory;
  confidenceScore: number;
  qualityCheck: QualityCheckResult;
  contributions: FeatureContribution[];
  summaryNarrative: string;
  notes?: string;
  isDemoData: true;
}

export interface AssessmentFilterParams {
  search?: string;
  riskCategory?: RiskCategory | 'all';
  qualityStatus?: QualityStatus | 'all';
  sortBy?: 'createdAt' | 'riskProbability' | 'qualityScore' | 'patientRef';
  sortDirection?: 'asc' | 'desc';
  page?: number;
  pageSize?: number;
}

export interface DashboardSummary {
  totalAssessments: number;
  highRiskCount: number;
  averageQualityScore: number;
  averageRiskProbability: number;
  riskDistribution: Array<{
    category: string;
    key: RiskCategory;
    count: number;
    percentage: number;
  }>;
  weeklyTrend: Array<{
    label: string;
    assessments: number;
    avgQuality: number;
  }>;
}
