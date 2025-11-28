@echo off
REM Script to clean Chromium source and then build BrowserOS

echo ========================================
echo BrowserOS Cleanup and Build
echo ========================================
echo.

echo Step 1: Cleaning Chromium source...
call cleanup_chromium.bat
if errorlevel 1 (
    echo Cleanup failed!
    pause
    exit /b 1
)

echo.
echo Step 2: Building BrowserOS...
call build_browser.bat
if errorlevel 1 (
    echo Build failed!
    pause
    exit /b 1
)

echo.
echo ========================================
echo All done!
echo ========================================
pause


