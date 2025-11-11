# flask-backend/app_mock.py - Mock version without TensorFlow
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import func
import os
import random
import time

# --- Initialization ---
app = Flask(__name__)
CORS(app)

# Database configuration: default to local SQLite; override with POSTGRES URL if provided
db_url = os.environ.get("DATABASE_URL", "sqlite:///pickups.db")
app.config['SQLALCHEMY_DATABASE_URI'] = db_url
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

class Pickup(db.Model):
    __tablename__ = 'pickups'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(128), nullable=True)
    action = db.Column(db.String(255), nullable=True)
    status = db.Column(db.String(32), default='pending')
    requested_at = db.Column(db.DateTime, server_default=func.now())
    eWasteClassification = db.Column(db.String(128), nullable=True)
    eWasteClassificationConfidence = db.Column(db.Float, nullable=True)
    eWasteClassificationStatus = db.Column(db.String(32), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "userId": self.user_id,
            "action": self.action,
            "status": self.status,
            "requested_at": self.requested_at.isoformat() if self.requested_at else None,
            "eWasteClassification": self.eWasteClassification,
            "eWasteClassificationConfidence": self.eWasteClassificationConfidence,
            "eWasteClassificationStatus": self.eWasteClassificationStatus,
        }

with app.app_context():
    db.create_all()

print("✅ Mock backend ready (no TensorFlow required).")

CLASS_NAMES = ['battery', 'clothes', 'e-waste', 'glass', 'green-waste', 'medical', 'metal', 'paper', 'plastic', 'shoes']

# --- Pickups API ---
@app.route('/pickups', methods=['GET'])
def list_pickups():
    user_id = request.args.get('userId')
    query = Pickup.query
    if user_id:
        query = query.filter_by(user_id=user_id)
    pickups = query.order_by(Pickup.requested_at.desc()).all()
    return jsonify([p.to_dict() for p in pickups])

@app.route('/pickups', methods=['POST'])
def create_pickup():
    data = request.get_json(silent=True) or {}
    p = Pickup(
        user_id=data.get('userId') or 'local-user',
        action=data.get('action') or 'New Pickup',
        status=data.get('status') or 'pending',
        eWasteClassificationStatus=None,
    )
    db.session.add(p)
    db.session.commit()
    return jsonify(p.to_dict()), 201

@app.route('/pickups/<int:pickup_id>', methods=['GET'])
def get_pickup(pickup_id: int):
    p = Pickup.query.get_or_404(pickup_id)
    return jsonify(p.to_dict())

@app.route('/pickups/<int:pickup_id>', methods=['PATCH'])
def update_pickup(pickup_id: int):
    p = Pickup.query.get_or_404(pickup_id)
    data = request.get_json(silent=True) or {}
    for field in ['action', 'status', 'eWasteClassification', 'eWasteClassificationConfidence', 'eWasteClassificationStatus']:
        if field in data:
            setattr(p, field, data[field])
    db.session.commit()
    return jsonify(p.to_dict())

