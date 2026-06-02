import pandas as pd
import numpy as np
import json
import os
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer

# Update this path if your Lending Club dataset is located elsewhere
DATASET_PATH = 'lending_club_data.csv'

def main():
    print(f"Loading data from {DATASET_PATH} (max 100,000 rows)...")
    try:
        df = pd.read_csv(DATASET_PATH, nrows=100000, low_memory=False)
    except FileNotFoundError:
        print(f"Error: Could not find dataset at {DATASET_PATH}.")
        print("Please ensure the Lending Club dataset is in the ml-service directory or update DATASET_PATH.")
        return

    print("Data loaded successfully. Processing labels...")

    # Identify the status column (usually 'loan_status' in Lending Club datasets)
    status_col = 'loan_status'
    if status_col not in df.columns:
        # Fallback to look for similar names
        possible_cols = [c for c in df.columns if 'status' in c.lower()]
        if possible_cols:
            status_col = possible_cols[0]
        else:
            print("Error: Could not find a loan status column. Available columns:", df.columns.tolist())
            return

    # Target Labeling: 1 = Churn/Risk, 0 = Stable
    def map_target(status):
        if pd.isna(status):
            return np.nan
        status_str = str(status).lower()
        if any(risk in status_str for risk in ['charged off', 'default', 'late']):
            return 1
        elif 'fully paid' in status_str:
            return 0
        return np.nan

    df['target'] = df[status_col].apply(map_target)
    
    # Drop rows that don't match our criteria
    df = df.dropna(subset=['target'])
    print(f"Found {len(df)} records matching our target categories.")

    # Feature Selection
    features = ['loan_amnt', 'int_rate', 'installment', 'annual_inc', 'dti', 'open_acc', 'pub_rec']
    
    # Check for missing columns
    missing_cols = [f for f in features if f not in df.columns]
    if missing_cols:
        print(f"Warning: Missing columns {missing_cols}. Please verify your dataset.")
        return

    X = df[features].copy()
    y = df['target'].astype(int)

    # Clean up 'int_rate' if it contains '%'
    if X['int_rate'].dtype == 'object':
        X['int_rate'] = X['int_rate'].astype(str).str.replace('%', '', regex=False).astype(float)

    print("Preprocessing data (filling missing values with median)...")
    imputer = SimpleImputer(strategy='median')
    X_imputed = pd.DataFrame(imputer.fit_transform(X), columns=features)

    print("Splitting data (80/20)...")
    X_train, X_test, y_train, y_test = train_test_split(X_imputed, y, test_size=0.2, random_state=42)

    print("Training RandomForest model (n_estimators=100)...")
    model = RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)
    model.fit(X_train, y_train)

    score = model.score(X_test, y_test)
    print(f"Model trained successfully. Test Accuracy: {score:.4f}")

    print("Exporting model and schema...")
    
    # Ensure directories exist
    os.makedirs('models', exist_ok=True)
    os.makedirs('schemas', exist_ok=True)

    # Save model
    model_path = os.path.join('models', 'fintech_model.pkl')
    joblib.dump(model, model_path)
    print(f"✅ Model saved to {model_path}")

    # Save schema
    schema = {"features": features}
    schema_path = os.path.join('schemas', 'fintech_schema.json')
    with open(schema_path, 'w') as f:
        json.dump(schema, f, indent=4)
    print(f"✅ Schema saved to {schema_path}")

if __name__ == "__main__":
    main()
