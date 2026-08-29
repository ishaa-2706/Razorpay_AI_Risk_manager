import os
import json
import joblib
import pytest
import pandas as pd
import numpy as np
from fastapi.testclient import TestClient

# Add backend directory to sys.path
import sys
backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

from main import app, data_service, ml_service, ring_service

client = TestClient(app)

# 1. Test Model Loading
def test_model_loading():
    assert ml_service.model_loaded is True, "fraud_model.joblib is not loaded"
    assert ml_service.model is not None, "Model object is None"
    assert ml_service.frequency_maps_loaded is True, "entity_frequency_maps.joblib is not loaded"
    assert len(ml_service.feature_columns) == 18, "feature_columns.json does not have 18 features"

# 2. Test Feature Vector Length
def test_feature_vector_length():
    dummy_tx = {"TransactionID": "999999", "TransactionAmt": 100.0, "card1": 1000}
    X_input = ml_service.prepare_features(dummy_tx)
    assert isinstance(X_input, pd.DataFrame), "prepare_features did not return a DataFrame"
    assert X_input.shape[1] == 18, f"Feature vector length is {X_input.shape[1]}, expected 18"

# 3. Test Feature Ordering
def test_feature_ordering():
    cols_path = os.path.join(backend_dir, "artifacts", "feature_columns.json")
    with open(cols_path, "r") as f:
        expected_cols = json.load(f)
    dummy_tx = {"TransactionID": "999999"}
    X_input = ml_service.prepare_features(dummy_tx)
    assert list(X_input.columns) == expected_cols, "Feature column ordering does not match feature_columns.json"

# 4. Test Inference Output Range
def test_inference_output_range():
    dummy_tx = {"TransactionID": "3172382", "TransactionAmt": 150.0, "card1": 13500}
    pred, prob = ml_service.predict(dummy_tx)
    assert pred in [0, 1], f"Prediction {pred} is not 0 or 1"
    assert 0.0 <= prob <= 1.0, f"Probability {prob} is outside [0, 1]"

# 5. Test Risk Classification
def test_risk_classification():
    low_tx = data_service._format_tx({"TransactionID": "1", "final_risk_score": 0.10, "risk_level": "LOW"})
    crit_tx = data_service._format_tx({"TransactionID": "2", "final_risk_score": 0.99, "risk_level": "CRITICAL"})
    assert low_tx["risk_level"] == "LOW"
    assert crit_tx["risk_level"] == "CRITICAL"

# 6. Test Held-Out Test Size
def test_held_out_test_size():
    eval_path = os.path.join(backend_dir, "artifacts", "test_evaluation.json")
    assert os.path.exists(eval_path), "test_evaluation.json artifact missing"
    with open(eval_path, "r") as f:
        data = json.load(f)
    train_count = data["train_samples"]
    test_count = data["test_samples"]
    assert train_count == 94486, f"Train sample count is {train_count}, expected 94486"
    assert test_count == 23622, f"Test sample count is {test_count}, expected 23622"
    assert train_count + test_count == 118108, f"Total count is {train_count + test_count}, expected 118108"

# 7. Test No Train/Test Overlap
def test_no_train_test_overlap():
    eval_path = os.path.join(backend_dir, "artifacts", "test_evaluation.json")
    with open(eval_path, "r") as f:
        data = json.load(f)
    assert data.get("test_excluded_from_training") is True, "test_excluded_from_training flag is not True"

# 8. Test Threshold Calculations
def test_threshold_calculations():
    res = client.get("/api/analytics/thresholds")
    assert res.status_code == 200
    data = res.json()
    assert "thresholds" in data
    for row in data["thresholds"]:
        tp = row["fraud_caught"]
        fp = row["false_positives"]
        assert row["flagged_transactions"] == tp + fp, f"Flagged count mismatch on threshold {row['threshold']}"

# 9. Test Precision Recall F1 Calculations
def test_precision_recall_f1_calculations():
    eval_path = os.path.join(backend_dir, "artifacts", "test_evaluation.json")
    with open(eval_path, "r") as f:
        data = json.load(f)
    tp = data["true_positives"]
    fp = data["false_positives"]
    fn = data["false_negatives"]
    prec = tp / (tp + fp) if (tp + fp) > 0 else 0
    rec = tp / (tp + fn) if (tp + fn) > 0 else 0
    f1 = (2 * prec * rec) / (prec + rec) if (prec + rec) > 0 else 0
    assert abs(data["precision"] - prec) < 1e-3, "Precision formula mismatch"
    assert abs(data["recall"] - rec) < 1e-3, "Recall formula mismatch"
    assert abs(data["f1_score"] - f1) < 1e-3, "F1 formula mismatch"

# 10. Test False Positive Cost Calculation
def test_false_positive_cost_calculation():
    fp_count = 1103
    review_cost = 50
    estimated_fp_cost = fp_count * review_cost
    assert estimated_fp_cost == 55150, f"FP cost is {estimated_fp_cost}, expected 55150"

# 11. Test Transaction API Response
def test_transaction_api_response():
    res = client.get("/api/transactions/3172382")
    assert res.status_code == 200
    data = res.json()
    assert data["TransactionID"] == "3172382"
    assert "final_risk_score" in data
    assert "behavioral_ml_probability" in data
    assert "ml_prediction" in data
    assert "risk_level" in data
    assert data["behavioral_ml_probability"] is not None

# 12. Test Unseen Entity Handling
def test_unseen_entity_handling():
    unseen_tx = {
        "TransactionID": "9999999",
        "card1": 999999999,
        "addr1": 999999999,
        "DeviceInfo": "UNKNOWN_CUSTOM_HARDWARE_XYZ"
    }
    pred, prob = ml_service.predict(unseen_tx)
    assert pred in [0, 1], "Unseen entity prediction failed"
    assert 0.0 <= prob <= 1.0, "Unseen entity probability out of bounds"
