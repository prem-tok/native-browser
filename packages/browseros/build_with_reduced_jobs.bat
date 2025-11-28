@echo off
REM Script to build BrowserOS with reduced parallelism to avoid compiler crashes

set CHROMIUM_SRC=C:\src\chromium\src
set CONFIG_FILE=build\config\debug.windows.yaml

echo ========================================
echo BrowserOS Build (Reduced Parallelism)
echo ========================================
echo.
echo This build uses fewer parallel jobs to avoid:
echo - Compiler crashes (out of memory)
echo - System instability
echo.
echo Build will be slower but more stable.
echo.

REM Set number of parallel jobs (adjust based on your RAM)
REM Recommended: 4-8 jobs for 16GB RAM, 2-4 for 8GB RAM
set NINJA_JOBS=4

echo Using %NINJA_JOBS% parallel jobs
echo (You can change this by editing NINJA_JOBS in this script)
echo.

REM Check if Chromium source exists
if not exist "%CHROMIUM_SRC%" (
    echo ERROR: Chromium source not found at %CHROMIUM_SRC%
    echo Please verify the path is correct.
    pause
    exit /b 1
)

echo Chromium source: %CHROMIUM_SRC%
echo Config file: %CONFIG_FILE%
echo.

echo Building BrowserOS with reduced parallelism...
echo This will take longer but should be more stable.
echo.

REM Navigate to the build system directory
pushd "%~dp0"

REM Set environment variable for reduced jobs
set NINJA_JOBS=%NINJA_JOBS%

REM Run the Python build script
echo Running: python build\build.py --config %CONFIG_FILE% --chromium-src "%CHROMIUM_SRC%" --build
python build\build.py --config %CONFIG_FILE% --chromium-src "%CHROMIUM_SRC%" --build

if %errorlevel% neq 0 (
    echo.
    echo Build failed! Check the error messages above.
    echo.
    echo If you still get compiler crashes, try:
    echo 1. Reduce NINJA_JOBS to 2 in this script
    echo 2. Close other applications to free memory
    echo 3. Check available RAM (need at least 16GB recommended)
    echo.
    popd
    pause
    exit /b %errorlevel%
)

echo.
echo Build completed successfully!
echo You can now run the browser using run_browser.bat
echo.

popd
pause
exit /b 0

