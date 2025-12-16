@echo off
echo Starting MERN Application...
echo.

echo Starting Backend Server...
start "Backend Server" cmd /k "cd /d Backend && npm start"

echo Waiting for backend to initialize...
timeout /t 3 /nobreak >nul

echo Starting Frontend React App...
start "Frontend React App" cmd /k "cd /d asifsreact && npm run dev"

echo.
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
pause