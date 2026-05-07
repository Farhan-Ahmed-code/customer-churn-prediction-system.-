import os
import json
import pickle
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# ── App Setup ────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Dynamic Domain ML Registry API",
    description="Multi-domain scalable API for serving XGBoost predictions and SHAP explainability insights.",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Directory Scaffolding & Auto-Migration ──────────────────────────────────
_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(_DIR, "models")
SCHEMAS_DIR = os.path.join(_DIR, "schemas")

os.makedirs(MODELS_DIR, exist_ok=True)
os.makedirs(SCHEMAS_DIR, exist_ok=True)

# Auto-migrate legacy telemetry into the new Domain architecture if present
old_mod = os.path.join(_DIR, "xgboost_model.pkl")
old_col = os.path.join(_DIR, "model_columns.pkl")
telecom_mod = os.path.join(MODELS_DIR, "telecom_model.pkl")
telecom_col = os.path.join(SCHEMAS_DIR, "telecom_schema.json")

if os.path.exists(old_mod) and not os.path.exists(telecom_mod):
    import shutil
    shutil.move(old_mod, telecom_mod)
    print(f"📦 Migrated legacy model to {telecom_mod}")

if os.path.exists(old_col) and not os.path.exists(telecom_col):
    with open(old_col, "rb") as f:
        cols = pickle.load(f)
    with open(telecom_col, "w") as f:
        json.dump(cols, f)
    os.remove(old_col)
    print(f"📦 Migrated legacy columns to {telecom_col}")


# ── Model Registry Layer ─────────────────────────────────────────────────────
VALID_DOMAINS = {"telecom", "saas", "ecommerce", "fintech", "media", "fitness", "utilities"}

class ModelRegistry:
    def __init__(self):
        self._models = {}
        self._schemas = {}

    def get_model(self, domain: str):
        if domain not in VALID_DOMAINS:
            raise HTTPException(status_code=400, detail=f"Invalid domain: {domain}. Must be one of {VALID_DOMAINS}")
        if domain not in self._models:
            model_path = os.path.join(MODELS_DIR, f"{domain}_model.pkl")
            if not os.path.exists(model_path):
                raise HTTPException(status_code=404, detail=f"Model payload for domain '{domain}' not found.")
            with open(model_path, "rb") as f:
                self._models[domain] = pickle.load(f)
            print(f"⚡ Loaded {domain} model into cache.")
        return self._models[domain]

    def get_schema(self, domain: str):
        if domain not in VALID_DOMAINS:
            raise HTTPException(status_code=400, detail=f"Invalid domain: {domain}. Must be one of {VALID_DOMAINS}")
        if domain not in self._schemas:
            schema_path = os.path.join(SCHEMAS_DIR, f"{domain}_schema.json")
            if not os.path.exists(schema_path):
                raise HTTPException(status_code=404, detail=f"JSON Schema for domain '{domain}' not found.")
            with open(schema_path, "r") as f:
                self._schemas[domain] = json.load(f)
            print(f"⚡ Loaded {domain} schema into cache.")
        return self._schemas[domain]

registry = ModelRegistry()


# ── Helper ────────────────────────────────────────────────────────────────────
def preprocess_payload(payload: dict, expected_columns: list) -> pd.DataFrame:
    raw = pd.DataFrame([payload])
    raw_encoded = pd.get_dummies(raw).astype(int)
    raw_aligned = raw_encoded.reindex(columns=expected_columns, fill_value=0)
    return raw_aligned.astype(float)


# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "message": "Dynamic Model Registry is running 🚀"}


@app.post("/predict/{domain}", tags=["Prediction"])
def predict(domain: str, payload: dict):
    model = registry.get_model(domain)
    columns = registry.get_schema(domain)

    input_df = preprocess_payload(payload, columns)
    
    try:
        X = np.array(input_df, dtype=float)
        prediction_raw = model.predict(X)[0]
        proba_raw = model.predict_proba(X)[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Inference failed: {str(e)}")

    churn_probability = round(float(proba_raw[1]) * 100, 2)
    return {
        "Domain": domain,
        "Prediction": "Churn" if int(prediction_raw) == 1 else "No Churn",
        "Probability": f"{churn_probability}%",
        "detail": {
            "churn_probability": churn_probability,
            "no_churn_probability": round(float(proba_raw[0]) * 100, 2),
            "raw_prediction": int(prediction_raw),
        }
    }


@app.post("/explain/{domain}", tags=["Explainability"])
def explain(domain: str, payload: dict):
    try:
        import shap
    except ImportError:
        raise HTTPException(status_code=500, detail="SHAP dependency missing. Install with: pip install shap")

    model = registry.get_model(domain)
    columns = registry.get_schema(domain)

    input_df = preprocess_payload(payload, columns)
    
    try:
        explainer = shap.TreeExplainer(model)
        shap_values = explainer.shap_values(input_df)
        
        # XGBoost output handling
        if isinstance(shap_values, list):
            sv = shap_values[1][0] # Focus on positive class
        else:
            sv = shap_values[0]

        impact_df = pd.DataFrame({
            "feature": columns,
            "impact": list(sv)
        })
        
        impact_df["abs_impact"] = impact_df["impact"].abs()
        top_drivers = impact_df.sort_values(by="abs_impact", ascending=False).head(5)
        
        results = []
        for _, row in top_drivers.iterrows():
            results.append({
                "feature": row["feature"],
                "impact": round(float(row["impact"]), 4),
                "direction": "increases_risk" if float(row["impact"]) > 0 else "decreases_risk"
            })
            
        return {"Domain": domain, "TopRiskDrivers": results}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Explainability execution failed: {str(e)}")
