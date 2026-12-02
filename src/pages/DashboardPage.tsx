import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BrainCircuit,
  ClipboardPlus,
  Cpu,
  Eye,
  FileBarChart2,
  History,
  ShieldCheck,
} from 'lucide-react';
import { assessmentService } from '@/services/assessmentService';
import type { AssessmentRecord, DashboardSummary } from '@/types/assessment';
import { useAuth } from '@/hooks/useAuth';
import { formatPercent, formatShortDate } from '@/utils/formatters';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { StatCard } from '@/components/ui/StatCard';
import { ChartCard } from '@/components/ui/ChartCard';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';
import { RiskDistributionChart } from '@/components/charts/RiskDistributionChart';
import { WeeklyTrendChart } from '@/components/charts/WeeklyTrendChart';
import {
  QualityStatusBadge,
  RiskCategoryBadge,
} from '@/components/assessment/RiskBadges';
import { AssessmentDetailModal } from '@/components/assessment/AssessmentDetailModal';

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [recentAssessments, setRecentAssessments] = useState<AssessmentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewEmpty, setPreviewEmpty] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AssessmentRecord | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryResp, listResp] = await Promise.all([
        assessmentService.getDashboardSummary(),
        assessmentService.listAssessments({ page: 1, pageSize: 5 }),
      ]);
      setSummary(summaryResp.data);
      setRecentAssessments(listResp.data.items);
    } catch {
      setError('Unable to retrieve dashboard demo metrics from service layer.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const columns: DataTableColumn<AssessmentRecord>[] = [
    {
      key: 'id',
      header: 'Assessment',
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-navy-950">{row.id}</p>
          <p className="text-[11px] text-slate-500">{row.patientRef}</p>
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (row) => (
        <span className="text-xs text-slate-600">
          {formatShortDate(row.createdAt)}
        </span>
      ),
    },
    {
      key: 'riskProbability',
      header: 'Demo Probability',
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-navy-950 tabular-nums">
          {formatPercent(row.riskProbability)}
        </span>
      ),
    },
    {
      key: 'riskCategory',
      header: 'Risk Tier',
      render: (row) => <RiskCategoryBadge category={row.riskCategory} />,
    },
    {
      key: 'quality',
      header: 'Quality Gate',
      render: (row) => (
        <QualityStatusBadge
          status={row.qualityCheck.status}
          score={row.qualityCheck.overallScore}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (row) => (
        <div
          className="flex items-center justify-end gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedRecord(row)}
            leftIcon={<Eye className="h-3.5 w-3.5" />}
          >
            Quick View
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/app/results/${row.id}`)}
          >
            Results
          </Button>
        </div>
      ),
    },
  ];

  if (loading) {
    return <LoadingState variant="skeleton" />;
  }

  if (error || !summary) {
    return <ErrorState message={error ?? undefined} onRetry={loadDashboard} />;
  }

  const displayedAssessments = previewEmpty ? [] : recentAssessments;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Clinical Research Workspace"
        title={`Welcome back, ${user?.fullName ?? 'Researcher'}`}
        description="Monitor simulated cardiovascular risk assessments, data quality gate scores, and HybridTabNet-QC explainability views."
        actions={
          <>
            <Link to="/app/explainability">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<BrainCircuit className="h-4 w-4" />}
              >
                Explainable AI
              </Button>
            </Link>
            <Link to="/app/assessments/new">
              <Button
                size="sm"
                leftIcon={<ClipboardPlus className="h-4 w-4" />}
              >
                New Risk Assessment
              </Button>
            </Link>
          </>
        }
      />

      <DisclaimerBanner />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Demo Assessments"
          value={previewEmpty ? 0 : summary.totalAssessments}
          subtitle="Synthetic prototype records"
          badgeText="Mock Store"
          badgeVariant="neutral"
          accent="navy"
          icon={<FileBarChart2 className="h-5 w-5" />}
        />
        <StatCard
          title="Elevated / High Risk"
          value={previewEmpty ? 0 : summary.highRiskCount}
          subtitle="Demo cases >= 55% score"
          badgeText="Simulated"
          badgeVariant="danger"
          accent="rose"
          icon={<AlertTriangle className="h-5 w-5" />}
        />
        <StatCard
          title="Avg Quality Gate"
          value={previewEmpty ? '—' : `${summary.averageQualityScore}%`}
          subtitle="Completeness & range sanity"
          badgeText="QC Active"
          badgeVariant="teal"
          accent="teal"
          icon={<ShieldCheck className="h-5 w-5" />}
        />
        <StatCard
          title="Inference Engine"
          value="Phase 1 UI"
          subtitle="PyTorch HybridTabNet-QC pending"
          badgeText="FastAPI Ready"
          badgeVariant="warning"
          accent="amber"
          icon={<Cpu className="h-5 w-5" />}
        />
      </div>

      {/* Charts + Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ChartCard
          title="Risk Tier Distribution (Demo)"
          subtitle="Breakdown across simulated assessment records"
          badgeText="Mock Data"
          className="lg:col-span-5"
          footer="Threshold tiers are illustrative placeholders prior to model calibration."
        >
          <RiskDistributionChart data={summary.riskDistribution} />
        </ChartCard>

        <ChartCard
          title="Input Quality Gate Trend (Demo)"
          subtitle="Average data completeness & sanity score by day"
          badgeText="HybridTabNet-QC"
          className="lg:col-span-4"
          footer="Quality gating flags outliers before model scoring."
        >
          <WeeklyTrendChart data={summary.weeklyTrend} />
        </ChartCard>

        <section className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-card lg:col-span-3">
          <div>
            <h2 className="text-base font-semibold text-navy-950">
              Quick Actions
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Jump directly to key prototype workflows
            </p>

            <div className="mt-4 space-y-2.5">
              <Link
                to="/app/assessments/new"
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 hover:border-teal-300 hover:bg-teal-50/40 transition-colors"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-white">
                  <ClipboardPlus className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-navy-950">
                    Run New Assessment
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Clinical intake & QC gate
                  </p>
                </div>
              </Link>

              <Link
                to="/app/explainability"
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 hover:border-teal-300 hover:bg-teal-50/40 transition-colors"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-900 text-white">
                  <BrainCircuit className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-navy-950">
                    Inspect SHAP & LIME
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Global & local attributions
                  </p>
                </div>
              </Link>

              <Link
                to="/app/history"
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 hover:border-teal-300 hover:bg-teal-50/40 transition-colors"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-navy-900">
                  <History className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-navy-950">
                    Browse Full History
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Filter, sort & export reports
                  </p>
                </div>
              </Link>
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-teal-600" />
                Service Mode
              </span>
              <span className="font-mono font-medium text-navy-900">
                Mock JSON
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Assessments Table */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-navy-950">
              Recent Demo Assessments
            </h2>
            <p className="text-xs text-slate-500">
              Click any row to open full simulated results or preview details.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPreviewEmpty((prev) => !prev)}
            >
              {previewEmpty ? 'Restore Demo Rows' : 'Preview Empty State'}
            </Button>
            <Link to="/app/history">
              <Button variant="outline" size="sm">
                View All History
              </Button>
            </Link>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={displayedAssessments}
          rowKey={(row) => row.id}
          onRowClick={(row) => navigate(`/app/results/${row.id}`)}
          emptyTitle="No assessments recorded yet"
          emptyDescription="Start by submitting a new patient risk profile through the quality-aware clinical intake form."
          emptyAction={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {previewEmpty && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPreviewEmpty(false)}
                >
                  Show Demo Data
                </Button>
              )}
              <Link to="/app/assessments/new">
                <Button size="sm" leftIcon={<ClipboardPlus className="h-4 w-4" />}>
                  Create Risk Assessment
                </Button>
              </Link>
            </div>
          }
        />
      </div>

      <AssessmentDetailModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />
    </div>
  );
}
