import type {
  AssessmentInputValues,
  AssessmentRecord,
  DatasetSchemaField,
  FeatureContribution,
  QualityCheckResult,
  QualityFlag,
  QualityStatus,
  RiskCategory,
} from '@/types/assessment';

export function evaluateMockQualityCheck(
  fields: DatasetSchemaField[],
  input: AssessmentInputValues
): QualityCheckResult {
  const flags: QualityFlag[] = [];
  let filledCount = 0;

  for (const field of fields) {
    const val = (input[field.key] ?? '').trim();
    if (val) {
      filledCount += 1;
    } else if (!field.required) {
      flags.push({
        fieldKey: field.key,
        fieldLabel: field.label,
        message: 'Optional provisional field omitted; HybridTabNet-QC quality gate adjusts confidence.',
        severity: 'info',
      });
    }
  }

  const sbp = Number(input.systolicBp);
  const dbp = Number(input.diastolicBp);
  const glucose = Number(input.fastingGlucose);
  const chol = Number(input.totalCholesterol);
  const bmi = Number(input.bmi);

  if (!Number.isNaN(sbp) && sbp >= 180) {
    flags.push({
      fieldKey: 'systolicBp',
      fieldLabel: 'Systolic BP',
      message: 'Extreme hypertensive range (>= 180 mmHg) flagged for measurement verification.',
      severity: 'warning',
    });
  }
  if (!Number.isNaN(dbp) && dbp >= 115) {
    flags.push({
      fieldKey: 'diastolicBp',
      fieldLabel: 'Diastolic BP',
      message: 'Markedly elevated diastolic value flagged for re-check.',
      severity: 'warning',
    });
  }
  if (!Number.isNaN(glucose) && glucose >= 240) {
    flags.push({
      fieldKey: 'fastingGlucose',
      fieldLabel: 'Fasting Glucose',
      message: 'Verify fasting status; glucose exceeds typical fasting bounds.',
      severity: 'warning',
    });
  }
  if (!Number.isNaN(chol) && chol >= 320) {
    flags.push({
      fieldKey: 'totalCholesterol',
      fieldLabel: 'Total Cholesterol',
      message: 'High lipid outlier detected; confirm lab units (mg/dL).',
      severity: 'warning',
    });
  }
  if (!Number.isNaN(bmi) && (bmi < 16 || bmi > 48)) {
    flags.push({
      fieldKey: 'bmi',
      fieldLabel: 'BMI',
      message: 'Anthropometric outlier detected; verify height/weight units.',
      severity: 'warning',
    });
  }

  const completenessPct = Math.round((filledCount / Math.max(fields.length, 1)) * 100);
  const warningPenalty = flags.filter((f) => f.severity === 'warning').length * 9;
  const infoPenalty = flags.filter((f) => f.severity === 'info').length * 3;
  const overallScore = Math.max(58, Math.min(99, Math.round(completenessPct - warningPenalty - infoPenalty)));

  let status: QualityStatus = 'optimal';
  if (overallScore < 75) {
    status = 'review_needed';
  } else if (overallScore < 88 || flags.some((f) => f.severity === 'warning')) {
    status = 'acceptable';
  }

  return {
    overallScore,
    status,
    completenessPct,
    flags,
  };
}

