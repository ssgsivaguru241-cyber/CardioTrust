import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ClipboardPlus,
  Download,
  Eye,
  FileText,
  Filter,
  RotateCcw,
  Search,
} from 'lucide-react';
import { assessmentService } from '@/services/assessmentService';
import type {
  AssessmentRecord,
  QualityStatus,
  RiskCategory,
} from '@/types/assessment';
import { useToast } from '@/hooks/useToast';
import { formatDateTime, formatPercent } from '@/utils/formatters';
import {
  downloadAssessmentCsv,
  downloadAssessmentSummaryTxt,
} from '@/utils/reportExport';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { DataTable, type DataTableColumn } from '@/components/ui/DataTable';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';
import {
  QualityStatusBadge,
  RiskCategoryBadge,
} from '@/components/assessment/RiskBadges';
import { AssessmentDetailModal } from '@/components/assessment/AssessmentDetailModal';

export function AssessmentHistoryPage() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<RiskCategory | 'all'>('all');
  const [qualityFilter, setQualityFilter] = useState<QualityStatus | 'all'>('all');
  const [sortBy, setSortBy] = useState<
    'createdAt' | 'riskProbability' | 'qualityScore' | 'patientRef'
  >('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [items, setItems] = useState<AssessmentRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<AssessmentRecord | null>(
    null
  );

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await assessmentService.listAssessments({
        search,
        riskCategory: riskFilter,
        qualityStatus: qualityFilter,
        sortBy,
        sortDirection,
        page,
        pageSize,
      });
      setItems(resp.data.items);
      setTotal(resp.data.total);
      setTotalPages(resp.data.totalPages);
    } catch {
      setError('Unable to retrieve demo assessment history.');
    } finally {
      setLoading(false);
    }
  }, [search, riskFilter, qualityFilter, sortBy, sortDirection, page, pageSize]);

  useEffect(() => {
    void fetchHistory();
  }, [fetchHistory]);

  const handleSort = (columnKey: string) => {
    const validKey = columnKey as
      | 'createdAt'
      | 'riskProbability'
      | 'qualityScore'
      | 'patientRef';
    if (sortBy === validKey) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(validKey);
      setSortDirection('desc');
    }
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setRiskFilter('all');
    setQualityFilter('all');
    setSortBy('createdAt');
    setSortDirection('desc');
    setPage(1);
  };

  const handleExportCsv = () => {
    if (items.length === 0) {
      addToast({
        title: 'Nothing to export',
        description: 'No records match your current filter selection.',
        variant: 'warning',
      });
      return;
    }
    downloadAssessmentCsv(items);
    addToast({
      title: 'CSV report exported',
      description: `Downloaded ${items.length} visible demo record(s).`,
      variant: 'success',
    });
  };

  const handleDownloadSingleReport = (row: AssessmentRecord) => {
    downloadAssessmentSummaryTxt(row);
    addToast({
      title: 'Report downloaded',
      description: `Exported summary report for ${row.id}.`,
      variant: 'success',
    });
  };

  const columns: DataTableColumn<AssessmentRecord>[] = [
    {
      key: 'patientRef',
      header: 'Assessment / Patient Ref',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-mono text-xs font-semibold text-navy-950">{row.id}</p>
          <p className="text-xs text-slate-500">{row.patientRef}</p>
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Timestamp',
      sortable: true,
      render: (row) => (
        <span className="text-xs text-slate-600 whitespace-nowrap">
          {formatDateTime(row.createdAt)}
        </span>
      ),
    },
    {
      key: 'riskProbability',
      header: 'Demo Probability',
      sortable: true,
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
      key: 'qualityScore',
      header: 'Quality Gate',
      sortable: true,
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
          className="flex items-center justify-end gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedRecord(row)}
            title="Inspect details"
            leftIcon={<Eye className="h-3.5 w-3.5" />}
          >
            Details
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDownloadSingleReport(row)}
            title="Download summary report"
            leftIcon={<FileText className="h-3.5 w-3.5" />}
          >
            Report
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/app/results/${row.id}`)}
          >
            Open
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Audit & Case Repository"
        title="Assessment History"
        description="Search, filter, sort, inspect details, and export reports for simulated risk assessments."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              leftIcon={<Download className="h-4 w-4" />}
            >
              Export CSV
            </Button>
            <Link to="/app/assessments/new">
              <Button
                size="sm"
                leftIcon={<ClipboardPlus className="h-4 w-4" />}
              >
                New Assessment
              </Button>
            </Link>
          </>
        }
      />

      <DisclaimerBanner />

      {/* Search & Filter Toolbar */}
      <section className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-card">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-center">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search assessments"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by Assessment ID, Patient Ref, or Notes..."
              className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            />
          </div>

          <div className="md:col-span-3">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-slate-400 shrink-0 hidden sm:block" />
              <select
                aria-label="Filter by risk category"
                value={riskFilter}
                onChange={(e) => {
                  setRiskFilter(e.target.value as RiskCategory | 'all');
                  setPage(1);
                }}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                <option value="all">All Risk Tiers</option>
                <option value="low">Low Risk</option>
                <option value="moderate">Moderate Risk</option>
                <option value="high">Elevated / High Risk</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by quality gate status"
              value={qualityFilter}
              onChange={(e) => {
                setQualityFilter(e.target.value as QualityStatus | 'all');
                setPage(1);
              }}
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="all">All Quality Statuses</option>
              <option value="optimal">Optimal Quality</option>
              <option value="acceptable">Acceptable Quality</option>
              <option value="review_needed">Review Needed</option>
            </select>
          </div>

          <div className="md:col-span-1 flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetFilters}
              title="Reset filters"
              leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            >
              Reset
            </Button>
          </div>
        </div>
      </section>

      {/* Table */}
      {loading ? (
        <LoadingState title="Loading assessment records..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchHistory} />
      ) : (
        <DataTable
          columns={columns}
          data={items}
          rowKey={(row) => row.id}
          sortBy={sortBy}
          sortDirection={sortDirection}
          onSort={handleSort}
          onRowClick={(row) => setSelectedRecord(row)}
          emptyTitle="No matching assessments found"
          emptyDescription="Adjust your search query or clear active risk/quality filters."
          emptyAction={
            <Button variant="outline" size="sm" onClick={handleResetFilters}>
              Clear All Filters
            </Button>
          }
        />
      )}

      {/* Pagination Bar */}
      {!loading && !error && total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-card">
          <div className="flex items-center gap-3 text-xs text-slate-600">
            <span>
              Showing{' '}
              <span className="font-semibold text-navy-950">
                {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)}
              </span>{' '}
              of <span className="font-semibold text-navy-950">{total}</span>{' '}
              demo records
            </span>

            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs text-slate-700"
            >
              <option value={5}>5 / page</option>
              <option value={10}>10 / page</option>
              <option value={20}>20 / page</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
            >
              Prev
            </Button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`h-8 w-8 rounded-lg text-xs font-semibold transition-colors ${
                  p === page
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {p}
              </button>
            ))}

            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <AssessmentDetailModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />
    </div>
  );
}
