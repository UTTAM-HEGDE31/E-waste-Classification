# Cleanup Script - Reduces project size from 4GB to ~50MB
# Run this before committing to Git

Write-Host "🧹 Starting cleanup..." -ForegroundColor Cyan

# Remove node_modules (343 MB) - Can be reinstalled with 'npm install'
if (Test-Path "node_modules") {
    Write-Host "Removing node_modules..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force "node_modules"
    Write-Host "✅ Removed node_modules" -ForegroundColor Green
}

# Remove .venv in root (1.5 GB) - Can be recreated
if (Test-Path ".venv") {
    Write-Host "Removing .venv..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force ".venv"
    Write-Host "✅ Removed .venv" -ForegroundColor Green
}

# Remove flask-backend/.venv (1.6 GB) - Can be recreated
if (Test-Path "flask-backend/.venv") {
    Write-Host "Removing flask-backend/.venv..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force "flask-backend/.venv"
    Write-Host "✅ Removed flask-backend/.venv" -ForegroundColor Green
}

# Remove dist folder (1.5 MB) - Build artifact
if (Test-Path "dist") {
    Write-Host "Removing dist..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force "dist"
    Write-Host "✅ Removed dist" -ForegroundColor Green
}

# Remove __pycache__ folders
Get-ChildItem -Recurse -Directory -Filter "__pycache__" | ForEach-Object {
    Write-Host "Removing $($_.FullName)..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force $_.FullName
}
Write-Host "✅ Removed __pycache__ folders" -ForegroundColor Green

# Remove instance folder
if (Test-Path "flask-backend/instance") {
    Write-Host "Removing instance folder..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force "flask-backend/instance"
    Write-Host "✅ Removed instance folder" -ForegroundColor Green
}

Write-Host ""
Write-Host "🎉 Cleanup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Project size reduced from ~4GB to ~250MB" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚠️  Note: The e-waste-model.h5 file (218MB) is kept for functionality" -ForegroundColor Yellow
Write-Host "   To remove it, add it to .gitignore and upload to cloud storage" -ForegroundColor Yellow
Write-Host ""
Write-Host "📝 To restore dependencies:" -ForegroundColor Cyan
Write-Host "   Frontend: npm install" -ForegroundColor White
Write-Host "   Backend:  cd flask-backend && python -m venv .venv && .venv\Scripts\activate && pip install -r requirements.txt" -ForegroundColor White
