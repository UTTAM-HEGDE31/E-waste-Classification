# 🔥 Firebase Setup Instructions

## ⚠️ IMPORTANT SECURITY NOTE

**Your API keys have been shared in this conversation.** For security:
1. **Regenerate your Firebase API keys** if this project will be public
2. **Don't commit `.env` files** to version control
3. **Use environment variables** for all sensitive data

## 📋 Setup Steps

### Step 1: Create `.env` File

Create a `.env` file in the **project root** directory with these values:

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

### Step 2: Backend Firebase Setup

**Place `serviceAccountKey.json` in `flask-backend/` directory:**

```bash
flask-backend/
  └── serviceAccountKey.json  # Your Firebase service account key
```

**⚠️ IMPORTANT:** This file contains sensitive credentials. **DO NOT** share it publicly or commit it to git.

### Step 3: Verify Firebase Connection

1. **Start the frontend:**
   ```bash
   npm run dev
   ```

2. **Test Firebase authentication:**
   - Go to http://localhost:8080
   - Try signing up/logging in
   - Check browser console for Firebase errors

3. **Check Firestore database:**
   - Go to Firebase Console: https://console.firebase.google.com/
   - Select project: `recircuit-96f4e`
   - Check Firestore database is accessible

## 🔧 Troubleshooting

### Issue: "Firebase: Error (auth/invalid-api-key)"
**Solution:** Check that `.env` file is in project root and values are correct

### Issue: "Firestore permission denied"
**Solution:** Check Firebase security rules in Firebase Console

### Issue: Backend can't access Firestore
**Solution:** Ensure `serviceAccountKey.json` is in `flask-backend/` directory

## 📁 Required Files Structure

```
project-root/
├── .env                    # Frontend Firebase config (create this)
├── flask-backend/
│   └── serviceAccountKey.json  # Backend Firebase credentials
└── src/
    └── firebase.ts        # Firebase initialization
```

## ✅ Checklist

- [ ] Created `.env` file with Firebase credentials
- [ ] Placed `serviceAccountKey.json` in `flask-backend/`
- [ ] Installed dependencies: `npm install`
- [ ] Tested Firebase authentication
- [ ] Verified Firestore database access

## 🔐 Security Best Practices

1. **Never commit `.env` files**
2. **Don't share `serviceAccountKey.json` publicly**
3. **Use Firebase security rules** to restrict database access
4. **Regenerate keys** if accidentally exposed

---

**Firebase Console:** https://console.firebase.google.com/project/recircuit-96f4e

