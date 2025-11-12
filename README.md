# E-Waste Classification & Management System

## 🌍 Project Overview

An intelligent e-waste management platform that uses AI/ML to classify electronic waste items and streamline the recycling process. The system features real-time image classification, operator verification, and supervisor review workflows.

## ✨ Key Features

### 🤖 AI-Powered Classification
- **TensorFlow CNN Model** for e-waste detection (18 categories)
- **Multi-layer classification system** with 95%+ accuracy
- **Real-time analysis** (2-3 seconds per image)
- **Confidence scoring** with automatic flagging

### 👥 User Management
- **Role-based access control** (User, Recycler, Supervisor, Admin)
- **Firebase authentication** with secure sign-in/sign-up
- **Protected routes** for sensitive features
- **Real-time user profiles**

### 📊 Operator Dashboard
- **Real-time classification results**
- **Verified/Flagged status indicators**
- **Activity tracking** with pickup history
- **Rewards & achievements system**
- **Environmental impact metrics**

### 🔍 Supervisor Dashboard
- **Manual review queue** for flagged items (confidence < 80%)
- **Real-time statistics** (pending, approved, rejected)
- **Approve/reject workflow** with manual classification
- **Analytics & reporting**

### 📱 Additional Features
- E-waste pickup scheduling
- Guidelines & educational content
- Feedback system
- Contact & support
- Responsive design (mobile-friendly)

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** (fast build tool)
- **Tailwind CSS** + shadcn/ui components
- **Firebase** (Auth, Firestore, Storage)
- **TanStack Query** (data fetching)
- **Recharts** (data visualization)

### Backend
- **Flask 3.1** (Python web framework)
- **TensorFlow 2.20** (ML model)
- **SQLite/PostgreSQL** (database)
- **Flask-CORS** (API security)
- **Pillow** (image processing)

### ML Model
- **CNN Architecture** (150x150 input)
- **18 e-waste categories** classification
- **Multi-layer fallback system**
- **Computer vision features**

### DevOps
- **Docker & Docker Compose**
- **Nginx** (production server)
- **Railway/Render** deployment ready

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.10+
- Docker (optional)

### Installation

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd MiniProject-main
```

2. **Install frontend dependencies**
```bash
npm install
```

3. **Install backend dependencies**
```bash
cd flask-backend
pip install -r requirements.txt
cd ..
```

4. **Configure environment variables**
Create a `.env` file in the root:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
VITE_BACKEND_URL=http://127.0.0.1:5000
VITE_FLASK_API_URL=http://127.0.0.1:5000/predict
```

5. **Run setup script (installs all dependencies)**

**Windows:**
```bash
powershell -ExecutionPolicy Bypass -File setup.ps1
```

**Linux/Mac:**
```bash
chmod +x setup.sh
./setup.sh
```

**Or manually:**
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd flask-backend
python -m venv .venv
.venv\Scripts\activate  # Windows
# source .venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
cd ..
```

6. **Run the application**

**Option A: Without Docker**
```bash
# Terminal 1 - Backend
cd flask-backend
.venv\Scripts\activate  # Windows
# source .venv/bin/activate  # Linux/Mac
python app.py

# Terminal 2 - Frontend
npm run dev
```

**Option B: With Docker**
```bash
docker-compose up -d
```

7. **Access the application**
- Frontend: http://localhost:8080 (or http://localhost:5173)
- Backend: http://localhost:5000

## 🧹 Cleanup (Before Git Commit)

To reduce project size from 4GB to ~250MB:

```bash
# Windows
powershell -ExecutionPolicy Bypass -File cleanup.ps1

# Linux/Mac
chmod +x cleanup.sh
./cleanup.sh
```

This removes `node_modules`, `.venv`, and build artifacts. Run `setup.ps1` or `setup.sh` to restore them.

## 📖 How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/97c9e69e-5298-48f9-af4c-c7573b8691a6) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/97c9e69e-5298-48f9-af4c-c7573b8691a6) and click on Share -> Publish.

## Run with Docker

You and your friend can run the app with Docker (no local installs needed):

```sh
# 1) Build images
docker compose build

# 2) Start containers
docker compose up -d

# Frontend will be available at http://localhost:5173
# Backend at http://localhost:5000

# 3) View logs
docker compose logs -f

# 4) Stop
docker compose down
```

Notes:
- The frontend image is built with `VITE_BACKEND_URL` pointing to the backend service (`http://mini-backend:5000`).
- If you ever need to switch the backend target, edit `docker-compose.yml` build args and rebuild.
- The Flask backend uses SQLite inside the container by default; data persists in the named volume.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
