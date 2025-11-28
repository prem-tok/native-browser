@echo off
REM Script to clean up Chromium source and reset to clean state

set CHROMIUM_SRC=C:\src\chromium\src

echo ========================================
echo BrowserOS Chromium Cleanup Script
echo ========================================
echo.

if not exist "%CHROMIUM_SRC%" (
    echo ERROR: Chromium source not found at %CHROMIUM_SRC%
    pause
    exit /b 1
)

echo Chromium source: %CHROMIUM_SRC%
echo.
echo This will:
echo   1. Reset all local changes in Chromium source
echo   2. Clean untracked files
echo   3. Reset to the checked out tag
echo.
echo WARNING: This will discard all local modifications!
echo.
set /p confirm="Continue? (y/N): "
if /i not "%confirm%"=="y" (
    echo Cleanup cancelled.
    pause
    exit /b 0
)

echo.
echo Cleaning Chromium source...
echo.

cd /d "%CHROMIUM_SRC%"

echo Step 1: Resetting all local changes...
git reset --hard HEAD
if errorlevel 1 (
    echo ERROR: Failed to reset changes
    pause
    exit /b 1
)

echo Step 2: Cleaning untracked files...
git clean -fd
if errorlevel 1 (
    echo WARNING: Some files could not be cleaned
)

echo Step 3: Checking out the correct tag...
git checkout tags/137.0.7151.69
if errorlevel 1 (
    echo ERROR: Failed to checkout tag
    pause
    exit /b 1
)

echo.
echo Cleanup complete!
echo.
echo You can now run: build_browser.bat
echo.
pause


