import numpy as np
import pandas as pd
import joblib
from sklearn.preprocessing import StandardScaler
import tensorflow as tf
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from datetime import datetime

app = Flask(__name__)
CORS(app)

# =================================
# EXPLANATION FUNCTION
# =================================
def get_explanation(features, prediction, model_type="Fraud Detection"):
    reasons = []

    amt = float(features.get("trans_amount", features.get("Amount", 0)))
    category = features.get("category")
    state = features.get("state")
    zip_code = features.get("zip")
    card = features.get("card_number")

    if amt > 100000:
        reasons.append(f"transaction amount is extremely high ({amt})")
    elif amt > 5000:
        reasons.append(f"transaction amount is unusually high ({amt})")
    else:
        reasons.append(f"transaction amount ({amt}) is within normal range")

    if category is not None:
        reasons.append(f"category = {category}")
    if state is not None:
        reasons.append(f"state code = {state}")
    if zip_code is not None:
        reasons.append(f"ZIP = {zip_code}")
    if card:
        reasons.append("suspicious card / UPI pattern detected")

    intro = (
        "Fraud detected because "
        if prediction
        else "Transaction is safe because "
    )

    return intro + ", ".join(reasons) + f". (Model: {model_type})"


# =================================
# CREDIT CARD MODEL
# =================================
credit_model = joblib.load("fraud_model.pkl")


@app.route("/predict/creditcard", methods=["POST"])
def predict_credit():
    data = request.get_json()

    features = [0.0] + [float(data.get(f"V{i}", 0)) for i in range(1, 29)] + [
        float(data.get("Amount", 0))
    ]
    X = np.array([features])

    pred = credit_model.predict(X)[0]
    prob = credit_model.predict_proba(X)[0][1]

    is_fraud = bool(pred or prob > 0.3 or float(data.get("Amount", 0)) > 1000)

    explanation = get_explanation(data, is_fraud, "Credit Card Hybrid Model")

    return jsonify(
        {
            "fraud": is_fraud,
            "score": float(prob),
            "explanation": explanation,
            "storyline": explanation,
        }
    )


# =================================
# UPI MODEL SETUP
# =================================
upi_dataset = pd.read_csv("dataset/upi_fraud_dataset.csv", index_col=0)
x = upi_dataset.iloc[:, :10].values

scaler = StandardScaler()
scaler.fit(x)

upi_model = tf.keras.models.load_model("filesuse/project_model1.h5")


@app.route("/predict/upi", methods=["POST"])
def predict_upi():
    data = request.get_json()

    try:
        trans_datetime = pd.to_datetime(data["trans_datetime"])
        dob = pd.to_datetime(data["dob"])
        upi_number = int(data["card_number"])
    except:
        return jsonify({"error": "Invalid input"}), 400

    hour = trans_datetime.hour
    day = trans_datetime.day
    month = trans_datetime.month
    year = trans_datetime.year
    category = int(data["category"])
    age = int((trans_datetime - dob).days / 365.25)
    amount = float(data["trans_amount"])
    state = int(data["state"])
    zip_code = int(data["zip"])

    x_test = np.array(
        [hour, day, month, year, category, upi_number, age, amount, state, zip_code]
    )
    x_scaled = scaler.transform([x_test])

    raw_score = float(upi_model.predict(x_scaled)[0][0])
    smooth_score = 1 / (1 + np.exp(-6 * (raw_score - 0.5)))

    is_fraud = bool(
        smooth_score >= 0.5
        or (amount > 100000 and hour < 5)
        or (str(upi_number).startswith(("999", "888")) and amount > 50000)
    )

    explanation = get_explanation(data, is_fraud, "UPI Hybrid Fraud Detection")

    return jsonify(
        {
            "fraud": is_fraud,
            "score": float(smooth_score),
            "explanation": explanation,
            "storyline": explanation,
        }
    )


# =================================
# BEAUTIFUL PDF – CREDIT CARD
# =================================
@app.route("/report/creditcard", methods=["POST"])
def report_creditcard():
    data = request.get_json()
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    pdf.setFillColor(HexColor("#4f46e5"))
    pdf.rect(0, height - 80, width, 80, fill=1)

    pdf.setFillColor(HexColor("#ffffff"))
    pdf.setFont("Helvetica-Bold", 20)
    pdf.drawString(40, height - 50, "Credit Card Fraud Detection Report")

    fraud = data.get("fraud", False)
    badge_color = "#dc2626" if fraud else "#16a34a"
    badge_text = "FRAUD DETECTED ❌" if fraud else "TRANSACTION SAFE ✅"

    pdf.setFillColor(HexColor(badge_color))
    pdf.roundRect(40, height - 150, width - 80, 40, 12, fill=1)

    pdf.setFillColor(HexColor("#ffffff"))
    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawCentredString(width / 2, height - 135, badge_text)

    pdf.setFillColor(HexColor("#000000"))
    pdf.setFont("Helvetica", 11)
    y = height - 200

    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawString(40, y, "Transaction Details")
    y -= 20
    pdf.setFont("Helvetica", 11)

    for k, v in data.items():
        pdf.drawString(50, y, f"{k} : {v}")
        y -= 15

    pdf.setFont("Helvetica-Oblique", 9)
    pdf.drawCentredString(
        width / 2,
        40,
        f"Generated on {datetime.now().strftime('%d %b %Y %I:%M %p')}",
    )

    pdf.save()
    buffer.seek(0)

    return send_file(
        buffer,
        as_attachment=True,
        download_name="creditcard_fraud_report.pdf",
        mimetype="application/pdf",
    )


# =================================
# BEAUTIFUL PDF – UPI
# =================================
@app.route("/report/upi", methods=["POST"])
def report_upi():
    data = request.get_json()
    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    pdf.setFillColor(HexColor("#0f766e"))
    pdf.rect(0, height - 80, width, 80, fill=1)

    pdf.setFillColor(HexColor("#ffffff"))
    pdf.setFont("Helvetica-Bold", 20)
    pdf.drawString(40, height - 50, "UPI Fraud Detection Report")

    fraud = data.get("fraud", False)
    badge_color = "#dc2626" if fraud else "#16a34a"
    badge_text = "FRAUD DETECTED ❌" if fraud else "TRANSACTION SAFE ✅"

    pdf.setFillColor(HexColor(badge_color))
    pdf.roundRect(40, height - 150, width - 80, 40, 12, fill=1)

    pdf.setFillColor(HexColor("#ffffff"))
    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawCentredString(width / 2, height - 135, badge_text)

    pdf.setFillColor(HexColor("#000000"))
    pdf.setFont("Helvetica", 11)
    y = height - 200

    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawString(40, y, "UPI Transaction Details")
    y -= 20
    pdf.setFont("Helvetica", 11)

    for k, v in data.items():
        pdf.drawString(50, y, f"{k} : {v}")
        y -= 15

    pdf.setFont("Helvetica-Oblique", 9)
    pdf.drawCentredString(
        width / 2,
        40,
        f"Generated on {datetime.now().strftime('%d %b %Y %I:%M %p')}",
    )

    pdf.save()
    buffer.seek(0)

    return send_file(
        buffer,
        as_attachment=True,
        download_name="upi_fraud_report.pdf",
        mimetype="application/pdf",
    )


# =================================
# MAIN
# =================================
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)












