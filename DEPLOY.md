# Quick Deploy Guide - Render (5 minutes)

## Step 1: Push to GitHub (if not already)
```bash
git add .
git commit -m "Ready for deployment"
git push
```

## Step 2: Deploy Backend (2 minutes)

1. Go to https://render.com and sign up/login
2. Click "New +" → "Web Service"
3. Connect your GitHub repo
4. Fill in:
   - **Name**: `ewaste-backend` (or any name)
   - **Root Directory**: `flask-backend`
   - **Environment**: `Docker`
   - **Instance Type**: `Free`
5. Click "Create Web Service"
6. **COPY THE URL** (e.g., `https://ewaste-backend.onrender.com`)

## Step 3: Deploy Frontend (2 minutes)

1. Click "New +" → "Web Service" again
2. Select same GitHub repo
3. Fill in:
   - **Name**: `ewaste-frontend` (or any name)
   - **Root Directory**: Leave empty (root)
   - **Environment**: `Docker`
   - **Instance Type**: `Free`
4. **IMPORTANT**: Add Environment Variable:
   - Key: `VITE_BACKEND_URL`
   - Value: `https://ewaste-backend.onrender.com` (your backend URL from Step 2)
5. Click "Create Web Service"

## Step 4: Done! 🎉

Your app will be live at: `https://ewaste-frontend.onrender.com`

**Note**: First load takes 50 seconds (free tier spins down when idle). After that it's fast.

## Troubleshooting

If backend fails:
- Check it found `flask-backend/Dockerfile`
- Check logs in Render dashboard

If frontend can't connect to backend:
- Verify `VITE_BACKEND_URL` environment variable is set correctly
- Rebuild frontend after adding the variable
