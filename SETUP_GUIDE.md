# 🚀 Complete Project Setup Guide

## 📋 Prerequisites

- **Python 3.13.2** - [Download here](https://www.python.org/downloads/)
- **Node.js (Latest LTS)** - [Download here](https://nodejs.org/)
- **Git** (optional) - [Download here](https://git-scm.com/)

## 🔧 Installation Steps

### Step 1: Clone/Extract Project

```bash
# If using git
git clone <repository-url>
cd MiniProject-main

# If using zip file
unzip MiniProject-main.zip
cd MiniProject-main
```

### Step 2: Frontend Setup

```bash
# Install dependencies
npm install

# Create .env file (see Firebase Setup below)
# Then start development server
npm run dev
```

**Frontend will run on:** http://localhost:8080

### Step 3: Backend Setup

```bash
# Navigate to backend directory
cd flask-backend

# Install Python dependencies
pip install -r requirements.txt

# Ensure serviceAccountKey.json is in this directory
# Then start backend server
python app.py
```

**Backend will run on:** http://127.0.0.1:5000

---

## 🔥 Firebase Setup (REQUIRED)

### Step 1: Create `.env` File

Create a `.env` file in the **project root** directory:

```env
VITE_FIREBASE_API_KEY="AIzaSyCGja8I1dDxmeat_jM5mGeshwkCiJMfmns"
VITE_FIREBASE_AUTH_DOMAIN="recircuit-96f4e.firebaseapp.com"
VITE_FIREBASE_PROJECT_ID="recircuit-96f4e"
VITE_FIREBASE_STORAGE_BUCKET="recircuit-96f4e.firebasestorage.app"
VITE_FIREBASE_MESSAGING_SENDER_ID="389721711450"
VITE_FIREBASE_APP_ID="1:389721711450:web:27dddda87b89558ad88963"
VITE_FIREBASE_MEASUREMENT_ID="G-KP1T2H74M1"

# Backend Configuration
VITE_BACKEND_URL="http://127.0.0.1:5000"
VITE_FLASK_API_URL="http://127.0.0.1:5000/predict"
```

### Step 2: Backend Firebase Service Account

**Place `serviceAccountKey.json` in `flask-backend/` directory:**

```
flask-backend/
  └── serviceAccountKey.json
```

⚠️ **Important:** This file contains sensitive credentials. Get it from the project owner.

---

## 🎯 Running the Application

### Terminal 1: Backend
```bash
cd flask-backend
python app.py
```

**Wait for:** `Running on http://127.0.0.1:5000`

### Terminal 2: Frontend
```bash
npm run dev
```

**Wait for:** `Local: http://localhost:8080/`

### Step 3: Access Application

1. Open browser: http://localhost:8080
2. Navigate to **Schedule Pickup** page
3. Upload an image to test e-waste classification

---

## 📁 Project Structure

```
MiniProject-main/
├── .env                          # Firebase config (create this)
├── package.json                  # Frontend dependencies
├── flask-backend/
│   ├── app.py                   # Main backend with ML model
│   ├── app_mock.py              # Mock backend (optional)
│   ├── e-waste-model.h5        # Trained TensorFlow model
│   ├── labels.txt               # Classification labels
│   ├── requirements.txt         # Python dependencies
│   └── serviceAccountKey.json  # Firebase service account (required)
├── src/
│   ├── components/
│   │   └── EwasteImageUploader.tsx
│   ├── pages/
│   │   └── Pickup.tsx
│   ├── firebase.ts             # Firebase initialization
│   └── lib/
│       └── api.ts              # API communication
└── SETUP_GUIDE.md              # This file
```

---

## ✅ Verification Checklist

- [ ] Python 3.13.2 installed
- [ ] Node.js installed
- [ ] Dependencies installed (`npm install` and `pip install -r requirements.txt`)
- [ ] `.env` file created with Firebase credentials
- [ ] `serviceAccountKey.json` placed in `flask-backend/`
- [ ] Backend running on port 5000
- [ ] Frontend running on port 8080
- [ ] Can access http://localhost:8080
- [ ] Firebase authentication working
- [ ] Image upload and prediction working

---

## 🔍 Troubleshooting

### Backend Issues

**Problem:** `ModuleNotFoundError: No module named 'tensorflow'`
```bash
pip install -r requirements.txt
```

**Problem:** `Port 5000 already in use`
```bash
# Change port in flask-backend/app.py
app.run(debug=True, host='0.0.0.0', port=5001)  # Use different port
```

### Frontend Issues

**Problem:** `Firebase: Error (auth/invalid-api-key)`
- Check `.env` file exists and has correct Firebase credentials
- Restart dev server after creating `.env` file

**Problem:** `Cannot find module 'firebase'`
```bash
npm install
```

### Firebase Issues

**Problem:** `Firestore permission denied`
- Check Firebase security rules in [Firebase Console](https://console.firebase.google.com/project/recircuit-96f4e)

**Problem:** Backend can't access Firestore
- Ensure `serviceAccountKey.json` is in `flask-backend/` directory

---

## 🎓 Features

- **Zero-Error Prediction System**: Multi-layer validation
- **Real-time Image Classification**: Upload and get instant results
- **Device-Specific Detection**: 12 different e-waste categories
- **Firebase Integration**: Authentication and Firestore database
- **Fallback Mechanisms**: Robust error handling

---

## 📚 Additional Resources

- **Firebase Console**: https://console.firebase.google.com/project/recircuit-96f4e
- **Firebase Setup Guide**: See `FIREBASE_SETUP.md`
- **Project Documentation**: See `README.md`

---

## ⚠️ Security Notes

1. **Never commit `.env` files** to version control
2. **Don't share `serviceAccountKey.json`** publicly
3. **Use Firebase security rules** to restrict database access
4. **Regenerate keys** if accidentally exposed

---

**Need Help?** Contact the project owner or check the troubleshooting section above.





