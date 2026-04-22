import pandas as pd
import pickle
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score, roc_auc_score
import os

def train_and_save_model(data_path="Telco-Customer-Churn.csv"):
    print("Loading dataset...")
    if not os.path.exists(data_path):
        print(f"Error: {data_path} not found.")
        return

    df = pd.read_csv(data_path)
    
    # Preprocessing
    print("Preprocessing data...")
    # Convert TotalCharges to numeric, handling empty strings
    df['TotalCharges'] = pd.to_numeric(df['TotalCharges'], errors='coerce')
    df = df.dropna()
    
    # Drop CustomerID as it's not a feature
    if 'customerID' in df.columns:
        df = df.drop('customerID', axis=1)
    
    # Encode target variable
    df['Churn'] = df['Churn'].map({'Yes': 1, 'No': 0})
    
    # Feature Engineering (Optional but good for analytics)
    df['AvgMonthlySpend'] = df['TotalCharges'] / (df['tenure'] + 1)
    
    # One-hot encoding for categorical variables
    df_encoded = pd.get_dummies(df, drop_first=True)
    
    # Split features and target
    X = df_encoded.drop('Churn', axis=1)
    y = df_encoded['Churn']
    
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42
    )
    
    # Train model
    print("Training Random Forest model...")
    rf = RandomForestClassifier(n_estimators=100, random_state=42)
    rf.fit(X_train, y_train)
    
    # Evaluation
    y_pred = rf.predict(X_test)
    print("\nModel Evaluation:")
    print(f"Accuracy: {accuracy_score(y_test, y_pred):.4f}")
    print(f"ROC-AUC: {roc_auc_score(y_test, y_pred):.4f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))
    
    # Save model and feature columns
    print("\nSaving model and metadata...")
    with open("churn_model.pkl", "wb") as f:
        pickle.dump(rf, f)
    with open("model_columns.pkl", "wb") as f:
        pickle.dump(X.columns.tolist(), f)
    
    print("Done! Files saved: churn_model.pkl, model_columns.pkl")

if __name__ == "__main__":
    train_and_save_model()
