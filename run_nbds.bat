@echo off
echo ===================================================
echo   NeuroBioDigital Shield (NBDS) - Unified Threat Detection
echo ===================================================
echo.
echo Starting Backend (FastAPI)...
start cmd /k "cd backend && python main.py"
echo Starting Frontend (React)...
start cmd /k "cd frontend && npm start"
echo.
echo System is initializing... 
echo Please wait for the browser to open (http://localhost:3000)
echo Backend API is running at http://localhost:8000
echo.
pause
