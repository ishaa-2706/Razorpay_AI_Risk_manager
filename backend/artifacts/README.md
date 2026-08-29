# Razorpay AI Risk Manager - ML Artifacts Directory

This directory stores trained ML model files and feature engineering maps for live online inference.

## Expected Model Artifacts

For real-time online inference, place the following trained model artifacts in this directory:

1. **`hist_gradient_boosting.joblib`** (Model A - Behavioral ML Classifier)
   - Trained `HistGradientBoostingClassifier` model outputting behavioral risk probabilities.
2. **`catboost_model.cbm`** or **`model_b.joblib`** (Model B - Primary Classifier)
   - CatBoost / XGBoost / LightGBM model outputting primary risk signals.
3. **`frequency_maps.json`** / **`frequency_maps.joblib`**
   - Training frequency encodings for categorical features (`card1`, `addr1`, `DeviceInfo`).

## Engine Operating Modes

- **`LIVE_INFERENCE`**: Activated when model binary files are present in `backend/artifacts/`.
- **`DEV_MOCK_INFERENCE`**: Automatically active when model binaries are missing. The platform serves pre-computed outputs from the 118,108 transaction dataset while displaying a visual status indicator on the dashboard and transaction investigation screens.
