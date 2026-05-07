import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import joblib
import json
import os

def train_ecommerce():
    file_path = 'E Commerce Dataset.xlsx'
    print(f"Loading data from {file_path}...")
    
    # We specify the sheet 'Data' (standard for this Kaggle set) 
    # and skip the header row that causes the 'Unnamed' error.
    try:
        # Step 1: Load the specific sheet where the data lives
        df = pd.read_excel(file_path, sheet_name='E Comm')
    except:
        try:
            df = pd.read_excel(file_path, sheet_name='E Commerce Dataset')
        except:
            # Fallback if sheet name is different
            df = pd.read_excel(file_path)

    # Clean the column names (removes spaces and makes finding 'Churn' easier)
    df.columns = df.columns.str.strip()
    
    print("Columns found:", df.columns.tolist())

    if 'Churn' not in df.columns:
        print("Error: Still can't find 'Churn'. Trying to skip a row...")
        try:
            df = pd.read_excel(file_path, sheet_name='E Comm', skiprows=1)
        except:
            df = pd.read_excel(file_path, skiprows=1)
        df.columns = df.columns.str.strip()
        print("Columns after skipping row:", df.columns.tolist())

    # Step 2: Feature Selection (Using the best Ecommerce predictors)
    features = ['Tenure', 'WarehouseToHome', 'HourSpendOnApp', 
                'NumberOfDeviceRegistered', 'SatisfactionScore', 
                'NumberOfAddress', 'Complain']
    
    # Drop rows where target is missing and fill feature nulls
    df = df.dropna(subset=['Churn'])
    X = df[features].fillna(df[features].median())
    y = df['Churn']

    # Step 3: Train
    print("Training E-Commerce Brain...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    # Step 4: Export to Phase 3 Architecture
    os.makedirs('models', exist_ok=True)
    os.makedirs('schemas', exist_ok=True)
    
    joblib.dump(model, 'models/ecommerce_model.pkl')
    
    with open('schemas/ecommerce_schema.json', 'w') as f:
        json.dump(features, f)

    print("✅ Success! E-Commerce model saved to models/ecommerce_model.pkl")

if __name__ == "__main__":
    train_ecommerce()
