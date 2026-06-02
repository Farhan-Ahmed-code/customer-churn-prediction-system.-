import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import joblib
import json
import os

def main():
    # Load data
    df = pd.read_csv('data_for_predictions.csv')
    
    # Clean headers
    df.columns = df.columns.str.strip()
    
    # Target column processing
    target_col = 'churn'
    if target_col not in df.columns:
        # Fallback if it's capitalized
        if 'Churn' in df.columns:
            target_col = 'Churn'
            
    if target_col in df.columns:
        df = df.dropna(subset=[target_col])
        
        # Convert True/False or Yes/No to 1/0 if necessary
        if df[target_col].dtype == object or df[target_col].dtype == bool:
            df[target_col] = df[target_col].replace({'Yes': 1, 'No': 0, 'True': 1, 'False': 0, True: 1, False: 0}).astype(int)
    else:
        print(f"Error: Target column 'churn' not found in dataset.")
        return

    # Feature Engineering
    y = df[target_col]
    
    # Extract only numeric columns
    numeric_df = df.select_dtypes(include=[np.number])
    
    # Drop target from numeric features if it was included
    if target_col in numeric_df.columns:
        numeric_df = numeric_df.drop(columns=[target_col])
        
    # Drop any column that contains the word 'id' or 'unnamed' (like Unnamed: 0 from index)
    cols_to_drop = [col for col in numeric_df.columns if 'id' in col.lower() or 'unnamed' in col.lower()]
    X = numeric_df.drop(columns=cols_to_drop)
    
    # Fill missing numeric values with column median
    X = X.fillna(X.median())
    
    # Training
    print(f"Feature columns being used: {X.columns.tolist()}")
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    model = RandomForestClassifier(random_state=42)
    model.fit(X_train, y_train)
    
    # Export
    os.makedirs('models', exist_ok=True)
    os.makedirs('schemas', exist_ok=True)
    
    joblib.dump(model, 'models/utilities_model.pkl')
    
    feature_names = X.columns.tolist()
    with open('schemas/utilities_schema.json', 'w') as f:
        json.dump(feature_names, f)
        
    print("Model successfully saved to models/utilities_model.pkl")

if __name__ == "__main__":
    main()
