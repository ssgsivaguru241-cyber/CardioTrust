import { Link } from 'react-router-dom';
import { Download, ExternalLink, FileText } from 'lucide-react';
import type { AssessmentRecord } from '@/types/assessment';
import { formatDateTime, formatPercent } from '@/utils/formatters';
import {
  downloadAssessmentJson,
  downloadAssessmentSummaryTxt,
} from '@/utils/reportExport';
import { useToast } from '@/hooks/useToast';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { DisclaimerBanner } from '@/components/ui/DisclaimerBanner';
import { QualityStatusBadge, RiskCategoryBadge } from './RiskBadges';

export interface AssessmentDetailModalProps {
  record: AssessmentRecord | null;
  onClose: () => void;
}

export function AssessmentDetailModal({
  record,
  onClose,
}: AssessmentDetailModalProps) {
  const { addToast } = useToast();

  if (!record) return null;

  const handleDownloadTxt = () => {
    downloadAssessmentSummaryTxt(record);
    addToast({
      title: 'Summary report downloaded',
      description: `Exported ${record.id} text report (Demo Data).`,
      variant: 'success',
    });
  };

  const handleDownloadJson = () => {
    downloadAssessmentJson(record);
    addToast({
      title: 'JSON record exported',
      description: `Exported structured payload for ${record.id}.`,
      variant: 'info',
    });
  };

  return (
    <Modal
      isOpen={Boolean(record)}
      onClose={onClose}
      title={`Assessment ${record.id}`}
      subtitle={`Patient Ref: ${record.patientRef} · ${formatDateTime(record.createdAt)}`}
      size="lg"
      footer={
        <>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadJson}
            leftIcon={<Download className="h-3.5 w-3.5" />}
          >
            Export JSON
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleDownloadTxt}
            leftIcon={<FileText className="h-3.5 w-3.5" />}
          >
            Download Report
          </Button>
          <Link to={`/app/results/${record.id}`} onClick={onClose}>
            <Button
              size="sm"
              rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
            >
              Open Full Results
            </Button>
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        <DisclaimerBanner />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Demo Probability
            </p>
            <p className="mt-1 font-mono text-xl font-semibold text-navy-950">
              {formatPercent(record.riskProbability)}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Risk Tier
            </p>
            <div className="mt-1.5">
              <RiskCategoryBadge category={record.riskCategory} />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Quality Gate
            </p>
            <div className="mt-1.5">
              <QualityStatusBadge
                status={record.qualityCheck.status}
                score={record.qualityCheck.overallScore}
              />
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Submitted Clinical Features ({record.schemaName})
          </h3>
          <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {Object.entries(record.input).map(([key, value]) => (
              <div
                key={key}
                className="rounded-lg border border-slate-200/80 bg-white px-3 py-2"
              >
                <p className="text-[11px] text-slate-500 capitalize">
                  {key.replace(/([A-Z])/g, ' $1')}
                </p>
                <p className="mt-0.5 font-mono text-xs font-semibold text-navy-950">
                  {value || '—'}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-semibold text-navy-950">
            Prototype Explanation Summary
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {record.summaryNarrative}
          </p>
        </div>
      </div>
    </Modal>
  );
}
