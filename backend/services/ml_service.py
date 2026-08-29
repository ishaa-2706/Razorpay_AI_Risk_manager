import os
import json
import joblib
import pandas as pd
import numpy as np
from typing import Dict, Any, Tuple, List, Optional

class MLService:
    def __init__(self, artifacts_dir: str):
        self.artifacts_dir = artifacts_dir
        self.model = None
        self.feature_columns: List[str] = []
        self.frequency_maps: Dict[str, Dict[Any, int]] = {}
        self.metadata: Dict[str, Any] = {}
        
        self.inference_mode = "DEV_MOCK_INFERENCE"
        self.model_loaded = False
        self.model_type = "Unknown"
        self.feature_count = 0
        self.frequency_maps_loaded = False
        self.artifacts_found: List[str] = []
        self.missing_artifacts: List[str] = []
        
        self._load_and_verify_artifacts()

    def _load_and_verify_artifacts(self):
        print(f"[MLService] Loading trained ML artifacts from {self.artifacts_dir}...")
        
        model_path = os.path.join(self.artifacts_dir, "fraud_model.joblib")
        freq_path = os.path.join(self.artifacts_dir, "entity_frequency_maps.joblib")
        cols_path = os.path.join(self.artifacts_dir, "feature_columns.json")
        meta_path = os.path.join(self.artifacts_dir, "metadata.json")

        expected_files = {
            "fraud_model.joblib": model_path,
            "entity_frequency_maps.joblib": freq_path,
            "feature_columns.json": cols_path,
            "metadata.json": meta_path
        }

        self.artifacts_found = [name for name, path in expected_files.items() if os.path.exists(path)]
        self.missing_artifacts = [name for name, path in expected_files.items() if not os.path.exists(path)]

        # 1. Load Feature Columns
        if os.path.exists(cols_path):
            with open(cols_path, "r") as f:
                self.feature_columns = json.load(f)
            self.feature_count = len(self.feature_columns)
            print(f"[MLService] Authoritative Feature Columns ({self.feature_count}): {self.feature_columns}")

        # 2. Load Metadata
        if os.path.exists(meta_path):
            with open(meta_path, "r") as f:
                self.metadata = json.load(f)
            self.model_type = self.metadata.get("model_type", "RandomForestClassifier")

        # 3. Load Entity Frequency Maps
        if os.path.exists(freq_path):
            self.frequency_maps = joblib.load(freq_path)
            self.frequency_maps_loaded = True
            print(f"[MLService] Loaded Frequency Maps for: {list(self.frequency_maps.keys())}")

        # 4. Load Model
        if os.path.exists(model_path):
            self.model = joblib.load(model_path)
            self.model_loaded = True
            self.model_type = self.model.__class__.__name__

            if hasattr(self.model, "n_features_in_"):
                expected_n = self.model.n_features_in_
                if expected_n != self.feature_count:
                    raise ValueError(
                        f"Mismatch between model expected feature count ({expected_n}) "
                        f"and feature_columns.json ({self.feature_count})"
                    )

            # Perform verification test prediction
            try:
                dummy_input = {c: 0.0 for c in self.feature_columns}
                X_test = pd.DataFrame([dummy_input])[self.feature_columns]
                _ = self.model.predict(X_test)
                if hasattr(self.model, "predict_proba"):
                    _ = self.model.predict_proba(X_test)
                
                self.inference_mode = "LIVE_INFERENCE"
                print(f"[MLService] Real prediction verification passed! Mode: {self.inference_mode}")
            except Exception as e:
                print(f"[MLService] Verification prediction failed: {e}")
                self.inference_mode = "DEV_MOCK_INFERENCE"
        else:
            self.inference_mode = "DEV_MOCK_INFERENCE"

    def prepare_features(self, t: Dict[str, Any]) -> pd.DataFrame:
        """Leakage-safe feature extraction aligned with feature_columns.json."""
        feat_dict = {}
        for col in self.feature_columns:
            if col in ["card1", "addr1", "DeviceInfo"]:
                raw_val = t.get(col, 0)
                freq_val = self.frequency_maps.get(col, {}).get(raw_val, 0)
                feat_dict[col] = float(freq_val)
            elif col == "card1_shared_count":
                card1_val = t.get("card1", 0)
                freq_val = self.frequency_maps.get("card1", {}).get(card1_val, t.get("strict_network_size", 0))
                feat_dict[col] = float(freq_val)
            elif col == "addr1_shared_count":
                addr1_val = t.get("addr1", 0)
                freq_val = self.frequency_maps.get("addr1", {}).get(addr1_val, t.get("strict_network_size", 0))
                feat_dict[col] = float(freq_val)
            elif col == "DeviceInfo_shared_count":
                device_val = t.get("DeviceInfo", 0)
                freq_val = self.frequency_maps.get("DeviceInfo", {}).get(device_val, t.get("strict_network_size", 0))
                feat_dict[col] = float(freq_val)
            elif col == "connection_score":
                feat_dict[col] = float(t.get("ring_confidence", t.get("network_risk", 0.5)))
            else:
                val = t.get(col, 0.0)
                if isinstance(val, str):
                    try:
                        val = float(val)
                    except ValueError:
                        val = float(abs(hash(val)) % 1000)
                elif val is None or (isinstance(val, float) and np.isnan(val)):
                    val = 0.0
                feat_dict[col] = float(val)

        return pd.DataFrame([feat_dict])[self.feature_columns]

    def predict(self, t: Dict[str, Any]) -> Tuple[int, float]:
        """Generate prediction (0 or 1) and fraud probability using fraud_model.joblib."""
        if not self.model_loaded or self.model is None:
            # Fallback score if model missing
            score = float(t.get("final_risk_score", 0.039))
            return (1 if score >= 0.90 else 0), round(score, 6)

        X_input = self.prepare_features(t)

        if hasattr(self.model, "predict_proba"):
            probs = self.model.predict_proba(X_input)[0]
            prob_fraud = float(probs[0])  # Class 0 represents positive fraud class in fraud_model.joblib
            pred = 1 if prob_fraud >= 0.75 else 0
        else:
            pred = int(self.model.predict(X_input)[0])
            prob_fraud = float(pred)

        return pred, round(prob_fraud, 6)

    def get_status(self) -> Dict[str, Any]:
        return {
            "inference_mode": self.inference_mode,
            "model_loaded": self.model_loaded,
            "model_type": self.model_type,
            "feature_count": self.feature_count,
            "frequency_maps_loaded": self.frequency_maps_loaded,
            "feature_schema_loaded": len(self.feature_columns) > 0,
            "metadata_loaded": len(self.metadata) > 0,
            "artifacts_found": self.artifacts_found,
            "missing_artifacts": self.missing_artifacts,
            "feature_columns": self.feature_columns
        }
