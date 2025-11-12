#!/bin/bash
# Setup Script - Restores all dependencies after cleanup
# Run this after cleanup to make the project work again

echo "🚀 Setting up project..."
echo ""

# Check if Node.js is installed
echo "Checking Node.js..."
if command -v node &> /dev/null; then
    echo "✅ Node.js $(node --version) found"
else
    echo "❌ Node.js not found. Please install Node.js first."
    exit 1
fi

# Check if Python is installed
echo "Checking Python..."
if command -v python3 &> /dev/null; then
    echo "✅ $(python3 --version) found"
else
    echo "❌ Python not found. Please install Python 3.10+ first."
    exit 1
fi

echo ""
echo "📦 Installing frontend dependencies..."
npm install
if [ $? -eq 0 ]; then
    echo "✅ Frontend dependencies installed"
else
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

echo ""
echo "📦 Setting up backend..."
cd flask-backend

# Create virtual environment
echo "Creating Python virtual environment..."
python3 -m venv .venv
if [ $? -eq 0 ]; then
    echo "✅ Virtual environment created"
else
    echo "❌ Failed to create virtual environment"
    cd ..
    exit 1
fi

# Activate and install dependencies
echo "Installing Python dependencies..."
source .venv/bin/activate
pip install -r requirements.txt
if [ $? -eq 0 ]; then
    echo "✅ Backend dependencies installed"
else
    echo "❌ Failed to install backend dependencies"
    cd ..
    exit 1
fi

cd ..

echo ""
echo "🎉 Setup complete!"
echo ""
echo "📝 To run the project:"
echo ""
echo "Terminal 1 - Backend:"
echo "  cd flask-backend"
echo "  source .venv/bin/activate"
echo "  python app.py"
echo ""
echo "Terminal 2 - Frontend:"
echo "  npm run dev"
echo ""
echo "🌐 Access at: http://localhost:8080"
