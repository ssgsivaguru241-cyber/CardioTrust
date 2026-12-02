import type { GlobalShapFeature, ExplainabilitySnapshot } from '@/types/explainability';
import type { AssessmentRecord } from '@/types/assessment';

export const MOCK_GLOBAL_SHAP_FEATURES: GlobalShapFeature[] = [
  {
    featureKey: 'systolicBp',
    featureLabel: 'Systolic Blood Pressure',
    meanAbsShap: 0.148,
    dominantDirection: 'risk_increasing',
    clinicalDomain: 'Hemodynamics',
  },
  {
    featureKey: 'age',
    featureLabel: 'Patient Age',
    meanAbsShap: 0.132,
    dominantDirection: 'risk_increasing',
    clinicalDomain: 'Demographics',
  },
  {
    featureKey: 'smokingStatus',
    featureLabel: 'Smoking Status',
    meanAbsShap: 0.114,
    dominantDirection: 'bidirectional',
    clinicalDomain: 'Lifestyle',
  },
  {
    featureKey: 'fastingGlucose',
    featureLabel: 'Fasting Blood Glucose',
    meanAbsShap: 0.096,
    dominantDirection: 'risk_increasing',
    clinicalDomain: 'Metabolic',
  },
  {
    featureKey: 'totalCholesterol',
    featureLabel: 'Total Cholesterol',
    meanAbsShap: 0.088,
    dominantDirection: 'bidirectional',
    clinicalDomain: 'Lipid Panel',
  },
  {
    featureKey: 'bmi',
    featureLabel: 'Body Mass Index (BMI)',
    meanAbsShap: 0.064,
    dominantDirection: 'bidirectional',
    clinicalDomain: 'Anthropometrics',
  },
  {
    featureKey: 'diastolicBp',
    featureLabel: 'Diastolic Blood Pressure',
    meanAbsShap: 0.052,
    dominantDirection: 'risk_increasing',
    clinicalDomain: 'Hemodynamics',
  },
  {
    featureKey: 'sex',
    featureLabel: 'Biological Sex',
    meanAbsShap: 0.041,
    dominantDirection: 'bidirectional',
    clinicalDomain: 'Demographics',
  },
];

export function buildMockExplainabilitySnapshot(
  record: AssessmentRecord
): ExplainabilitySnapshot {
  const sbp = Number(record.input.systolicBp) || 120;
  const glucose = Number(record.input.fastingGlucose) || 95;
  const chol = Number(record.input.totalCholesterol) || 190;
  const smoking = record.input.smokingStatus || 'never';

  const limeRules = [
    {
      condition:
        sbp >= 140
          ? `Systolic BP (${sbp} mmHg) >= 140 mmHg`
          : `Systolic BP (${sbp} mmHg) < 130 mmHg`,
      weight: sbp >= 140 ? 0.16 : -0.09,
      direction: (sbp >= 140 ? 'risk_increasing' : 'risk_reducing') as
        | 'risk_increasing'
        | 'risk_reducing',
    },
    {
      condition:
        smoking === 'current'
          ? 'Smoking Status == Current Smoker'
          : 'Smoking Status != Current Smoker',
      weight: smoking === 'current' ? 0.14 : -0.06,
      direction: (smoking === 'current' ? 'risk_increasing' : 'risk_reducing') as
        | 'risk_increasing'
        | 'risk_reducing',
    },
    {
      condition:
        glucose >= 110
          ? `Fasting Glucose (${glucose} mg/dL) >= 110 mg/dL`
          : `Fasting Glucose (${glucose} mg/dL) < 100 mg/dL`,
      weight: glucose >= 110 ? 0.11 : -0.05,
      direction: (glucose >= 110 ? 'risk_increasing' : 'risk_reducing') as
        | 'risk_increasing'
        | 'risk_reducing',
    },
    {
      condition:
        chol >= 220
          ? `Total Cholesterol (${chol} mg/dL) >= 220 mg/dL`
          : `Total Cholesterol (${chol} mg/dL) < 200 mg/dL`,
      weight: chol >= 220 ? 0.09 : -0.04,
      direction: (chol >= 220 ? 'risk_increasing' : 'risk_reducing') as
        | 'risk_increasing'
        | 'risk_reducing',
    },
  ];

  const qualityGateImpact =
    record.qualityCheck.status === 'optimal'
      ? `All core features passed completeness and range checks (${record.qualityCheck.overallScore}%). No imputation penalty applied in this demo explanation.`
      : `Quality gate detected ${record.qualityCheck.flags.length} advisory check(s) (${record.qualityCheck.overallScore}%). HybridTabNet-QC design attenuates prediction certainty when outliers or missing fields are present.`;

  return {
    assessmentId: record.id,
    patientRef: record.patientRef,
    baseValue: 0.24,
    predictedProbability: record.riskProbability,
    qualityGateScore: record.qualityCheck.overallScore,
    qualityGateImpact,
    features: record.contributions,
    limeRules,
    narrative: record.summaryNarrative,
    isMockData: true,
  };
}
