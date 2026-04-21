import os
import pickle
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

# ── App Setup ────────────────────────────────────────────────────────────────
app = FastAPI(
    title="Telco Churn Prediction API",
    description="Predicts customer churn using an XGBoost model trained on the Telco Customer Churn dataset.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # tighten this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Load Artifacts ────────────────────────────────────────────────────────────
# Resolve paths relative to this script's directory (works on any machine)
_DIR        = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH  = os.path.join(_DIR, "xgboost_model.pkl")
COLS_PATH   = os.path.join(_DIR, "model_columns.pkl")

try:
    with open(MODEL_PATH, "rb") as f:
        model = pickle.load(f)
    print(f"✅  Model loaded from {MODEL_PATH}")
except FileNotFoundError:
    raise RuntimeError(
        f"Model file not found at '{MODEL_PATH}'.\n"
        f"Make sure 'xgboost_model.pkl' is in the same folder as main.py:\n"
        f"  {_DIR}"
    )

try:
    with open(COLS_PATH, "rb") as f:
        model_columns: list = pickle.load(f)
    print(f"✅  Model columns loaded — {len(model_columns)} features")
except FileNotFoundError:
    raise RuntimeError(
        f"Columns file not found at '{COLS_PATH}'.\n"
        f"Make sure 'model_columns.pkl' is in the same folder as main.py:\n"
        f"  {_DIR}"
    )


# ── Pydantic Schema ───────────────────────────────────────────────────────────
class CustomerData(BaseModel):
    gender:           str    # "Male" | "Female"
    SeniorCitizen:    int    # 0 | 1
    Partner:          str    # "Yes" | "No"
    Dependents:       str    # "Yes" | "No"
    tenure:           int    # months as customer
    PhoneService:     str    # "Yes" | "No"
    MultipleLines:    str    # "Yes" | "No" | "No phone service"
    InternetService:  str    # "DSL" | "Fiber optic" | "No"
    OnlineSecurity:   str    # "Yes" | "No" | "No internet service"
    OnlineBackup:     str    # "Yes" | "No" | "No internet service"
    DeviceProtection: str    # "Yes" | "No" | "No internet service"
    TechSupport:      str    # "Yes" | "No" | "No internet service"
    StreamingTV:      str    # "Yes" | "No" | "No internet service"
    StreamingMovies:  str    # "Yes" | "No" | "No internet service"
    Contract:         str    # "Month-to-month" | "One year" | "Two year"
    PaperlessBilling: str    # "Yes" | "No"
    PaymentMethod:    str    # "Electronic check" | "Mailed check" |
                             # "Bank transfer (automatic)" | "Credit card (automatic)"
    MonthlyCharges:   float
    TotalCharges:     float

    class Config:
        json_schema_extra = {
            "example": {
                "gender": "Female",
                "SeniorCitizen": 0,
                "Partner": "Yes",
                "Dependents": "No",
                "tenure": 12,
                "PhoneService": "Yes",
                "MultipleLines": "No",
                "InternetService": "Fiber optic",
                "OnlineSecurity": "No",
                "OnlineBackup": "Yes",
                "DeviceProtection": "No",
                "TechSupport": "No",
                "StreamingTV": "Yes",
                "StreamingMovies": "No",
                "Contract": "Month-to-month",
                "PaperlessBilling": "Yes",
                "PaymentMethod": "Electronic check",
                "MonthlyCharges": 70.35,
                "TotalCharges": 845.50,
            }
        }


# ── Helper ────────────────────────────────────────────────────────────────────
def preprocess(data: CustomerData) -> pd.DataFrame:
    """
    1. Convert Pydantic model → single-row DataFrame.
    2. One-hot encode categoricals with pd.get_dummies (dtype=int).
    3. Reindex to model_columns — fills the 7,000+ column matrix the
       XGBoost model expects, setting any unseen dummy to 0.
    4. Cast everything to float32 so XGBoost never complains about types.
    """
    raw = pd.DataFrame([data.model_dump()])

    # One-hot encode — force int so booleans don't confuse XGBoost
    raw_encoded = pd.get_dummies(raw).astype(int)

    # Align to exact training column set (fills missing dummies with 0)
    raw_aligned = raw_encoded.reindex(columns=model_columns, fill_value=0)

    # Guarantee numeric dtype — XGBoost requires float/int, not object
    raw_aligned = raw_aligned.astype(float)

    return raw_aligned


# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "message": "Churn Prediction API is running 🚀"}


@app.get("/health", tags=["Health"])
def health():
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "feature_count": len(model_columns),
    }


@app.post("/predict", tags=["Prediction"])
def predict(customer: CustomerData):
    """
    Accepts customer data and returns:
    - **Prediction**: "Churn" or "No Churn"
    - **Probability**: likelihood of churn as a percentage (0–100)
    """
    # ── Step 1: Preprocess ───────────────────────────────────────────────────
    try:
        input_df = preprocess(customer)
    except Exception as e:
        # Always return JSON — Swagger will never hang
        return {
            "error": "Preprocessing failed",
            "detail": str(e),
            "Prediction": None,
            "Probability": None,
        }

    # ── Step 2: Sanity check shape ───────────────────────────────────────────
    expected_cols = len(model_columns)
    actual_cols   = input_df.shape[1]
    if actual_cols != expected_cols:
        return {
            "error": "Feature shape mismatch",
            "detail": f"Model expects {expected_cols} features, got {actual_cols}. Check model_columns.pkl.",
            "Prediction": None,
            "Probability": None,
        }

    # ── Step 3: Run inference ────────────────────────────────────────────────
    try:
        import numpy as np
        X             = np.array(input_df, dtype=float)          # explicit numpy array
        prediction_raw = model.predict(X)[0]                     # 0 or 1
        proba_raw      = model.predict_proba(X)[0]               # [p_no_churn, p_churn]
    except Exception as e:
        # Return the exact XGBoost error as JSON — never hangs
        return {
            "error": "Model inference failed",
            "detail": str(e),
            "Prediction": None,
            "Probability": None,
        }

    # ── Step 4: Format and return ────────────────────────────────────────────
    churn_probability = round(float(proba_raw[1]) * 100, 2)
    prediction_label  = "Churn" if int(prediction_raw) == 1 else "No Churn"

    return {
        "Prediction":  prediction_label,
        "Probability": f"{churn_probability}%",
        "detail": {
            "churn_probability":    churn_probability,
            "no_churn_probability": round(float(proba_raw[0]) * 100, 2),
            "raw_prediction":       int(prediction_raw),
        },
    }
