import {
  DashboardSummary,
  TransactionPaginatedResponse,
  TransactionItem,
  RingPaginatedResponse,
  RingDetail,
  RiskAnalyticsResponse,
  ThresholdAnalyticsResponse,
  SearchResponse,
  HealthResponse,
  ModelEvaluationResponse
} from '../types';

// API Base URL configuration with fallback
const API_BASE = (((import.meta as any).env?.VITE_API_BASE_URL as string) || '/api').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Reusable HTTP fetch helper with robust status & JSON error handling
 */
async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
      let errorMsg = `HTTP Error ${res.status}: ${res.statusText}`;
      try {
        const errorJson = await res.json();
        if (errorJson.detail) {
          errorMsg = typeof errorJson.detail === 'string' ? errorJson.detail : JSON.stringify(errorJson.detail);
        }
      } catch {
        // Response body not JSON
      }
      throw new ApiError(errorMsg, res.status);
    }
    return await res.json();
  } catch (err: any) {
    if (err instanceof ApiError) {
      throw err;
    }
    throw new ApiError(err.message || 'Unable to connect to Razorpay AI Risk Manager Backend Engine', 0);
  }
}

export async function fetchHealth(): Promise<HealthResponse> {
  return request<HealthResponse>('/health');
}

export async function fetchDashboard(): Promise<DashboardSummary> {
  return request<DashboardSummary>('/dashboard');
}

export async function fetchTransactions(params: {
  page?: number;
  limit?: number;
  search?: string;
  risk_level?: string;
  priority?: string;
  ring_class?: string;
  min_score?: number;
  max_score?: number;
  sort_by?: string;
  sort_order?: string;
}): Promise<TransactionPaginatedResponse> {
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, String(value));
    }
  });
  const queryString = queryParams.toString();
  return request<TransactionPaginatedResponse>(`/transactions${queryString ? `?${queryString}` : ''}`);
}

export async function fetchTransactionDetail(id: string): Promise<TransactionItem> {
  return request<TransactionItem>(`/transactions/${encodeURIComponent(id)}`);
}

export async function submitAnalystAction(
  transactionId: string,
  status: string,
  notes: string = ''
): Promise<{ success: boolean; transaction_id: string; analyst_status: string; action: any }> {
  return request<{ success: boolean; transaction_id: string; analyst_status: string; action: any }>(
    `/transactions/${encodeURIComponent(transactionId)}/action`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, notes })
    }
  );
}

export async function fetchRings(params: {
  page?: number;
  limit?: number;
  ring_class?: string;
  min_size?: number;
  sort_by?: string;
  sort_order?: string;
}): Promise<RingPaginatedResponse> {
  const queryParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      queryParams.append(key, String(value));
    }
  });
  const queryString = queryParams.toString();
  return request<RingPaginatedResponse>(`/rings${queryString ? `?${queryString}` : ''}`);
}

export async function fetchRingDetail(ringId: string): Promise<RingDetail> {
  return request<RingDetail>(`/rings/${encodeURIComponent(ringId)}`);
}

export async function fetchRiskAnalytics(): Promise<RiskAnalyticsResponse> {
  return request<RiskAnalyticsResponse>('/analytics/risk');
}

export async function fetchThresholdAnalytics(): Promise<ThresholdAnalyticsResponse> {
  return request<ThresholdAnalyticsResponse>('/analytics/thresholds');
}

export async function searchGlobal(q: string): Promise<SearchResponse> {
  return request<SearchResponse>(`/search?q=${encodeURIComponent(q)}`);
}

export async function fetchModelEvaluation(): Promise<ModelEvaluationResponse> {
  return request<ModelEvaluationResponse>('/model/evaluation');
}
