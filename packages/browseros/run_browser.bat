@echo off
REM Script to build and run BrowserOS Chromium browser on Windows

set CHROMIUM_SRC=C:\src\chromium\src
set CONFIG_FILE=build\config\debug.windows.yaml

echo ========================================
echo BrowserOS Chromium Browser Launcher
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
echo.

REM Try to find the browser executable
REM Note: Build output is in chromium_src/out, which is C:\src\chromium\src\out
set BROWSER_EXE=
if exist "%CHROMIUM_SRC%\out\Default_x64\BrowserOS.exe" (
    set BROWSER_EXE=%CHROMIUM_SRC%\out\Default_x64\BrowserOS.exe
) else if exist "%CHROMIUM_SRC%\out\Default_x64\BrowserOS Dev.exe" (
    set BROWSER_EXE=%CHROMIUM_SRC%\out\Default_x64\BrowserOS Dev.exe
) else if exist "%CHROMIUM_SRC%\out\Default\BrowserOS.exe" (
    set BROWSER_EXE=%CHROMIUM_SRC%\out\Default\BrowserOS.exe
) else if exist "%CHROMIUM_SRC%\out\Default\BrowserOS Dev.exe" (
    set BROWSER_EXE=%CHROMIUM_SRC%\out\Default\BrowserOS Dev.exe
)

if defined BROWSER_EXE (
    echo Found browser executable: %BROWSER_EXE%
    echo.
    echo Starting browser...
    echo.
    
    REM Create test profile directory
    if not exist "%CHROMIUM_SRC%\tmp\test-profile" mkdir "%CHROMIUM_SRC%\tmp\test-profile"
    
    REM Run the browser
    "%BROWSER_EXE%" --user-data-dir="%CHROMIUM_SRC%\tmp\test-profile"
) else (
    echo Browser executable not found!
    echo.
    echo The browser needs to be built first.
    echo.
    echo To build the browser, run:
    echo   python build\build.py --config %CONFIG_FILE% --chromium-src "%CHROMIUM_SRC%" --build
    echo.
    echo This will take 1-3 hours depending on your hardware.
    echo.
    pause
)

