import { DATASET_SCHEMA_PROFILES } from '@/data/assessmentSchema';
import {
  generateMockPrediction,
  INITIAL_MOCK_ASSESSMENTS,
  MOCK_WEEKLY_TREND,
} from '@/data/mockAssessments';
import type { ApiResponse, PaginatedResponse } from '@/types/api';
import type {
  AssessmentFilterParams,
  AssessmentInputValues,
  AssessmentRecord,
  DashboardSummary,
  DatasetSchemaProfile,
} from '@/types/assessment';
import {
  buildMockResponse,
  requestFastApi,
  SERVICE_MODE,
  simulateNetworkDelay,
} from './apiClient';

const ASSESSMENTS_STORAGE_KEY = 'cardiotrust_demo_assessments_v1';

function loadStoredAssessments(): AssessmentRecord[] {
  try {
    const raw = localStorage.getItem(ASSESSMENTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        ASSESSMENTS_STORAGE_KEY,
        JSON.stringify(INITIAL_MOCK_ASSESSMENTS)
      );
      return INITIAL_MOCK_ASSESSMENTS;
    }
    return JSON.parse(raw) as AssessmentRecord[];
  } catch {
    return INITIAL_MOCK_ASSESSMENTS;
  }
}

function saveStoredAssessments(records: AssessmentRecord[]): void {
  try {
    localStorage.setItem(ASSESSMENTS_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export const assessmentService = {
  async getSchemas(): Promise<ApiResponse<DatasetSchemaProfile[]>> {
    if (SERVICE_MODE === 'fastapi') {
      return requestFastApi<DatasetSchemaProfile[]>('/schemas');
    }
    await simulateNetworkDelay(150);
    return buildMockResponse(DATASET_SCHEMA_PROFILES, 'GET /api/v1/schemas');
  },

  async getDashboardSummary(): Promise<ApiResponse<DashboardSummary>> {
    if (SERVICE_MODE === 'fastapi') {
      return requestFastApi<DashboardSummary>('/assessments/summary');
    }

    await simulateNetworkDelay(280);
    const records = loadStoredAssessments();
    const total = records.length;
    const highRiskCount = records.filter((r) => r.riskCategory === 'high').length;
    const moderateCount = records.filter((r) => r.riskCategory === 'moderate').length;
    const lowCount = records.filter((r) => r.riskCategory === 'low').length;

    const avgQuality =
      total > 0
        ? Math.round(
            records.reduce((acc, r) => acc + r.qualityCheck.overallScore, 0) / total
          )
        : 0;
    const avgRisk =
      total > 0
        ? Number(
            (
              records.reduce((acc, r) => acc + r.riskProbability, 0) / total
            ).toFixed(3)
          )
        : 0;

    const safeTotal = Math.max(total, 1);

    const summary: DashboardSummary = {
      totalAssessments: total,
      highRiskCount,
      averageQualityScore: avgQuality,
      averageRiskProbability: avgRisk,
      riskDistribution: [
        {
          category: 'Low Risk',
          key: 'low',
          count: lowCount,
          percentage: Math.round((lowCount / safeTotal) * 100),
        },
        {
          category: 'Moderate Risk',
          key: 'moderate',
          count: moderateCount,
          percentage: Math.round((moderateCount / safeTotal) * 100),
        },
        {
          category: 'Elevated / High',
          key: 'high',
          count: highRiskCount,
          percentage: Math.round((highRiskCount / safeTotal) * 100),
        },
      ],
      weeklyTrend: MOCK_WEEKLY_TREND,
    };

    return buildMockResponse(summary, 'GET /api/v1/assessments/summary');
  },

  async listAssessments(
    params: AssessmentFilterParams = {}
  ): Promise<ApiResponse<PaginatedResponse<AssessmentRecord>>> {
    if (SERVICE_MODE === 'fastapi') {
      const qs = new URLSearchParams();
      if (params.search) qs.set('search', params.search);
      if (params.riskCategory && params.riskCategory !== 'all') {
        qs.set('risk_category', params.riskCategory);
      }
      if (params.qualityStatus && params.qualityStatus !== 'all') {
        qs.set('quality_status', params.qualityStatus);
      }
      if (params.sortBy) qs.set('sort_by', params.sortBy);
      if (params.sortDirection) qs.set('sort_dir', params.sortDirection);
      qs.set('page', String(params.page ?? 1));
      qs.set('page_size', String(params.pageSize ?? 5));
      return requestFastApi<PaginatedResponse<AssessmentRecord>>(
        `/assessments?${qs.toString()}`
      );
    }

    await simulateNetworkDelay(260);
    let items = [...loadStoredAssessments()];

    if (params.search?.trim()) {
      const q = params.search.trim().toLowerCase();
      items = items.filter(
        (r) =>
          r.id.toLowerCase().includes(q) ||
          r.patientRef.toLowerCase().includes(q) ||
          (r.notes?.toLowerCase().includes(q) ?? false)
      );
    }

    if (params.riskCategory && params.riskCategory !== 'all') {
      items = items.filter((r) => r.riskCategory === params.riskCategory);
    }

    if (params.qualityStatus && params.qualityStatus !== 'all') {
      items = items.filter((r) => r.qualityCheck.status === params.qualityStatus);
    }

    const sortBy = params.sortBy ?? 'createdAt';
    const sortDir = params.sortDirection ?? 'desc';

    items.sort((a, b) => {
      let comparison = 0;
      if (sortBy === 'createdAt') {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortBy === 'riskProbability') {
        comparison = a.riskProbability - b.riskProbability;
      } else if (sortBy === 'qualityScore') {
        comparison = a.qualityCheck.overallScore - b.qualityCheck.overallScore;
      } else if (sortBy === 'patientRef') {
        comparison = a.patientRef.localeCompare(b.patientRef);
      }
      return sortDir === 'asc' ? comparison : -comparison;
    });

    const pageSize = params.pageSize ?? 5;
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(Math.max(1, params.page ?? 1), totalPages);
    const start = (page - 1) * pageSize;
    const paginated = items.slice(start, start + pageSize);

    return buildMockResponse(
      {
        items: paginated,
        total,
        page,
        pageSize,
        totalPages,
      },
      'GET /api/v1/assessments'
    );
  },

  async getAssessmentById(id: string): Promise<ApiResponse<AssessmentRecord | null>> {
    if (SERVICE_MODE === 'fastapi') {
      return requestFastApi<AssessmentRecord | null>(`/assessments/${id}`);
    }

    await simulateNetworkDelay(220);
    const records = loadStoredAssessments();
    const match = records.find((r) => r.id === id) ?? null;
    return buildMockResponse(match, `GET /api/v1/assessments/${id}`);
  },

  async runAssessment(payload: {
    patientRef: string;
    schemaId: string;
    input: AssessmentInputValues;
    notes?: string;
  }): Promise<ApiResponse<AssessmentRecord>> {
    if (SERVICE_MODE === 'fastapi') {
      return requestFastApi<AssessmentRecord>('/assessments/predict', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }

    await simulateNetworkDelay(650);
    const schema =
      DATASET_SCHEMA_PROFILES.find((s) => s.id === payload.schemaId) ??
      DATASET_SCHEMA_PROFILES[0];

    const prediction = generateMockPrediction(payload.input, schema.fields);
    const nextNum = 149 + loadStoredAssessments().length;
    const record: AssessmentRecord = {
      id: `CT-2026-0${nextNum}`,
      patientRef: payload.patientRef.trim().toUpperCase(),
      createdAt: new Date().toISOString(),
      schemaId: schema.id,
      schemaName: schema.name,
      input: { ...payload.input },
      notes: payload.notes?.trim() || undefined,
      ...prediction,
      isDemoData: true,
    };

    const existing = loadStoredAssessments();
    saveStoredAssessments([record, ...existing]);

    return buildMockResponse(record, 'POST /api/v1/assessments/predict');
  },

  async resetDemoAssessments(): Promise<ApiResponse<AssessmentRecord[]>> {
    await simulateNetworkDelay(200);
    saveStoredAssessments(INITIAL_MOCK_ASSESSMENTS);
    return buildMockResponse(
      INITIAL_MOCK_ASSESSMENTS,
      'POST /api/v1/assessments/demo-reset'
    );
  },
};
