import type { ApiError, ApiResponse, ServiceMode } from '@/types/api';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

/**
 * Phase 1 uses the mock service layer exclusively.
 * In Phase 2, switch VITE_USE_MOCK_API=false to route calls to FastAPI.
 */
export const SERVICE_MODE: ServiceMode =
  import.meta.env.VITE_USE_MOCK_API === 'false' ? 'fastapi' : 'mock';

export function buildMockResponse<T>(
  data: T,
  endpointHint: string
): ApiResponse<T> {
  return {
    data,
    meta: {
      mode: 'mock',
      timestamp: new Date().toISOString(),
      isDemoData: true,
      endpointHint,
    },
  };
}

export async function simulateNetworkDelay(ms = 320): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function requestFastApi<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let errorBody: Partial<ApiError> = {};
    try {
      errorBody = (await response.json()) as Partial<ApiError>;
    } catch {
      // Fallback when response is not JSON
    }
    const err: ApiError = {
      code: errorBody.code || 'API_ERROR',
      message: errorBody.message || `Request failed with status ${response.status}`,
      status: response.status,
      details: errorBody.details,
    };
    throw err;
  }

  const payload = (await response.json()) as T;
  return {
    data: payload,
    meta: {
      mode: 'fastapi',
      timestamp: new Date().toISOString(),
      isDemoData: false,
      endpointHint: path,
    },
  };
}
