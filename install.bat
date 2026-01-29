@echo off
echo ========================================
echo FundiPro Installation Script
echo ========================================
echo.

echo [1/5] Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)
echo ✓ Backend dependencies installed
echo.

echo [2/5] Creating uploads directory...
if not exist "uploads" mkdir uploads
echo ✓ Uploads directory created
echo.

cd ..

echo [3/5] Creating admin user...
cd backend
call node utils\createAdmin.js
if %errorlevel% neq 0 (
    echo WARNING: Admin user creation failed (may already exist)
)
echo.

echo [4/5] Seeding service categories...
call node utils\seedServices.js
if %errorlevel% neq 0 (
    echo WARNING: Service seeding failed (may already exist)
)
echo.

cd ..

echo [5/5] Installation complete!
echo.
echo ========================================
echo Next Steps:
echo ========================================
echo 1. Configure database in backend\.env
echo 2. Run: cd backend
echo 3. Run: npm start
echo 4. Open frontend\index.html in browser
echo.
echo Default Admin Credentials:
echo Email: admin@fundipro.com
echo Password: admin123
echo ========================================
echo.
pause
