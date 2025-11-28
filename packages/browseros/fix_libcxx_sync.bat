@echo off
REM Script to fix libc++ sync issues by running a full gclient sync

set CHROMIUM_ROOT=C:\src\chromium

echo ========================================
echo Fixing libc++ Dependencies
echo ========================================
echo.
echo This will run a full gclient sync to ensure all dependencies
echo including libc++ headers are properly synced.
echo.
echo WARNING: This may take 30-60 minutes depending on your connection.
echo.
set /p confirm="Continue? (y/N): "
if /i not "%confirm%"=="y" (
    echo Sync cancelled.
    pause
    exit /b 0
)

echo.
echo Running full gclient sync...
echo.

cd /d "%CHROMIUM_ROOT%"

REM Run gclient sync without --shallow to ensure all dependencies are fetched
gclient.bat sync -D --no-history

if errorlevel 1 (
    echo.
    echo ERROR: gclient sync failed!
    echo Check the error messages above.
    pause
    exit /b 1
)

echo.
echo Sync completed successfully!
echo.
echo You can now run: build_browser.bat
echo.
pause


