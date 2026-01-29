@echo off
echo ========================================
echo Starting FundiPro Backend Server
echo ========================================
echo.

cd backend

echo Checking if node_modules exists...
if not exist "node_modules" (
    echo node_modules not found. Installing dependencies...
    call npm install
)

echo.
echo Starting server on port 3000...
echo Press Ctrl+C to stop the server
echo.
echo ========================================
echo Server will be available at:
echo http://localhost:3000
echo ========================================
echo.

call npm start
