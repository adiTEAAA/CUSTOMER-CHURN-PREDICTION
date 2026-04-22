# Project Modernization: Customer Churn Prediction Platform

I have successfully transformed the **Customer Churn Prediction** project into a premium, enterprise-ready web application.

## Key Enhancements

### 1. Robust Machine Learning Pipeline
I created [train_model.py](file:///c:/Users/aditi/OneDrive/Desktop/CUSTOMER%20CHURN%20PREDICTION/train_model.py) which handles:
- **Consistent Preprocessing**: Ensures feature engineering in training matches the production inference.
- **Improved Model**: Uses Random Forest for high-accuracy predictions.
- **Exporting Metadata**: Saves feature names automatically to prevent schema mismatch.

### 2. Professional Flask Backend
The [app.py](file:///c:/Users/aditi/OneDrive/Desktop/CUSTOMER%20CHURN%20PREDICTION/app.py) was rewritten to provide:
- **Scalable Endpoints**: Efficiently handles prediction requests.
- **Business Intelligence API**: Calculates real-time analytics from the source dataset for the dashboard.

### 3. Premium UI/UX Design
I built a completely custom frontend featuring:
- **Glassmorphism Aesthetic**: A modern dark-mode design with vibrant accents.
- **Interactive Analytics**: Dashboard powered by Chart.js showing churn trends by contract type and tenure.
- **Live Risk Meter**: Real-time visualization of churn probability for individual customers.
- **Key Driver Analysis**: Automated extraction of top churn predictors from the model.

### 4. Key Driver Analysis
The analytics dashboard now includes a **Key Driving Factors** chart. This uses the model's internal feature importance weights to tell you exactly which customer behaviors (like contract type or monthly charges) are most responsible for churn.

---

## Getting Started

To launch your new platform, follow these steps:

1.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

2.  **Train the Model**:
    (This ensures the `.pkl` files are updated with the latest data)
    ```bash
    python train_model.py
    ```

3.  **Run the Application**:
    ```bash
    python app.py
    ```
    Access the dashboard at `http://127.0.0.1:5000`.

---

## Project Structure
- `templates/index.html`: Dashboard Structure.
- `static/css/style.css`: Design System.
- `static/js/main.js`: Interaction Logic.
- `train_model.py`: Training Script.
- `Telco-Customer-Churn.csv`: Source Data.
