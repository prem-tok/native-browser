@echo off
REM Script to build BrowserOS Chromium browser on Windows

set CHROMIUM_SRC=C:\src\chromium\src
set CONFIG_FILE=build\config\debug.windows.yaml

echo ========================================
echo BrowserOS Chromium Browser Builder
echo ========================================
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

REM Check if Python is available
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.12+ and add it to your PATH
    pause
    exit /b 1
)

echo Building BrowserOS...
echo This will take 1-3 hours depending on your hardware.
echo.
echo Running: python build\build.py --config %CONFIG_FILE% --chromium-src "%CHROMIUM_SRC%" --build
echo.

python build\build.py --config %CONFIG_FILE% --chromium-src "%CHROMIUM_SRC%" --build

if errorlevel 1 (
    echo.
    echo Build failed! Check the error messages above.
    pause
    exit /b 1
) else (
    echo.
    echo Build completed successfully!
    echo.
    echo To run the browser, use: run_browser.bat
    echo Or manually run the executable from:
    echo   %CHROMIUM_SRC%\out\Default_x64\BrowserOS.exe
    echo.
    pause
)

