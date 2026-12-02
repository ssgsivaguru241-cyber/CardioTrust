import {
  buildMockExplainabilitySnapshot,
  MOCK_GLOBAL_SHAP_FEATURES,
} from '@/data/mockExplainability';
import type { ApiResponse } from '@/types/api';
import type {
  ExplainabilitySnapshot,
  GlobalShapFeature,
} from '@/types/explainability';
import {
  buildMockResponse,
  requestFastApi,
  SERVICE_MODE,
  simulateNetworkDelay,
} from './apiClient';
import { assessmentService } from './assessmentService';

export const explainabilityService = {
  async getGlobalShapImportance(): Promise<ApiResponse<GlobalShapFeature[]>> {
    if (SERVICE_MODE === 'fastapi') {
      return requestFastApi<GlobalShapFeature[]>('/explain/global-shap');
    }
    await simulateNetworkDelay(240);
    return buildMockResponse(
      MOCK_GLOBAL_SHAP_FEATURES,
      'GET /api/v1/explain/global-shap'
    );
  },

  async getAssessmentExplanation(
    assessmentId: string
  ): Promise<ApiResponse<ExplainabilitySnapshot | null>> {
    if (SERVICE_MODE === 'fastapi') {
      return requestFastApi<ExplainabilitySnapshot | null>(
        `/explain/${assessmentId}`
      );
    }

    await simulateNetworkDelay(280);
    const assessmentResp = await assessmentService.getAssessmentById(assessmentId);
    if (!assessmentResp.data) {
      return buildMockResponse(null, `GET /api/v1/explain/${assessmentId}`);
    }

    const snapshot = buildMockExplainabilitySnapshot(assessmentResp.data);
    return buildMockResponse(snapshot, `GET /api/v1/explain/${assessmentId}`);
  },
};
