export type ServiceMode = 'mock' | 'fastapi';

export interface ApiError {
  code: string;
  message: string;
  status: number;
  details?: Record<string, string[]>;
}

export interface ApiResponse<T> {
  data: T;
  meta: {
    mode: ServiceMode;
    timestamp: string;
    isDemoData: boolean;
    endpointHint?: string;
  };
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
