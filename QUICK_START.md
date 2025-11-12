# Quick Start Guide

## 🚀 First Time Setup

### Step 1: Install Dependencies
```bash
# Windows
powershell -ExecutionPolicy Bypass -File setup.ps1

# Linux/Mac
chmod +x setup.sh && ./setup.sh
```

### Step 2: Configure Environment
Create `.env` file in root with your Firebase credentials:
```env
VITE_FIREBASE_API_KEY=your_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
VITE_BACKEND_URL=http://127.0.0.1:5000
VITE_FLASK_API_URL=http://127.0.0.1:5000/predict
```

### Step 3: Run the App
```bash
# Terminal 1 - Backend
cd flask-backend
.venv\Scripts\activate  # Windows
python app.py

# Terminal 2 - Frontend  
npm run dev
```

### Step 4: Access
Open http://localhost:8080 in your browser

---

## 🔄 Daily Development

### Start Backend
```bash
cd flask-backend
.venv\Scripts\activate  # Windows (or source .venv/bin/activate for Linux/Mac)
python app.py
```

### Start Frontend
```bash
npm run dev
```

---

## 🧹 Before Git Commit

### Cleanup (Reduce 4GB → 250MB)
```bash
# Windows
powershell -ExecutionPolicy Bypass -File cleanup.ps1

# Linux/Mac
./cleanup.sh
```

### After Pulling from Git
```bash
# Windows
powershell -ExecutionPolicy Bypass -File setup.ps1

# Linux/Mac
./setup.sh
```

---

## 🐛 Troubleshooting

### "Module not found" error
```bash
npm install  # Frontend
cd flask-backend && pip install -r requirements.txt  # Backend
```

### "Firebase not configured"
Check your `.env` file has all Firebase credentials

### "Port already in use"
Kill the process using the port:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:5000 | xargs kill -9
```

### Backend won't start
```bash
cd flask-backend
.venv\Scripts\activate
pip install --upgrade -r requirements.txt
python app.py
```

---

## 📦 Project Structure

```
MiniProject-main/
├── src/                    # Frontend React code
├── flask-backend/          # Backend Flask API
│   ├── app.py             # Main backend file
│   ├── e-waste-model.h5   # ML model (218MB)
│   └── requirements.txt   # Python dependencies
├── .env                   # Environment variables (create this)
├── setup.ps1              # Setup script (Windows)
├── setup.sh               # Setup script (Linux/Mac)
├── cleanup.ps1            # Cleanup script (Windows)
└── cleanup.sh             # Cleanup script (Linux/Mac)
```

---

## ✅ Checklist

- [ ] Ran setup script
- [ ] Created `.env` file
- [ ] Backend running on port 5000
- [ ] Frontend running on port 8080
- [ ] Can sign in/sign up
- [ ] Can upload images
- [ ] Classification works
- [ ] Supervisor dashboard accessible

---

## 🎯 Quick Commands

```bash
# Full setup
powershell -ExecutionPolicy Bypass -File setup.ps1

# Start backend
cd flask-backend && .venv\Scripts\activate && python app.py

# Start frontend
npm run dev

# Cleanup before commit
powershell -ExecutionPolicy Bypass -File cleanup.ps1

# Build for production
npm run build
```
