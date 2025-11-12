#!/bin/bash
# Cleanup Script - Reduces project size from 4GB to ~50MB
# Run this before committing to Git

echo "🧹 Starting cleanup..."

# Remove node_modules (343 MB)
if [ -d "node_modules" ]; then
    echo "Removing node_modules..."
    rm -rf node_modules
    echo "✅ Removed node_modules"
fi

# Remove .venv in root (1.5 GB)
if [ -d ".venv" ]; then
    echo "Removing .venv..."
    rm -rf .venv
    echo "✅ Removed .venv"
fi

# Remove flask-backend/.venv (1.6 GB)
if [ -d "flask-backend/.venv" ]; then
    echo "Removing flask-backend/.venv..."
    rm -rf flask-backend/.venv
    echo "✅ Removed flask-backend/.venv"
fi

# Remove dist folder
if [ -d "dist" ]; then
    echo "Removing dist..."
    rm -rf dist
    echo "✅ Removed dist"
fi

# Remove __pycache__ folders
find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null
echo "✅ Removed __pycache__ folders"

# Remove instance folder
if [ -d "flask-backend/instance" ]; then
    echo "Removing instance folder..."
    rm -rf flask-backend/instance
    echo "✅ Removed instance folder"
fi

echo ""
echo "🎉 Cleanup complete!"
echo ""
echo "📊 Project size reduced from ~4GB to ~250MB"
echo ""
echo "⚠️  Note: The e-waste-model.h5 file (218MB) is kept for functionality"
echo "   To remove it, add it to .gitignore and upload to cloud storage"
echo ""
echo "📝 To restore dependencies:"
echo "   Frontend: npm install"
echo "   Backend:  cd flask-backend && python -m venv .venv && source .venv/bin/activate && pip install -r requirements.txt"