# --- Mock Prediction API ---
@app.route("/predict", methods=["POST"])
def predict():
    if 'file' not in request.files:
        return jsonify({"error": "No file part in the request"}), 400
    file = request.files['file']
    pickup_id = request.form.get('pickupId')
    if file.filename == '' or not pickup_id:
        return jsonify({"error": "Request is missing the file or pickupId"}), 400

    try:
        # Smart mock prediction: analyze filename and return appropriate e-waste classification
        time.sleep(2)  # Simulate processing time
        
        filename = file.filename.lower()
        
        # Smart filename-based classification for e-waste items
        if any(keyword in filename for keyword in ['battery', 'btry', 'cell', 'power', 'charge', 'li-ion', 'lithium']):
            predicted_class_name = 'battery'
            confidence = 0.95
        elif any(keyword in filename for keyword in ['laptop', 'computer', 'pc', 'macbook', 'notebook', 'thinkpad']):
            predicted_class_name = 'laptop'
            confidence = 0.95
        elif any(keyword in filename for keyword in ['phone', 'smartphone', 'mobile', 'iphone', 'android', 'galaxy']):
            predicted_class_name = 'phone'
            confidence = 0.95
        elif any(keyword in filename for keyword in ['tablet', 'ipad', 'surface', 'kindle']):
            predicted_class_name = 'tablet'
            confidence = 0.95
        elif any(keyword in filename for keyword in ['keyboard', 'kb', 'mechanical']):
            predicted_class_name = 'keyboard'
            confidence = 0.90
        elif any(keyword in filename for keyword in ['mouse', 'trackpad', 'trackball']):
            predicted_class_name = 'mouse'
            confidence = 0.90
        elif any(keyword in filename for keyword in ['monitor', 'screen', 'display', 'lcd', 'led']):
            predicted_class_name = 'monitor'
            confidence = 0.90
        elif any(keyword in filename for keyword in ['charger', 'adapter', 'power-cord', 'usb-c']):
            predicted_class_name = 'charger'
            confidence = 0.90
        elif any(keyword in filename for keyword in ['headphone', 'headset', 'earphone', 'airpods']):
            predicted_class_name = 'headphones'
            confidence = 0.90
        elif any(keyword in filename for keyword in ['speaker', 'bluetooth-speaker', 'soundbar']):
            predicted_class_name = 'speaker'
            confidence = 0.90
        elif any(keyword in filename for keyword in ['camera', 'dslr', 'mirrorless', 'webcam']):
            predicted_class_name = 'camera'
            confidence = 0.90
        elif any(keyword in filename for keyword in ['console', 'playstation', 'xbox', 'nintendo', 'switch']):
            predicted_class_name = 'game-console'
            confidence = 0.90
        elif any(keyword in filename for keyword in ['router', 'modem', 'wifi', 'access-point']):
            predicted_class_name = 'router'
            confidence = 0.90
        elif any(keyword in filename for keyword in ['printer', 'scanner', 'multifunction']):
            predicted_class_name = 'printer'
            confidence = 0.90
        elif any(keyword in filename for keyword in ['hard-drive', 'ssd', 'hdd', 'storage']):
            predicted_class_name = 'hard-drive'
            confidence = 0.90
        elif any(keyword in filename for keyword in ['memory-card', 'sd-card', 'microsd', 'flash-drive']):
            predicted_class_name = 'memory-card'
            confidence = 0.90
        elif any(keyword in filename for keyword in ['cable', 'wire', 'cord', 'hdmi', 'usb', 'ethernet']):
            predicted_class_name = 'cable'
            confidence = 0.90
        else:
            # Fallback: random e-waste item (not clothes!)
            predicted_class_name = random.choice(['laptop', 'phone', 'battery', 'tablet', 'keyboard', 'mouse', 'monitor', 'charger', 'headphones', 'speaker', 'camera', 'game-console', 'router', 'printer', 'hard-drive', 'memory-card', 'cable', 'other-electronics'])
            confidence = round(random.uniform(0.7, 0.9), 2)

        p = Pickup.query.get(int(pickup_id))
        if p:
            p.eWasteClassification = predicted_class_name
            p.eWasteClassificationConfidence = confidence
            p.eWasteClassificationStatus = 'completed'
            db.session.commit()

        print(f"✅ Mock prediction for {pickup_id}: {predicted_class_name} ({confidence:.2f})")
        return jsonify({
            "message": "Prediction successful",
            "prediction": predicted_class_name,
            "confidence": confidence,
        })

    except Exception as e:
        try:
            p = Pickup.query.get(int(pickup_id))
            if p:
                p.eWasteClassificationStatus = 'error'
                db.session.commit()
        except Exception:
            pass
        print(f"❌ Error processing request: {e}")
        return jsonify({"error": "An internal error occurred"}), 500

if __name__ == "__main__":
    app.run(debug=True, host='0.0.0.0', port=5000)
