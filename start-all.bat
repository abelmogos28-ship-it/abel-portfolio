@echo off
echo Starting Backend and Frontend together...
echo.

start "Backend Server" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak > nul
start "Frontend Server" cmd /k "cd frontend && npm run dev"
timeout /t 5 /nobreak > nul

echo.
echo ? Backend running on http://localhost:5000
echo ? Frontend running on http://localhost:5173
echo.
echo Opening browser...
start http://localhost:5173
echo.
echo To stop: Close the two command windows
