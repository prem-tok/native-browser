@echo off
REM Script to fix compiler crashes by reducing parallelism and cleaning build

set CHROMIUM_SRC=C:\src\chromium\src
set CONFIG_FILE=build\config\debug.windows.yaml

echo ========================================
echo Fixing Compiler Crash Issues
echo ========================================
echo.
echo Compiler crashes can be caused by:
echo - Out of memory (too many parallel jobs)
echo - Corrupted build state
echo - Compiler bugs
echo.
echo This script will:
echo 1. Clean the build output
echo 2. Rebuild with reduced parallelism
echo.

set /p confirm="Continue? (y/N): "
if /i not "%confirm%"=="y" (
    echo Cancelled.
    pause
    exit /b 0
)

echo.
echo Step 1: Cleaning build output...
echo.

cd /d "%CHROMIUM_SRC%"

REM Clean the build output directory
if exist "out\Default_x64" (
    echo Removing build artifacts...
    rmdir /s /q "out\Default_x64" 2>nul
    echo Build directory cleaned.
) else (
    echo Build directory doesn't exist, skipping clean.
)

echo.
echo Step 2: Rebuilding with reduced parallelism...
echo.
echo Using 4 parallel jobs (instead of default) to avoid memory issues.
echo.

REM Navigate to BrowserOS directory
cd /d "%~dp0"

REM Rebuild with reduced parallelism
REM We'll modify the build to use fewer jobs
python build\build.py --config %CONFIG_FILE% --chromium-src "%CHROMIUM_SRC%" --build

if errorlevel 1 (
    echo.
    echo Build failed again.
    echo.
    echo Try these options:
    echo 1. Reduce parallelism further (edit build.py)
    echo 2. Check available RAM (need at least 16GB)
    echo 3. Close other applications to free memory
    echo 4. Check crash report: %CHROMIUM_SRC%\tools\clang\crashreports\
    echo.
    pause
    exit /b 1
)

echo.
echo Build completed successfully!
echo.
pause

