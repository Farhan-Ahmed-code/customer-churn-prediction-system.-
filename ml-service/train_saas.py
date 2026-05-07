import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import joblib
import json
import os

def clean_cols(df):
    df.columns = df.columns.str.strip()
    return df

def main():
    print("Loading and Merging SaaS Data...")
    
    # 1. Base Accounts
    df = clean_cols(pd.read_csv('ravenstack_accounts.csv'))

    # 2. Target (Churn Events)
    churn_events = clean_cols(pd.read_csv('ravenstack_churn_events.csv'))
    if 'account_id' in df.columns and 'account_id' in churn_events.columns:
        df['Churn'] = df['account_id'].isin(churn_events['account_id']).astype(int)

    # 3. Support Tickets
    tickets = clean_cols(pd.read_csv('ravenstack_support_tickets.csv'))
    if 'account_id' in tickets.columns:
        ticket_counts = tickets.groupby('account_id').size().reset_index(name='ticket_count')
        df = pd.merge(df, ticket_counts, on='account_id', how='left')

    # 4. Subscriptions
    subs = clean_cols(pd.read_csv('ravenstack_subscriptions.csv'))
    subs_cols = ['account_id']
    if 'plan_tier' in subs.columns:
        subs_cols.append('plan_tier')
    if 'billing_frequency' in subs.columns:
        subs_cols.append('billing_frequency')
    if 'subscription_id' in subs.columns:
        subs_cols.append('subscription_id')
        
    if 'account_id' in subs.columns and 'account_id' in df.columns:
        df = pd.merge(df, subs[subs_cols], on='account_id', how='left')

    # 5. Feature Usage (THE BRIDGE)
    usage = clean_cols(pd.read_csv('ravenstack_feature_usage.csv'))
    if 'subscription_id' in usage.columns and 'subscription_id' in subs.columns:
        usage_with_account = pd.merge(usage, subs[['subscription_id', 'account_id']], on='subscription_id', how='inner')
        if 'usage_count' in usage_with_account.columns and 'account_id' in usage_with_account.columns:
            usage_totals = usage_with_account.groupby('account_id')['usage_count'].sum().reset_index()
            df = pd.merge(df, usage_totals, on='account_id', how='left')

    # Debug Checkpoint
    print("Columns before preprocessing:", df.columns.tolist())

    # --- Preprocessing ---
    if 'ticket_count' in df.columns:
        df['ticket_count'] = df['ticket_count'].fillna(0)
    if 'usage_count' in df.columns:
        df['usage_count'] = df['usage_count'].fillna(0)
    
    cols_to_encode = []
    if 'plan_tier' in df.columns:
        df['plan_tier'] = df['plan_tier'].fillna('Unknown')
        cols_to_encode.append('plan_tier')
    if 'billing_frequency' in df.columns:
        df['billing_frequency'] = df['billing_frequency'].fillna('Unknown')
        cols_to_encode.append('billing_frequency')

    if cols_to_encode:
        df = pd.get_dummies(df, columns=cols_to_encode, drop_first=True)

    # --- Feature Selection ---
    numeric_df = df.select_dtypes(include=['number', 'bool'])
    numeric_df = numeric_df.fillna(0)
    numeric_df = numeric_df.astype(int)
    
    # Drop the IDs and Target so the AI only looks at the features
    X = numeric_df.drop(columns=['account_id', 'subscription_id', 'Churn'], errors='ignore')
    
    if 'Churn' in df.columns:
        y = df['Churn']
    else:
        y = pd.Series([0] * len(df), name='Churn')

    # --- Training ---
    print("Training B2B SaaS Brain...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    # --- Export ---
    os.makedirs('models', exist_ok=True)
    os.makedirs('schemas', exist_ok=True)
    joblib.dump(model, 'models/saas_model.pkl')
    
    feature_names = X.columns.tolist()
    with open('schemas/saas_schema.json', 'w') as f:
        json.dump(feature_names, f)

    print("✅ Success! SaaS model saved to models/saas_model.pkl")

if __name__ == "__main__":
    main()