import type { FeatureContribution } from './assessment';

export interface GlobalShapFeature {
  featureKey: string;
  featureLabel: string;
  meanAbsShap: number;
  dominantDirection: 'risk_increasing' | 'risk_reducing' | 'bidirectional';
  clinicalDomain: string;
}

export interface LimeRule {
  condition: string;
  weight: number;
  direction: 'risk_increasing' | 'risk_reducing';
}

export interface ExplainabilitySnapshot {
  assessmentId: string;
  patientRef: string;
  baseValue: number;
  predictedProbability: number;
  qualityGateScore: number;
  qualityGateImpact: string;
  features: FeatureContribution[];
  limeRules: LimeRule[];
  narrative: string;
  isMockData: true;
}
