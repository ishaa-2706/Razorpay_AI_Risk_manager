export interface AnalystAction {
  status: string;
  notes?: string;
  analyst_id?: string;
  timestamp: string;
}

export interface TransactionItem {
  TransactionID: string;
  final_risk_score: number;
  risk_level: 'LOW' | 'GUARDED' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  investigation_priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'IMMEDIATE';
  strict_network_size: number;
  strict_network_degree: number;
  strict_high_risk_neighbors: number;
  ring_confidence: number;
  ring_class: 'ISOLATED' | 'LINKED' | 'SUSPICIOUS NETWORK' | 'HIGH RING' | 'CRITICAL RING';
  ml_risk: number;
  network_risk: number;
  risk_reasons: string[];
  risk_percentage: number;
  ring_confidence_percentage: number;
  behavioral_ml_probability?: number;
  ml_prediction?: number;
  analyst_status?: 'UNREVIEWED' | 'UNDER REVIEW' | 'CONFIRMED FRAUD' | 'FALSE POSITIVE' | 'CLEARED';
  actions_history?: AnalystAction[];
}

export interface TransactionPaginatedResponse {
  items: TransactionItem[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface GraphNode {
  id: string;
  label: string;
  risk_score: number;
  risk_level: string;
  priority: string;
  is_high_risk: boolean;
  centrality?: number;
}

export interface GraphEdge {
  source: string;
  target: string;
  relation: string;
}

export interface RingItem {
  ring_id: string;
  ring_class: string;
  ring_confidence: number;
  ring_confidence_percentage: number;
  network_size: number;
  network_degree: number;
  high_risk_neighbors: number;
  max_risk_score: number;
  avg_risk_score: number;
  transaction_count: number;
  critical_count: number;
  high_count: number;
}

export interface RingDetail extends RingItem {
  nodes: GraphNode[];
  edges: GraphEdge[];
  risk_distribution: Record<string, number>;
  transactions: TransactionItem[];
}

export interface RingPaginatedResponse {
  items: RingItem[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface DistributionItem {
  name: string;
  count: number;
  percentage: number;
}

export interface DashboardSummary {
  total_transactions: number;
  immediate_cases: number;
  high_priority_cases: number;
  medium_priority_cases: number;
  low_priority_cases: number;
  critical_rings: number;
  high_rings: number;
  suspicious_networks: number;
  linked_transactions: number;
  isolated_transactions: number;
  mean_risk_score: number;
  maximum_risk_score: number;
  risk_distribution: DistributionItem[];
  priority_distribution: DistributionItem[];
  ring_distribution: DistributionItem[];
  top_transactions: TransactionItem[];
  top_rings: RingItem[];
  flagged_at_threshold?: number;
  flagged_percentage?: number;
  inference_mode: string;
}

export interface HistogramBin {
  bin_range: string;
  min_val: number;
  max_val: number;
  count: number;
}

export interface RiskAnalyticsResponse {
  count: number;
  mean: number;
  std: number;
  min: number;
  median: number;
  max: number;
  p50: number;
  p75: number;
  p90: number;
  p95: number;
  p99: number;
  histogram: HistogramBin[];
}

export interface ThresholdItem {
  threshold: number;
  flagged_transactions: number;
  flagged_percentage: number;
  fraud_caught: number;
  fraud_capture_percentage: number;
  false_positives: number;
  missed_fraud: number;
  precision: number;
  recall: number;
  f1: number;
  is_selected: boolean;
}

export interface ThresholdAnalyticsResponse {
  selected_threshold: number;
  thresholds: ThresholdItem[];
}

export interface SearchResultItem {
  id: string;
  type: 'transaction' | 'ring';
  title: string;
  subtitle: string;
  risk_score: number;
  risk_level: string;
}

export interface SearchResponse {
  query: string;
  results: SearchResultItem[];
}

export interface ModelEvaluationResponse {
  evaluation_type?: string;
  split_method?: string;
  test_excluded_from_training?: boolean;
  train_samples: number;
  test_samples: number;
  fraud_samples_test: number;
  non_fraud_samples_test: number;
  precision: number;
  recall: number;
  f1_score: number;
  pr_auc: number;
  roc_auc: number;
  true_positives: number;
  false_positives: number;
  true_negatives: number;
  false_negatives: number;
  decision_threshold?: number;
  positive_class?: string;
  model_type?: string;
}

export interface HealthResponse {
  status: string;
  inference_mode: string;
  total_transactions: number;
  loaded_rings: number;
  api_available?: boolean;
  dataset_loaded?: boolean;
  model_loaded?: boolean;
  model_type?: string;
  feature_count?: number;
  frequency_maps_loaded?: boolean;
  feature_schema_loaded?: boolean;
  metadata_loaded?: boolean;
  evaluation_artifact_loaded?: boolean;
  sentinel_engine_available?: boolean;
  inference_ready?: boolean;
  artifacts_found: string[];
  missing_artifacts: string[];
}
