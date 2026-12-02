import { useCallback, useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowUpRight,
  BrainCircuit,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { assessmentService } from '@/services/assessmentService';
import { explainabilityService } from '@/services/explainabilityService';
import type { AssessmentRecord } from '@/types/assessment';
import type {
  ExplainabilitySnapshot,
  GlobalShapFeature,
} from '@/types/explainability';
import { formatPercent } from '@/utils/formatters';
import { PageHeader } from '@/components/ui/PageHeader';
import { ChartCard } from '@/components/ui/ChartCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';
import { GlobalShapChart } from '@/components/charts/GlobalShapChart';
import { ShapContributionChart } from '@/components/charts/ShapContributionChart';

export function ExplainableAIPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCaseId = searchParams.get('case') ?? '';

  const [globalFeatures, setGlobalFeatures] = useState<GlobalShapFeature[]>([]);
  const [cases, setCases] = useState<AssessmentRecord[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>(initialCaseId);
  const [snapshot, setSnapshot] = useState<ExplainabilitySnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingCase, setLoadingCase] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [globalResp, listResp] = await Promise.all([
        explainabilityService.getGlobalShapImportance(),
        assessmentService.listAssessments({ page: 1, pageSize: 25 }),
      ]);
      setGlobalFeatures(globalResp.data);
      setCases(listResp.data.items);

      const fallbackId = listResp.data.items[0]?.id ?? '';
      const targetId = initialCaseId || fallbackId;
      setSelectedCaseId(targetId);

      if (targetId) {
        const snapResp =
          await explainabilityService.getAssessmentExplanation(targetId);
        setSnapshot(snapResp.data);
      }
    } catch {
      setError('Unable to load mock explainability visualizations.');
    } finally {
      setLoading(false);
    }
  }, [initialCaseId]);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  const handleSelectCase = async (nextId: string) => {
    setSelectedCaseId(nextId);
    setSearchParams(nextId ? { case: nextId } : {});
    setLoadingCase(true);
    try {
      const resp = await explainabilityService.getAssessmentExplanation(nextId);
      setSnapshot(resp.data);
    } finally {
      setLoadingCase(false);
    }
  };

  if (loading) return <LoadingState variant="skeleton" />;
  if (error) return <ErrorState message={error} onRetry={loadInitial} />;

  const positiveDrivers =
    snapshot?.features.filter((f) => f.shapValue >= 0) ?? [];
  const negativeDrivers =
    snapshot?.features.filter((f) => f.shapValue < 0) ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Transparent Model Attribution"
        title="Explainable AI (SHAP & LIME)"
        description="Inspect global feature importance alongside individual case-level directional risk contributions."
        actions={
          selectedCaseId ? (
            <Link to={`/app/results/${selectedCaseId}`}>
              <Button
                variant="outline"
                size="sm"
                rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
              >
                View Full Case Results
              </Button>
            </Link>
          ) : null
        }
      />

      <DisclaimerBanner
        title="Mock Visualization Data Only"
        message="SHAP values, mean |SHAP| rankings, and LIME surrogate rules displayed here are synthetic mock data illustrating the Phase 2 FastAPI + PyTorch + SHAP/LIME integration interface."
      />

      {/* Global SHAP Importance & Case Selector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ChartCard
          title="Global SHAP Feature Importance (Mock)"
          subtitle="Mean absolute attribution magnitude across provisional cohort features"
          badgeText="Global View"
          className="lg:col-span-7"
          footer="Represents illustrative global sensitivity; actual feature rankings will derive from trained HybridTabNet-QC weights."
        >
          <GlobalShapChart features={globalFeatures} />
        </ChartCard>

        <section className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-card lg:col-span-5">
          <div>
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-4.5 w-4.5 text-teal-600" />
              <h2 className="text-base font-semibold text-navy-950">
                Individual Case Inspector
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Select a demo assessment to inspect local SHAP & LIME explanations.
            </p>

            <div className="mt-4">
              <label
                htmlFor="xai-case-select"
                className="block text-xs font-semibold text-slate-700"
              >
                Active Assessment Case
              </label>
              <select
                id="xai-case-select"
                value={selectedCaseId}
                onChange={(e) => void handleSelectCase(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                {cases.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.id} · {item.patientRef} ({formatPercent(item.riskProbability)})
                  </option>
                ))}
              </select>
            </div>

            {snapshot && (
              <div className="mt-5 space-y-3">
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[11px] text-slate-500">Base Value</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-navy-950">
                      {formatPercent(snapshot.baseValue)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[11px] text-slate-500">Demo Output</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-navy-950">
                      {formatPercent(snapshot.predictedProbability)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <p className="text-[11px] text-slate-500">Quality Gate</p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-teal-700">
                      {snapshot.qualityGateScore}%
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-3.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-navy-950">
                    <ShieldCheck className="h-4 w-4 text-teal-600" />
                    Quality-Aware Gate Context
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {snapshot.qualityGateImpact}
                  </p>
                </div>
              </div>
            )}
          </div>

          <p className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
            Endpoint contract: <span className="font-mono">GET /api/v1/explain/{'{id}'}</span>
          </p>
        </section>
      </div>

      {/* Local Explanation Section */}
      {loadingCase ? (
        <LoadingState title="Refreshing local explanation..." />
      ) : (
        snapshot && (
          <>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <ChartCard
                title={`Individual SHAP Force Breakdown — ${snapshot.patientRef}`}
                subtitle="Per-feature shift from baseline demo expectation (24.0%)"
                badgeText="Mock Local SHAP"
                className="lg:col-span-7"
              >
                <ShapContributionChart contributions={snapshot.features} />
              </ChartCard>

              <section className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-card lg:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-navy-950">
                    LIME Local Surrogate Rules (Mock)
                  </h2>
                  <Badge variant="neutral">Tabular LIME</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Threshold conditions approximating local model decision boundaries.
                </p>

                <div className="mt-4 space-y-2.5">
                  {snapshot.limeRules.map((rule) => (
                    <div
                      key={rule.condition}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-slate-50/70 px-3.5 py-2.5"
                    >
                      <span className="font-mono text-xs text-slate-800">
                        {rule.condition}
                      </span>
                      <Badge
                        variant={
                          rule.direction === 'risk_increasing' ? 'danger' : 'teal'
                        }
                      >
                        {rule.weight >= 0 ? '+' : ''}
                        {rule.weight.toFixed(2)}
                      </Badge>
                    </div>
                  ))}
                </div>

                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold text-navy-950">
                    Explanation Summary
                  </p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {snapshot.narrative}
                  </p>
                </div>
              </section>
            </div>

            {/* Positive vs Negative Contributions */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <section className="rounded-xl border border-rose-200/80 bg-white p-5 shadow-card">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <ArrowUpRight className="h-4.5 w-4.5 text-rose-600" />
                    <h3 className="text-sm font-semibold text-navy-950">
                      Positive (Risk-Increasing) Contributions
                    </h3>
                  </div>
                  <Badge variant="danger">{positiveDrivers.length} factors</Badge>
                </div>

                {positiveDrivers.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    No risk-increasing drivers detected for this simulated case.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {positiveDrivers.map((item) => (
                      <li
                        key={item.featureKey}
                        className="flex items-start justify-between gap-3 rounded-lg border border-rose-100 bg-rose-50/40 px-3.5 py-2.5"
                      >
                        <div>
                          <p className="text-xs font-semibold text-navy-950">
                            {item.featureLabel} ·{' '}
                            <span className="font-mono text-slate-700">
                              {item.valueDisplay}
                            </span>
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-600">
                            {item.clinicalNote}
                          </p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-rose-700 shrink-0">
                          +{item.shapValue.toFixed(3)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-xl border border-teal-200/80 bg-white p-5 shadow-card">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <ArrowDownRight className="h-4.5 w-4.5 text-teal-600" />
                    <h3 className="text-sm font-semibold text-navy-950">
                      Negative (Protective / Risk-Reducing) Contributions
                    </h3>
                  </div>
                  <Badge variant="teal">{negativeDrivers.length} factors</Badge>
                </div>

                {negativeDrivers.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    No protective offsets detected for this simulated case.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {negativeDrivers.map((item) => (
                      <li
                        key={item.featureKey}
                        className="flex items-start justify-between gap-3 rounded-lg border border-teal-100 bg-teal-50/40 px-3.5 py-2.5"
                      >
                        <div>
                          <p className="text-xs font-semibold text-navy-950">
                            {item.featureLabel} ·{' '}
                            <span className="font-mono text-slate-700">
                              {item.valueDisplay}
                            </span>
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-600">
                            {item.clinicalNote}
                          </p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-teal-700 shrink-0">
                          {item.shapValue.toFixed(3)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        )
      )}
    </div>
  );
}
