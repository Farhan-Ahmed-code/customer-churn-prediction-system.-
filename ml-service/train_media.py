import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import joblib
import json
import os

def main():
    # Load data
    df = pd.read_csv('netflix_customer_churn.csv')
    
    # Clean headers
    df.columns = df.columns.str.strip()
    
    # Target column processing
    if 'churned' in df.columns:
        df = df.dropna(subset=['churned'])
        
        # Convert True/False or Yes/No to 1/0 if necessary
        if df['churned'].dtype == object or df['churned'].dtype == bool:
            df['churned'] = df['churned'].replace({'Yes': 1, 'No': 0, 'True': 1, 'False': 0, True: 1, False: 0}).astype(int)
    else:
        print("Error: Target column 'churned' not found in dataset.")
        return

    # Feature Engineering
    y = df['churned']
    
    # Extract only numeric columns
    numeric_df = df.select_dtypes(include=[np.number])
    
    # Drop target from numeric features if it was included
    if 'churned' in numeric_df.columns:
        numeric_df = numeric_df.drop(columns=['churned'])
        
    # Drop any column that contains the word 'id'
    cols_to_drop = [col for col in numeric_df.columns if 'id' in col.lower()]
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
    
    joblib.dump(model, 'models/media_model.pkl')
    
    feature_names = X.columns.tolist()
    with open('schemas/media_schema.json', 'w') as f:
        json.dump(feature_names, f)
        
    print("Model successfully saved to models/media_model.pkl")

if __name__ == "__main__":
    main()
