# Restart Build - Cleanup and Rebuild

## Problem

The build failed because Chromium source had local modifications that prevented patches from applying. Many patches failed with errors like:
- `does not match index` - files were modified locally
- `does not exist in index` - new files that need to be created but patches can't apply

## Solution

Clean up the Chromium source to reset it to a clean state, then rebuild.

## Quick Fix

Run the cleanup and build script:

```cmd
cleanup_and_build.bat
```

This will:
1. Clean Chromium source (reset all changes)
2. Build BrowserOS

## Manual Steps

### Option 1: Use Cleanup Script

```cmd
cleanup_chromium.bat
```

Then build:
```cmd
build_browser.bat
```

### Option 2: Use Python Script

```cmd
python cleanup_chromium.py
```

Then build:
```cmd
build_browser.bat
```

### Option 3: Manual Git Commands

```cmd
cd C:\src\chromium\src
git reset --hard HEAD
git clean -fd
git checkout tags/137.0.7151.69
cd C:\Users\tokte.TOK\OneDrive\Documents\smart-browser\BrowserOS\packages\browseros
build_browser.bat
```

## What Changed

1. **Updated config** - Enabled `clean: true` in `debug.windows.yaml` to automatically clean before building
2. **Improved git setup** - Added reset and clean steps before checkout to ensure clean state
3. **Created cleanup scripts** - Standalone scripts to clean Chromium source

## After Cleanup

Once the Chromium source is clean, the patches should apply successfully. The build will:
1. Reset Chromium to clean state
2. Checkout the correct tag (137.0.7151.69)
3. Sync dependencies with gclient
4. Apply BrowserOS patches
5. Build the browser

## Notes

- The cleanup will discard ALL local modifications in Chromium source
- This is safe because the build system will reapply patches
- The clean step is now enabled by default in the config