export function generateMockPrediction(
  input: AssessmentInputValues,
  fields: DatasetSchemaField[]
): {
  riskProbability: number;
  riskCategory: RiskCategory;
  confidenceScore: number;
  qualityCheck: QualityCheckResult;
  contributions: FeatureContribution[];
  summaryNarrative: string;
} {
  const age = Number(input.age) || 45;
  const sbp = Number(input.systolicBp) || 120;
  const chol = Number(input.totalCholesterol) || 190;
  const glucose = Number(input.fastingGlucose) || 95;
  const bmi = Number(input.bmi) || 24;
  const smoking = input.smokingStatus || 'never';
  const sex = input.sex || 'female';

  // Deterministic demo heuristic strictly for frontend prototype visualization
  const ageShap = Number((((age - 48) / 35) * 0.14).toFixed(3));
  const sbpShap = Number((((sbp - 122) / 50) * 0.16).toFixed(3));
  const cholShap = Number((((chol - 195) / 90) * 0.11).toFixed(3));
  const glucShap = Number((((glucose - 98) / 65) * 0.12).toFixed(3));
  const bmiShap = Number((((bmi - 24.5) / 14) * 0.08).toFixed(3));
  const smokeShap = smoking === 'current' ? 0.145 : smoking === 'former' ? 0.032 : -0.048;
  const sexShap = sex === 'male' ? 0.035 : -0.025;

  const baseProb = 0.24;
  const rawProb =
    baseProb + ageShap + sbpShap + cholShap + glucShap + bmiShap + smokeShap + sexShap;
  const riskProbability = Number(Math.max(0.05, Math.min(0.93, rawProb)).toFixed(3));

  let riskCategory: RiskCategory = 'low';
  if (riskProbability >= 0.55) riskCategory = 'high';
  else if (riskProbability >= 0.28) riskCategory = 'moderate';

  const qualityCheck = evaluateMockQualityCheck(fields, input);
  const confidenceScore = Number(
    Math.max(0.68, Math.min(0.96, 0.55 + qualityCheck.overallScore / 240)).toFixed(2)
  );

  const makeContribution = (
    featureKey: string,
    featureLabel: string,
    valueDisplay: string,
    shapValue: number,
    clinicalNote: string
  ): FeatureContribution => ({
    featureKey,
    featureLabel,
    valueDisplay,
    shapValue,
    direction: shapValue >= 0 ? 'risk_increasing' : 'risk_reducing',
    clinicalNote,
  });

  const contributions: FeatureContribution[] = [
    makeContribution(
      'systolicBp',
      'Systolic Blood Pressure',
      `${sbp} mmHg`,
      sbpShap,
      sbp >= 130
        ? 'Elevated arterial pressure contributes upward to demo risk score.'
        : 'Normotensive systolic reading offsets baseline cardiovascular risk.'
    ),
    makeContribution(
      'smokingStatus',
      'Smoking Status',
      smoking === 'current'
        ? 'Current Smoker'
        : smoking === 'former'
          ? 'Former Smoker'
          : 'Never Smoked',
      smokeShap,
      smoking === 'current'
        ? 'Active tobacco exposure acts as a strong positive risk driver.'
        : 'Absence of active smoking reduces predicted risk contribution.'
    ),
    makeContribution(
      'age',
      'Age',
      `${age} yrs`,
      ageShap,
      age >= 50
        ? 'Advancing age shifts baseline vascular risk upward.'
        : 'Younger age cohort lowers baseline risk trajectory.'
    ),
    makeContribution(
      'fastingGlucose',
      'Fasting Glucose',
      `${glucose} mg/dL`,
      glucShap,
      glucose >= 100
        ? 'Impaired fasting glycemic range adds metabolic risk contribution.'
        : 'Normal fasting glucose supports lower predicted risk.'
    ),
    makeContribution(
      'totalCholesterol',
      'Total Cholesterol',
      `${chol} mg/dL`,
      cholShap,
      chol >= 200
        ? 'Above-desirable cholesterol elevates atherosclerotic risk weight.'
        : 'Desirable serum cholesterol acts as a protective factor.'
    ),
    makeContribution(
      'bmi',
      'Body Mass Index',
      `${bmi} kg/m²`,
      bmiShap,
      bmi >= 25
        ? 'Elevated BMI adds moderate metabolic strain in demo attribution.'
        : 'Healthy BMI range contributes negatively to risk probability.'
    ),
    makeContribution(
      'sex',
      'Biological Sex',
      sex === 'male' ? 'Male' : 'Female',
      sexShap,
      'Baseline demographic covariate adjustment.'
    ),
  ].sort((a, b) => Math.abs(b.shapValue) - Math.abs(a.shapValue));

  const topDriver = contributions[0];
  const summaryNarrative = `Demo assessment classifies case in the ${riskCategory.toUpperCase()} tier (${(
    riskProbability * 100
  ).toFixed(1)}% demo probability) with a Quality-Aware Gate score of ${
    qualityCheck.overallScore
  }%. Primary attribution driver in this prototype view is ${topDriver.featureLabel} (${
    topDriver.valueDisplay
  }). Outputs are simulated placeholders pending PyTorch HybridTabNet-QC backend integration.`;

  return {
    riskProbability,
    riskCategory,
    confidenceScore,
    qualityCheck,
    contributions,
    summaryNarrative,
  };
}

