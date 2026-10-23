@echo off
setlocal
echo ===================================================
echo   FreshBazaar / DMart - Push to GitHub
echo ===================================================
echo.
set /p USERNAME="Enter your GitHub username: "
if "%USERNAME%"=="" (
    echo Error: Username cannot be empty.
    pause
    exit /b 1
)

echo Setting remote origin to: https://github.com/%USERNAME%/DMART.git
git remote remove origin 2>nul
git remote add origin https://github.com/%USERNAME%/DMART.git
echo Pushing branch 'main' to GitHub...
git push -u origin main

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ===================================================
    echo   SUCCESSFULLY PUSHED TO GITHUB!
    echo   Repo: https://github.com/%USERNAME%/DMART
    echo ===================================================
) else (
    echo.
    echo Error pushing to GitHub. Please check if the repository 'DMART' exists on GitHub under your account.
)
echo.
pause
