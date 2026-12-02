import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import {
  DATASET_SCHEMA_PROFILES,
  SAMPLE_PATIENT_PROFILES,
  SECTION_METADATA,
} from '@/data/assessmentSchema';
import { evaluateMockQualityCheck } from '@/data/mockAssessments';
import { assessmentService } from '@/services/assessmentService';
import type {
  AssessmentInputValues,
  DatasetSchemaField,
  FieldSectionId,
} from '@/types/assessment';
import { useToast } from '@/hooks/useToast';
import { validateAssessmentForm } from '@/utils/validators';
import { PageHeader } from '@/components/ui/PageHeader';
import { FormField } from '@/components/ui/FormField';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';
import { QualityStatusBadge } from '@/components/assessment/RiskBadges';

const SECTION_ORDER: FieldSectionId[] = [
  'demographics',
  'vitals',
  'metabolic',
  'lifestyle',
];

export function NewAssessmentPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [schemaId, setSchemaId] = useState(DATASET_SCHEMA_PROFILES[0].id);
  const [patientRef, setPatientRef] = useState('DEMO-PT-601');
  const [values, setValues] = useState<AssessmentInputValues>({});
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Optional BMI helper
  const [showBmiCalc, setShowBmiCalc] = useState(false);
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');

  const activeSchema = useMemo(
    () =>
      DATASET_SCHEMA_PROFILES.find((s) => s.id === schemaId) ??
      DATASET_SCHEMA_PROFILES[0],
    [schemaId]
  );

  useEffect(() => {
    setErrors({});
  }, [schemaId]);

  const qualityPreview = useMemo(
    () => evaluateMockQualityCheck(activeSchema.fields, values),
    [activeSchema.fields, values]
  );

  const groupedFields = useMemo(() => {
    const map: Record<FieldSectionId, DatasetSchemaField[]> = {
      demographics: [],
      vitals: [],
      metabolic: [],
      lifestyle: [],
    };
    for (const field of activeSchema.fields) {
      map[field.section].push(field);
    }
    return map;
  }, [activeSchema]);

  const handleFieldChange = (key: string, nextValue: string) => {
    setValues((prev) => ({ ...prev, [key]: nextValue }));
    if (errors[key]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
    }
  };

  const handleCalculateBmi = () => {
    const h = Number(heightCm);
    const w = Number(weightKg);
    if (!h || !w || h < 80 || h > 250 || w < 20 || w > 350) {
      addToast({
        title: 'Invalid height or weight',
        description: 'Enter height (80–250 cm) and weight (20–350 kg).',
        variant: 'warning',
      });
      return;
    }
    const bmi = (w / Math.pow(h / 100, 2)).toFixed(1);
    handleFieldChange('bmi', bmi);
    addToast({
      title: 'BMI calculated',
      description: `Populated BMI field with ${bmi} kg/m².`,
      variant: 'info',
    });
  };

  const handleLoadSample = (profileIndex: number) => {
    const sample = SAMPLE_PATIENT_PROFILES[profileIndex];
    if (!sample) return;
    setPatientRef(sample.patientRef);
    setValues({ ...sample.values });
    setErrors({});
    addToast({
      title: `Loaded ${sample.label}`,
      description: 'Sample clinical values populated for prototype testing.',
      variant: 'info',
    });
  };

  const handleReset = () => {
    setValues({});
    setNotes('');
    setErrors({});
    setHeightCm('');
    setWeightKg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateAssessmentForm(
      activeSchema.fields,
      values,
      patientRef
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      addToast({
        title: 'Please check highlighted fields',
        description: 'Some required inputs or physiological ranges need attention.',
        variant: 'warning',
      });
      return;
    }

    setSubmitting(true);
    try {
      const resp = await assessmentService.runAssessment({
        patientRef,
        schemaId: activeSchema.id,
        input: values,
        notes,
      });
      addToast({
        title: 'Demo assessment generated',
        description: `Case ${resp.data.id} scored with simulated Phase 1 logic.`,
        variant: 'success',
      });
      navigate(`/app/results/${resp.data.id}`);
    } catch {
      addToast({
        title: 'Assessment failed',
        description: 'Unable to run mock prediction service.',
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Adaptable Clinical Intake"
        title="New Cardiovascular Risk Assessment"
        description="Enter structured patient biomarkers and clinical covariates. The schema remains adaptable until the final research dataset features are confirmed."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            Clear Form
          </Button>
        }
      />

      <DisclaimerBanner
        title="Provisional Dataset Schema & Simulated Scoring"
        message="Core cardiovascular features are included below alongside adaptable optional slots. Submitting runs a deterministic demo calculation only — no real PyTorch model or database is connected in Phase 1."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Main Intake Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 lg:col-span-8"
        >
          {/* Schema & Sample Case Bar */}
          <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-navy-950">
                  Dataset Schema Profile & Case Reference
                </h2>
                <p className="text-xs text-slate-500">
                  Switch schemas to preview adaptable dataset feature sets.
                </p>
              </div>
              <Badge variant="navy">{activeSchema.version}</Badge>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                id="schema-profile"
                label="Research Dataset Schema"
                tooltip="Schema definitions live in a central config so Phase 2 dataset alignment requires no UI rewrite."
              >
                <select
                  id="schema-profile"
                  value={schemaId}
                  onChange={(e) => setSchemaId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                >
                  {DATASET_SCHEMA_PROFILES.map((schema) => (
                    <option key={schema.id} value={schema.id}>
                      {schema.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField
                id="patient-ref"
                label="Case / Patient Reference ID"
                required
                error={errors.patientRef}
                tooltip="Use an anonymized or synthetic case identifier."
              >
                <input
                  id="patient-ref"
                  type="text"
                  value={patientRef}
                  onChange={(e) => {
                    setPatientRef(e.target.value);
                    if (errors.patientRef) {
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.patientRef;
                        return next;
                      });
                    }
                  }}
                  placeholder="e.g., DEMO-PT-601"
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                />
              </FormField>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                Load sample profile:
              </span>
              {SAMPLE_PATIENT_PROFILES.map((sample, idx) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => handleLoadSample(idx)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-900 transition-colors"
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </section>

          {/* Grouped Clinical Feature Sections */}
          {SECTION_ORDER.map((sectionId) => {
            const fields = groupedFields[sectionId];
            if (fields.length === 0) return null;
            const meta = SECTION_METADATA[sectionId];

            return (
              <section
                key={sectionId}
                className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-base font-semibold text-navy-950">
                      {meta.title}
                    </h2>
                    <p className="text-xs text-slate-500">{meta.subtitle}</p>
                  </div>
                  {sectionId === 'vitals' && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowBmiCalc((prev) => !prev)}
                      leftIcon={<Calculator className="h-3.5 w-3.5" />}
                    >
                      {showBmiCalc ? 'Hide BMI Helper' : 'BMI Calculator'}
                    </Button>
                  )}
                </div>

                {sectionId === 'vitals' && showBmiCalc && (
                  <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/50 p-4">
                    <p className="text-xs font-semibold text-navy-950">
                      Quick BMI Helper
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
                      <div>
                        <label
                          htmlFor="calc-height"
                          className="text-xs font-medium text-slate-700"
                        >
                          Height (cm)
                        </label>
                        <input
                          id="calc-height"
                          type="number"
                          value={heightCm}
                          onChange={(e) => setHeightCm(e.target.value)}
                          placeholder="172"
                          className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="calc-weight"
                          className="text-xs font-medium text-slate-700"
                        >
                          Weight (kg)
                        </label>
                        <input
                          id="calc-weight"
                          type="number"
                          value={weightKg}
                          onChange={(e) => setWeightKg(e.target.value)}
                          placeholder="74"
                          className="mt-1 h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
                        />
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        onClick={handleCalculateBmi}
                      >
                        Compute & Fill BMI
                      </Button>
                    </div>
                  </div>
                )}

                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {fields.map((field) => (
                    <FormField
                      key={field.key}
                      id={`field-${field.key}`}
                      label={field.label}
                      required={field.required}
                      error={errors[field.key]}
                      description={field.description}
                      tooltip={field.tooltip}
                      unit={field.unit}
                      clinicalReference={field.clinicalReference}
                      isProvisional={field.isProvisional}
                    >
                      {field.type === 'select' ? (
                        <select
                          id={`field-${field.key}`}
                          value={values[field.key] ?? ''}
                          onChange={(e) =>
                            handleFieldChange(field.key, e.target.value)
                          }
                          className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                        >
                          <option value="">Select option...</option>
                          {field.options?.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={`field-${field.key}`}
                          type="number"
                          min={field.min}
                          max={field.max}
                          step={field.step ?? 'any'}
                          value={values[field.key] ?? ''}
                          onChange={(e) =>
                            handleFieldChange(field.key, e.target.value)
                          }
                          placeholder={field.placeholder}
                          className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                        />
                      )}
                    </FormField>
                  ))}
                </div>
              </section>
            );
          })}

          {/* Clinical Notes & Submit */}
          <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card space-y-4">
            <FormField
              id="assessment-notes"
              label="Research / Cohort Notes (Optional)"
              description="Optional context stored locally in the demo session."
            >
              <textarea
                id="assessment-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Synthetic evaluation case for fasting lipid cohort..."
                className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </FormField>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-500">
                Submits to the mock service layer (`POST /api/v1/assessments/predict` contract).
              </p>
              <Button
                type="submit"
                size="lg"
                isLoading={submitting}
                leftIcon={<ClipboardCheck className="h-4 w-4" />}
              >
                Run Demo Risk Assessment
              </Button>
            </div>
          </section>
        </form>

        {/* Right Sticky Quality-Aware Gate Monitor */}
        <aside className="lg:col-span-4">
          <div className="sticky top-22 space-y-4">
            <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4.5 w-4.5 text-teal-600" />
                  <h2 className="text-sm font-semibold text-navy-950">
                    Quality-Aware Pre-Check
                  </h2>
                </div>
                <QualityStatusBadge
                  status={qualityPreview.status}
                  score={qualityPreview.overallScore}
                />
              </div>

              <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                Live preview of HybridTabNet-QC inspired input quality gating
                before inference.
              </p>

              <div className="mt-4 space-y-3">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      Schema Completeness
                    </span>
                    <span className="font-mono font-semibold text-navy-950">
                      {qualityPreview.completenessPct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-teal-600 transition-all duration-300"
                      style={{ width: `${qualityPreview.completenessPct}%` }}
                    />
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-3">
                  <p className="text-xs font-semibold text-slate-700">
                    Advisory Quality Flags ({qualityPreview.flags.length})
                  </p>
                  {qualityPreview.flags.length === 0 ? (
                    <div className="mt-2 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>All populated values fall within expected reference checks.</span>
                    </div>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {qualityPreview.flags.map((flag, index) => (
                        <li
                          key={`${flag.fieldKey}-${index}`}
                          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
                            flag.severity === 'warning'
                              ? 'border-amber-200 bg-amber-50/70 text-amber-950'
                              : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          <AlertTriangle
                            className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                              flag.severity === 'warning'
                                ? 'text-amber-600'
                                : 'text-slate-500'
                            }`}
                          />
                          <div>
                            <span className="font-semibold">
                              {flag.fieldLabel}:{' '}
                            </span>
                            <span>{flag.message}</span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200/80 bg-navy-950 p-5 text-white shadow-card">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
                Schema Adaptability
              </p>
              <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                {activeSchema.description}
              </p>
            </section>
          </div>
        </aside>
      </div>
    </div>
  );
}