export const INITIAL_MOCK_ASSESSMENTS: AssessmentRecord[] = [
  {
    id: 'CT-2026-0148',
    patientRef: 'DEMO-PT-308',
    createdAt: '2026-12-01T14:22:00Z',
    schemaId: 'provisional-core-v1',
    schemaName: 'Provisional Core Cardiovascular Schema',
    input: {
      age: '64',
      sex: 'male',
      systolicBp: '156',
      diastolicBp: '94',
      bmi: '31.4',
      totalCholesterol: '264',
      fastingGlucose: '148',
      smokingStatus: 'current',
    },
    riskProbability: 0.784,
    riskCategory: 'high',
    confidenceScore: 0.92,
    qualityCheck: {
      overallScore: 95,
      status: 'optimal',
      completenessPct: 100,
      flags: [],
    },
    contributions: generateMockPrediction(
      {
        age: '64',
        sex: 'male',
        systolicBp: '156',
        diastolicBp: '94',
        bmi: '31.4',
        totalCholesterol: '264',
        fastingGlucose: '148',
        smokingStatus: 'current',
      },
      []
    ).contributions,
    summaryNarrative:
      'Demo assessment places this profile in the HIGH tier (78.4% demo probability), driven primarily by active smoking, systolic hypertension (156 mmHg), and elevated fasting glucose (148 mg/dL). Input quality gate passed at 95%.',
    notes: 'Follow-up metabolic panel simulation case.',
    isDemoData: true,
  },
  {
    id: 'CT-2026-0147',
    patientRef: 'DEMO-PT-214',
    createdAt: '2026-12-01T11:05:00Z',
    schemaId: 'provisional-core-v1',
    schemaName: 'Provisional Core Cardiovascular Schema',
    input: {
      age: '55',
      sex: 'male',
      systolicBp: '134',
      diastolicBp: '84',
      bmi: '27.8',
      totalCholesterol: '222',
      fastingGlucose: '112',
      smokingStatus: 'former',
    },
    riskProbability: 0.412,
    riskCategory: 'moderate',
    confidenceScore: 0.9,
    qualityCheck: {
      overallScore: 93,
      status: 'optimal',
      completenessPct: 100,
      flags: [],
    },
    contributions: generateMockPrediction(
      {
        age: '55',
        sex: 'male',
        systolicBp: '134',
        diastolicBp: '84',
        bmi: '27.8',
        totalCholesterol: '222',
        fastingGlucose: '112',
        smokingStatus: 'former',
      },
      []
    ).contributions,
    summaryNarrative:
      'Demo assessment indicates MODERATE risk (41.2% demo probability) with borderline systolic blood pressure and impaired fasting glucose. Quality gate verified complete clinical fields.',
    notes: 'Borderline glycemic cohort prototype.',
    isDemoData: true,
  },
  {
    id: 'CT-2026-0146',
    patientRef: 'DEMO-PT-109',
    createdAt: '2026-11-30T16:40:00Z',
    schemaId: 'provisional-core-v1',
    schemaName: 'Provisional Core Cardiovascular Schema',
    input: {
      age: '41',
      sex: 'female',
      systolicBp: '114',
      diastolicBp: '74',
      bmi: '22.6',
      totalCholesterol: '178',
      fastingGlucose: '86',
      smokingStatus: 'never',
    },
    riskProbability: 0.118,
    riskCategory: 'low',
    confidenceScore: 0.94,
    qualityCheck: {
      overallScore: 98,
      status: 'optimal',
      completenessPct: 100,
      flags: [],
    },
    contributions: generateMockPrediction(
      {
        age: '41',
        sex: 'female',
        systolicBp: '114',
        diastolicBp: '74',
        bmi: '22.6',
        totalCholesterol: '178',
        fastingGlucose: '86',
        smokingStatus: 'never',
      },
      []
    ).contributions,
    summaryNarrative:
      'Demo assessment classifies case as LOW risk (11.8% demo probability) across normotensive vitals, normal fasting glucose, and non-smoking status.',
    isDemoData: true,
  },
  {
    id: 'CT-2026-0145',
    patientRef: 'DEMO-PT-412',
    createdAt: '2026-11-29T09:15:00Z',
    schemaId: 'provisional-extended-v1',
    schemaName: 'Provisional Extended Metabolic Schema',
    input: {
      age: '61',
      sex: 'female',
      systolicBp: '184',
      diastolicBp: '102',
      bmi: '29.5',
      totalCholesterol: '248',
      hdlCholesterol: '',
      fastingGlucose: '132',
      hba1c: '',
      smokingStatus: 'never',
      hypertensionTreatment: 'yes',
    },
    riskProbability: 0.625,
    riskCategory: 'high',
    confidenceScore: 0.79,
    qualityCheck: {
      overallScore: 76,
      status: 'acceptable',
      completenessPct: 82,
      flags: [
        {
          fieldKey: 'systolicBp',
          fieldLabel: 'Systolic BP',
          message: 'Extreme hypertensive range (>= 180 mmHg) flagged for verification.',
          severity: 'warning',
        },
        {
          fieldKey: 'hdlCholesterol',
          fieldLabel: 'HDL Cholesterol (Optional)',
          message: 'Optional provisional field omitted; confidence tempered by quality gate.',
          severity: 'info',
        },
      ],
    },
    contributions: generateMockPrediction(
      {
        age: '61',
        sex: 'female',
        systolicBp: '184',
        diastolicBp: '102',
        bmi: '29.5',
        totalCholesterol: '248',
        fastingGlucose: '132',
        smokingStatus: 'never',
      },
      []
    ).contributions,
    summaryNarrative:
      'Demo assessment places case in HIGH tier (62.5%) due to markedly elevated systolic pressure (184 mmHg). Quality-Aware Gate flagged extreme BP for verification and noted omitted optional extended fields.',
    isDemoData: true,
  },
  {
    id: 'CT-2026-0144',
    patientRef: 'DEMO-PT-195',
    createdAt: '2026-11-28T15:50:00Z',
    schemaId: 'provisional-core-v1',
    schemaName: 'Provisional Core Cardiovascular Schema',
    input: {
      age: '48',
      sex: 'female',
      systolicBp: '126',
      diastolicBp: '80',
      bmi: '25.9',
      totalCholesterol: '208',
      fastingGlucose: '98',
      smokingStatus: 'former',
    },
    riskProbability: 0.295,
    riskCategory: 'moderate',
    confidenceScore: 0.91,
    qualityCheck: {
      overallScore: 94,
      status: 'optimal',
      completenessPct: 100,
      flags: [],
    },
    contributions: generateMockPrediction(
      {
        age: '48',
        sex: 'female',
        systolicBp: '126',
        diastolicBp: '80',
        bmi: '25.9',
        totalCholesterol: '208',
        fastingGlucose: '98',
        smokingStatus: 'former',
      },
      []
    ).contributions,
    summaryNarrative:
      'Demo assessment outputs MODERATE boundary score (29.5%) driven by slightly elevated cholesterol and former smoking history.',
    isDemoData: true,
  },
  {
    id: 'CT-2026-0143',
    patientRef: 'DEMO-PT-087',
    createdAt: '2026-11-27T10:12:00Z',
    schemaId: 'provisional-core-v1',
    schemaName: 'Provisional Core Cardiovascular Schema',
    input: {
      age: '37',
      sex: 'male',
      systolicBp: '118',
      diastolicBp: '76',
      bmi: '23.4',
      totalCholesterol: '184',
      fastingGlucose: '89',
      smokingStatus: 'never',
    },
    riskProbability: 0.152,
    riskCategory: 'low',
    confidenceScore: 0.95,
    qualityCheck: {
      overallScore: 97,
      status: 'optimal',
      completenessPct: 100,
      flags: [],
    },
    contributions: generateMockPrediction(
      {
        age: '37',
        sex: 'male',
        systolicBp: '118',
        diastolicBp: '76',
        bmi: '23.4',
        totalCholesterol: '184',
        fastingGlucose: '89',
        smokingStatus: 'never',
      },
      []
    ).contributions,
    summaryNarrative:
      'Demo assessment places case in LOW tier (15.2% demo probability) with optimal blood pressure, lipids, and glycemic values.',
    isDemoData: true,
  },
  {
    id: 'CT-2026-0142',
    patientRef: 'DEMO-PT-503',
    createdAt: '2026-11-26T13:30:00Z',
    schemaId: 'provisional-core-v1',
    schemaName: 'Provisional Core Cardiovascular Schema',
    input: {
      age: '68',
      sex: 'male',
      systolicBp: '146',
      diastolicBp: '88',
      bmi: '29.2',
      totalCholesterol: '334',
      fastingGlucose: '252',
      smokingStatus: 'former',
    },
    riskProbability: 0.742,
    riskCategory: 'high',
    confidenceScore: 0.74,
    qualityCheck: {
      overallScore: 71,
      status: 'review_needed',
      completenessPct: 100,
      flags: [
        {
          fieldKey: 'totalCholesterol',
          fieldLabel: 'Total Cholesterol',
          message: 'High lipid outlier (> 320 mg/dL) flagged for lab verification.',
          severity: 'warning',
        },
        {
          fieldKey: 'fastingGlucose',
          fieldLabel: 'Fasting Glucose',
          message: 'Verify fasting status; glucose exceeds typical fasting bounds.',
          severity: 'warning',
        },
      ],
    },
    contributions: generateMockPrediction(
      {
        age: '68',
        sex: 'male',
        systolicBp: '146',
        diastolicBp: '88',
        bmi: '29.2',
        totalCholesterol: '334',
        fastingGlucose: '252',
        smokingStatus: 'former',
      },
      []
    ).contributions,
    summaryNarrative:
      'Demo assessment yields HIGH risk (74.2%) with a Quality Gate Review Needed notice (71%) due to outlier glucose and cholesterol values requiring clinical verification.',
    isDemoData: true,
  },
];

export const MOCK_WEEKLY_TREND = [
  { label: 'Nov 26', assessments: 4, avgQuality: 84 },
  { label: 'Nov 27', assessments: 6, avgQuality: 91 },
  { label: 'Nov 28', assessments: 5, avgQuality: 89 },
  { label: 'Nov 29', assessments: 7, avgQuality: 86 },
  { label: 'Nov 30', assessments: 6, avgQuality: 94 },
  { label: 'Dec 01', assessments: 9, avgQuality: 93 },
];
