from flask import Flask, render_template, request, jsonify
import pandas as pd
import pickle
import os

app = Flask(__name__)

# Constants
MODEL_PATH = "churn_model.pkl"
COLUMNS_PATH = "model_columns.pkl"
DATA_PATH = "Telco-Customer-Churn.csv"

# Global Variables for Model
model = None
model_columns = None

def load_resources():
    global model, model_columns
    if os.path.exists(MODEL_PATH) and os.path.exists(COLUMNS_PATH):
        with open(MODEL_PATH, "rb") as f:
            model = pickle.load(f)
        with open(COLUMNS_PATH, "rb") as f:
            model_columns = pickle.load(f)
        return True
    return False

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/predict", methods=["POST"])
def predict():
    if model is None or model_columns is None:
        if not load_resources():
            return jsonify({"error": "Model not trained yet."}), 500
    
    data = request.json
    
    # Create input dictionary with default 0s for all model columns
    input_dict = {col: 0 for col in model_columns}
    
    # Mapping simple inputs to dummy columns
    # Numerical
    input_dict["tenure"] = float(data.get("tenure", 0))
    input_dict["MonthlyCharges"] = float(data.get("MonthlyCharges", 0))
    input_dict["TotalCharges"] = float(data.get("TotalCharges", 0))
    
    # Categorical logic (simplified for the common ones)
    for key, value in data.items():
        if key in ["tenure", "MonthlyCharges", "TotalCharges"]:
            continue
        
        # Check if dummy exists
        dummy_col = f"{key}_{value}"
        if dummy_col in input_dict:
            input_dict[dummy_col] = 1
            
    input_df = pd.DataFrame([input_dict])
    input_df = input_df[model_columns]
    
    prediction = int(model.predict(input_df)[0])
    probability = float(model.predict_proba(input_df)[0][1])
    
    return jsonify({
        "churn": prediction,
        "probability": probability,
        "message": "High Churn Risk" if prediction == 1 else "Low Churn Risk"
    })

@app.route("/analytics", methods=["GET"])
def analytics():
    if not os.path.exists(DATA_PATH):
        return jsonify({"error": "Data file not found"}), 404
        
    df = pd.read_csv(DATA_PATH)
    total_customers = len(df)
    churn_count = len(df[df["Churn"] == "Yes"])
    
    # Quick Summary Stats
    summary = {
        "total_customers": total_customers,
        "churn_rate": (churn_count / total_customers) * 100,
        "avg_tenure": df["tenure"].mean(),
        "avg_charges": pd.to_numeric(df["MonthlyCharges"], errors="coerce").mean()
    }
    
    # Churn by Contract Type
    contract_churn = df.groupby(["Contract", "Churn"]).size().unstack().fillna(0).to_dict("index")
    
    # Tenure Distribution for Churners
    tenure_data = df[df["Churn"] == "Yes"]["tenure"].value_counts().sort_index().tail(10).to_dict()
    
    # Feature Importance (if model is loaded)
    importance_data = {}
    if model is not None and model_columns is not None:
        importances = model.feature_importances_
        feat_importances = pd.Series(importances, index=model_columns)
        importance_data = feat_importances.sort_values(ascending=False).head(10).to_dict()
    
    return jsonify({
        "summary": summary,
        "contract_churn": contract_churn,
        "tenure_data": tenure_data,
        "importance": importance_data
    })

if __name__ == "__main__":
    load_resources()
    app.run(debug=True, port=5000)