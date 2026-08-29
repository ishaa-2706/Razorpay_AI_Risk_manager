from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class AnalystAction(BaseModel):
    status: str  # UNDER REVIEW, CONFIRMED FRAUD, FALSE POSITIVE, CLEARED
    notes: Optional[str] = ""
    analyst_id: Optional[str] = "Analyst-1"
    timestamp: str

class TransactionItem(BaseModel):
    TransactionID: str
    final_risk_score: float
    risk_level: str  # LOW, GUARDED, MEDIUM, HIGH, CRITICAL
    investigation_priority: str  # LOW, MEDIUM, HIGH, IMMEDIATE
    strict_network_size: int
    strict_network_degree: int
    strict_high_risk_neighbors: int
    ring_confidence: float
    ring_class: str  # ISOLATED, LINKED, SUSPICIOUS NETWORK, HIGH RING, CRITICAL RING
    ml_risk: float
    network_risk: float
    risk_reasons: List[str]
    risk_percentage: float
    ring_confidence_percentage: float
    behavioral_ml_probability: Optional[float] = None
    ml_prediction: Optional[int] = None
    analyst_status: Optional[str] = "UNREVIEWED"
    actions_history: Optional[List[AnalystAction]] = []

class TransactionPaginatedResponse(BaseModel):
    items: List[TransactionItem]
    total: int
    page: int
    limit: int
    total_pages: int

class TransactionActionRequest(BaseModel):
    status: str  # UNDER REVIEW, CONFIRMED FRAUD, FALSE POSITIVE, CLEARED
    notes: Optional[str] = ""
    analyst_id: Optional[str] = "Analyst-1"

class TransactionActionResponse(BaseModel):
    success: bool
    transaction_id: str
    analyst_status: str
    action: AnalystAction

class GraphNode(BaseModel):
    id: str
    label: str
    risk_score: float
    risk_level: str
    priority: str
    is_high_risk: bool

class GraphEdge(BaseModel):
    source: str
    target: str
    relation: str

class RingItem(BaseModel):
    ring_id: str
    ring_class: str
    ring_confidence: float
    ring_confidence_percentage: float
    network_size: int
    network_degree: int
    high_risk_neighbors: int
    max_risk_score: float
    avg_risk_score: float
    transaction_count: int
    critical_count: int
    high_count: int

class RingDetail(BaseModel):
    ring_id: str
    ring_class: str
    ring_confidence: float
    ring_confidence_percentage: float
    network_size: int
    network_degree: int
    high_risk_neighbors: int
    max_risk_score: float
    avg_risk_score: float
    nodes: List[GraphNode]
    edges: List[GraphEdge]
    risk_distribution: Dict[str, int]
    transactions: List[TransactionItem]

class RingPaginatedResponse(BaseModel):
    items: List[RingItem]
    total: int
    page: int
    limit: int
    total_pages: int

class DistributionItem(BaseModel):
    name: str
    count: int
    percentage: float

class HistogramBin(BaseModel):
    bin_range: str
    min_val: float
    max_val: float
    count: int

class DashboardSummary(BaseModel):
    total_transactions: int
    immediate_cases: int
    high_priority_cases: int
    medium_priority_cases: int
    low_priority_cases: int
    critical_rings: int
    high_rings: int
    suspicious_networks: int
    linked_transactions: int
    isolated_transactions: int
    mean_risk_score: float
    maximum_risk_score: float
    risk_distribution: List[DistributionItem]
    priority_distribution: List[DistributionItem]
    ring_distribution: List[DistributionItem]
    top_transactions: List[TransactionItem]
    top_rings: List[RingItem]
    flagged_at_threshold: Optional[int] = 5933
    flagged_percentage: Optional[float] = 5.02
    inference_mode: str  # LIVE_INFERENCE or DEV_MOCK_INFERENCE

class RiskAnalyticsResponse(BaseModel):
    count: int
    mean: float
    std: float
    min: float
    median: float
    max: float
    p50: float
    p75: float
    p90: float
    p95: float
    p99: float
    histogram: List[HistogramBin]

class ThresholdItem(BaseModel):
    threshold: float
    flagged_transactions: int
    flagged_percentage: float
    fraud_caught: int
    fraud_capture_percentage: float
    false_positives: int
    missed_fraud: int
    precision: float
    recall: float
    f1: float
    is_selected: bool = False

class ThresholdAnalyticsResponse(BaseModel):
    selected_threshold: float
    thresholds: List[ThresholdItem]

class SearchResultItem(BaseModel):
    id: str
    type: str  # transaction or ring
    title: str
    subtitle: str
    risk_score: float
    risk_level: str

class SearchResponse(BaseModel):
    query: str
    results: List[SearchResultItem]

class ModelEvaluationResponse(BaseModel):
    evaluation_type: Optional[str] = "held_out_test"
    split_method: Optional[str] = "80/20 stratified train/test split"
    test_excluded_from_training: Optional[bool] = True
    train_samples: int
    test_samples: int
    fraud_samples_test: int
    non_fraud_samples_test: int
    precision: float
    recall: float
    f1_score: float
    pr_auc: float
    roc_auc: float
    true_positives: int
    false_positives: int
    true_negatives: int
    false_negatives: int
    decision_threshold: Optional[float] = 0.750
    positive_class: Optional[str] = "Class 0 (probs[:, 0])"
    model_type: Optional[str] = "RandomForestClassifier"

class HealthResponse(BaseModel):
    status: str
    inference_mode: str
    total_transactions: int
    loaded_rings: int
    api_available: bool = True
    dataset_loaded: bool = True
    model_loaded: bool = True
    model_type: str = "RandomForestClassifier"
    feature_count: int = 18
    frequency_maps_loaded: bool = True
    feature_schema_loaded: bool = True
    metadata_loaded: bool = True
    evaluation_artifact_loaded: bool = True
    sentinel_engine_available: bool = True
    inference_ready: bool = True
    artifacts_found: List[str]
    missing_artifacts: List[str]
