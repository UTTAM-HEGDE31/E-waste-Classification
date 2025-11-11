# Start Both Frontend and Backend
Write-Host "Starting Backend and Frontend..." -ForegroundColor Green

# Start Backend in new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\flask-backend'; python app.py"

# Wait a bit for backend to start
Start-Sleep -Seconds 3

# Start Frontend in new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm run dev"

Write-Host "`n✅ Backend and Frontend started in separate windows!" -ForegroundColor Green
Write-Host "Backend: http://127.0.0.1:5000" -ForegroundColor Yellow
Write-Host "Frontend: http://localhost:8080" -ForegroundColor Yellow







