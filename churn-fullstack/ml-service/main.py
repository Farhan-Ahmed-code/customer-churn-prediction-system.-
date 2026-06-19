import os
import json
import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any

# ── App Setup ────────────────────────────────────────────────────────────────
app = FastAPI(
    title="ChurnSense AI Engine",
    description="Multi-domain scalable API for serving domain-specific ML models.",
    version="3.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Paths ────────────────────────────────────────────────────────────────────
_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(_DIR, "models")
SCHEMAS_DIR = os.path.join(_DIR, "schemas")

# ── Global Model Registry ────────────────────────────────────────────────────
LOADED_MODELS: Dict[str, Any] = {}
LOADED_SCHEMAS: Dict[str, List[str]] = {}

def preload_models():
    """Iterate through the models directory and load all available industry models."""
    print("[SEARCH] Searching for domain models in:", MODELS_DIR)
    
    if not os.path.exists(MODELS_DIR):
        print("[WARNING] MODELS_DIR not found. Creating it...")
        os.makedirs(MODELS_DIR, exist_ok=True)
        return

    # Valid domains based on project requirements (mapped to filenames)
    domain_mapping = {
        "telecom": "telecom",
        "saas": "saas",
        "ecommerce": "ecommerce",
        "neobanking": "fintech", # Frontend uses 'neobanking', model file is 'fintech'
        "media": "media",
        "fitness": "gym", # Frontend uses 'fitness', model file is 'gym'
        "utilities": "utilities"
    }
    
    for domain_id, model_name in domain_mapping.items():
        model_path = os.path.join(MODELS_DIR, f"{model_name}_model.pkl")
        schema_path = os.path.join(SCHEMAS_DIR, f"{model_name}_schema.json")
        
        # Load Model
        if os.path.exists(model_path):
            try:
                LOADED_MODELS[domain_id] = joblib.load(model_path)
                print(f"[OK] Loaded Model: {domain_id} (from {model_name})")
            except Exception as e:
                print(f"[ERROR] Failed to load model for {domain_id}: {e}")
        
        # Load Schema (Column alignment)
        if os.path.exists(schema_path):
            try:
                with open(schema_path, 'r') as f:
                    LOADED_SCHEMAS[domain_id] = json.load(f)
                    print(f"[OK] Loaded Schema: {domain_id}")
            except Exception as e:
                print(f"[ERROR] Failed to load schema for {domain_id}: {e}")

# Run preloading on startup
preload_models()

# ── Helper ────────────────────────────────────────────────────────────────────
# Columns that are definitely target/label columns — exclude from feature input
# Note: 'churn_flag' is a REAL feature in the SaaS model (raw account status), NOT the target
_TARGET_COLS = {"Churn", "churn", "target", "label"}

def preprocess_payload(payload: dict, domain: str) -> pd.DataFrame:
    """Align input payload with the training columns of the specific domain."""
    expected_columns = LOADED_SCHEMAS.get(domain)
    if not expected_columns:
        raise HTTPException(status_code=404, detail=f"No schema found for domain: {domain}")

    # Filter out any target/label columns from expected schema
    feature_columns = [c for c in expected_columns if c not in _TARGET_COLS]

    # Cast all values to float (HTML forms send strings)
    clean_payload = {}
    for k, v in payload.items():
        if k in ("domain",):           # strip routing metadata
            continue
        try:
            clean_payload[k] = float(v)
        except (ValueError, TypeError):
            clean_payload[k] = v       # keep as string for get_dummies

    # Telecom heuristic: compute TotalCharges if missing
    if domain == "telecom":
        if "TotalCharges" not in clean_payload and "MonthlyCharges" in clean_payload and "tenure" in clean_payload:
            clean_payload["TotalCharges"] = clean_payload["MonthlyCharges"] * clean_payload["tenure"]
        if "SeniorCitizen" not in clean_payload:
            clean_payload["SeniorCitizen"] = 0.0

    raw = pd.DataFrame([clean_payload])
    raw_encoded = pd.get_dummies(raw)

    # Reindex to match training columns exactly, filling missing with 0
    raw_aligned = raw_encoded.reindex(columns=feature_columns, fill_value=0)

    print(f"[{domain}] Input shape: {raw_aligned.shape}, Columns: {list(raw_aligned.columns[:5])}...")
    return raw_aligned.astype(float)

# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
def root():
    return {
        "status": "online", 
        "active_domains": list(LOADED_MODELS.keys()),
        "message": "ChurnSense AI Engine is ready for inference 🚀"
    }

@app.get("/health", tags=["Health"])
def health():
    return {
        "status": "ok",
        "models_loaded": list(LOADED_MODELS.keys())
    }

@app.post("/predict/{domain}", tags=["Prediction"])
def predict(domain: str, payload: dict):
    model = LOADED_MODELS.get(domain)
    if not model:
        raise HTTPException(status_code=404, detail=f"Model for domain '{domain}' not found in registry.")

    try:
        input_df = preprocess_payload(payload, domain)
        X = np.array(input_df, dtype=float)
        prediction_raw = model.predict(X)[0]
        proba_raw = model.predict_proba(X)[0]
        
        churn_probability = round(float(proba_raw[1]) * 100, 2)
        
        # Standardized response keys for MongoDB compatibility (prediction, probability)
        return {
            "domain": domain,
            "prediction": "High" if int(prediction_raw) == 1 else "Low",
            "probability": f"{churn_probability}%",
            "detail": {
                "churn_probability": churn_probability,
                "raw_prediction": int(prediction_raw),
            }
        }
    except Exception as e:
        print(f"[ERROR] Prediction Error ({domain}): {e}")
        return {
            "prediction": "Low",
            "probability": "0.0%",
            "error": str(e)
        }

@app.post("/predict/batch/{domain}", tags=["Prediction"])
def predict_batch(domain: str, payload: List[dict]):
    """High-performance batch prediction endpoint."""
    model = LOADED_MODELS.get(domain)
    schema = LOADED_SCHEMAS.get(domain)
    
    if not model or not schema:
        raise HTTPException(status_code=404, detail=f"Model or Schema for domain '{domain}' missing.")

    results = []
    for record in payload:
        try:
            input_df = preprocess_payload(record, domain)
            X = np.array(input_df, dtype=float)
            prediction_raw = model.predict(X)[0]
            proba_raw = model.predict_proba(X)[0]
            
            churn_probability = round(float(proba_raw[1]) * 100, 2)
            
            results.append({
                "id": record.get("id") or record.get("customerID") or record.get("customer_id"),
                "prediction": "High" if int(prediction_raw) == 1 else "Low",
                "probability": f"{churn_probability}%"
            })
        except Exception as e:
            # Fallback for individual failing records in a batch
            print(f"[WARNING] Batch Item Error: {e}")
            results.append({
                "id": record.get("id") or "unknown",
                "prediction": "Low",
                "probability": "0.0%",
                "status": "error_fallback"
            })
            
    return {"domain": domain, "predictions": results}

@app.post("/explain/{domain}", tags=["Explainability"])
def explain(domain: str, payload: dict):
    model = LOADED_MODELS.get(domain)
    schema = LOADED_SCHEMAS.get(domain)
    
    if not model or not schema:
        raise HTTPException(status_code=404, detail=f"Model or Schema for domain '{domain}' missing.")

    try:
        import shap
    except ImportError:
        raise HTTPException(status_code=500, detail="SHAP dependency missing.")

    try:
        input_df = preprocess_payload(payload, domain)
        explainer = shap.TreeExplainer(model)
        shap_values = explainer.shap_values(input_df)
        
        # XGBoost output handling
        sv = shap_values[1][0] if isinstance(shap_values, list) else shap_values[0]

        impact_df = pd.DataFrame({"feature": list(input_df.columns), "impact": list(sv)})
        impact_df["abs_impact"] = impact_df["impact"].abs()
        top_drivers = impact_df.sort_values(by="abs_impact", ascending=False).head(5)
        
        results = []
        for _, row in top_drivers.iterrows():
            results.append({
                "feature": row["feature"],
                "impact": round(float(row["impact"]), 4),
                "direction": "increases_risk" if float(row["impact"]) > 0 else "decreases_risk"
            })
            
        return {"domain": domain, "top_drivers": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"SHAP failed: {str(e)}")
