# RAZORPAY AI RISK MANAGER

An AI-powered transaction risk scoring, fraud investigation, and abuse-ring detection web platform built for **Razorpay Track 02**.

---

## Track
**AI Risk Manager — Track 02**

## Problem
Fraudulent payment transactions cause direct merchant loss, chargebacks, and significant investigation overhead. Risk operations teams need an automated system to detect suspicious transaction behavior, uncover multi-account identity abuse rings, measure false-positive operational costs, and prioritize high-risk cases for human analyst investigation.

## Solution

The system combines:
1. **Trained RandomForest ML Model**: Real-time inference over 18 numerical and frequency-encoded features (`fraud_model.joblib`).
2. **Behavioral Transaction Feature Vector**: Frequency-encoded card issuer, billing address, and device identity signals derived from training data.
3. **Sentinel V2 Abuse-Ring Network Analysis**: NetworkX graph topology engine detecting shared identity linkage clusters (`CRITICAL RING`, `HIGH RING`, `SUSPICIOUS NETWORK`).
4. **Ensemble Risk Scoring**: Combined behavioral ML probability and identity graph network risk scores (0.0 to 1.0).
5. **Configurable Production Operating Thresholds**: Operational decision boundaries (`0.900`) for analyst queue routing.
6. **False-Positive Cost Model**: Dynamic business review cost calculation (`False Positives × Configured Review Cost`).
7. **Analyst Investigation Workflow**: End-to-end dossier view, automated risk reasons, decision logging (`CONFIRMED FRAUD`, `FALSE POSITIVE`, `CLEARED`), and audit trail persistence.

---

## Dataset

- **Total Dataset Size**: `118,108` transactions
- **Format**: Parquet (`transactions.parquet`) and CSV (`transactions.csv`)

---

## ML Evaluation (Held-Out Test Set)

- **Split Strategy**: 80/20 Stratified Train/Test Split (`train_test_split(random_state=42, stratify=y)`)
- **Training Samples**: `94,486` transactions
- **Held-out Test Samples**: `23,622` transactions (100% unseen data excluded from model training)
- **Leakage Prevention**: Entity frequency mappings (`card1`, `addr1`, `DeviceInfo`) derived strictly from training data.

### Measured Held-Out Evaluation Metrics:
- **Precision**: `0.6555` (65.55%)
- **Recall**: `0.9668` (96.68%)
- **F1 Score**: `0.7813` (78.13%)
- **ROC-AUC**: `0.9487` (94.87%)
- **PR-AUC**: `0.6418` (64.18%)
- **True Positives (TP)**: `2,099`
- **False Positives (FP)**: `1,103`
- **True Negatives (TN)**: `20,348`
- **False Negatives (FN)**: `72`

---

## Operational Threshold

- **Current Selected Production Threshold**: `0.900`
- **Purpose**: Operational decision boundary used to prioritize high-risk transactions for analyst queue allocation.
- **Distinction**: Model Evaluation (`ROC-AUC = 0.9487`, `F1 = 0.7813`) measures algorithm quality on unseen test data, while Production Threshold (`0.900`) governs business risk tolerance and queue throughput.

---

## False Positive Cost Model

- **Configurable Review Cost Assumption**: `₹50` per false positive review
- **Current False Positives (@ 0.900 Threshold)**: `4,506` transactions
- **Estimated Operational FP Cost**: `₹225,300` (`4,506 × ₹50`)
- **Formula**: `Estimated FP Cost = False Positives × Cost per FP Review`

---

## Defense-Only Positioning

- **Strictly Defensive System**: Detects, scores, and prioritizes suspicious payment transactions for human analyst review.
- **No Offensive Actions**: Does not execute automated counterattacks, credential mutations, or external financial transfers.
- **Human-in-the-Loop**: Supports analyst decisioning with automated audit logs and human-readable risk reason codes (`Detect → Score → Prioritize → Investigate`).

---

## Architecture Overview

```text
RAW TRANSACTIONS (118,108 records)
            │
            ▼
   FEATURE ENGINEERING
 (card1, addr1, DeviceInfo frequency maps)
            │
            ▼
    TRAINED RANDOM FOREST ML MODEL
 (18-feature vector, fraud_model.joblib)
            │
            ▼
   SENTINEL V2 ABUSE-RING ENGINE
 (NetworkX Graph Topology & Neighbor Risk)
            │
            ▼
   ENSEMBLE RISK SCORING & CLASSIFICATION
 (CRITICAL, HIGH, MEDIUM, GUARDED, LOW)
            │
            ▼
   OPERATIONAL THRESHOLD & COST MODEL
 (Threshold 0.900, FP Cost Calculation)
            │
            ▼
   FASTAPI REST BACKEND (Port 8000)
            │
            ▼
   REACT + VITE + TAILWIND FRONTEND (Port 5180)
```

---

## Quickstart Guide

### 1. Start Backend API Server (Port 8000)
```bash
cd backend
source venv/bin/activate
uvicorn main:app --host 127.0.0.1 --port 8000
```

### 2. Start Frontend Web App (Port 5180)
```bash
cd frontend
npm run dev -- --host 127.0.0.1 --port 5180
```

### 3. Access Application & Docs
- **Frontend App**: [http://localhost:5180](http://localhost:5180)
- **FastAPI Backend**: [http://localhost:8000](http://localhost:8000)
- **Interactive Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
