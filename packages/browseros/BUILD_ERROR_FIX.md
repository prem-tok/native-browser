# Fixing libc++ Build Errors

## Problem

The build is failing with compilation errors in libc++:
- `fatal error: '__config' file not found`
- `fatal error: '__mutex/once_flag.h' file not found`
- `fatal error: '__thread/timed_backoff_policy.h' file not found`
- Missing types like `__less`, `__barrier_phase_t`, etc.

## Root Cause

The `gclient sync` command was using `--shallow` flag on Windows, which may not be fully supported or may have caused incomplete dependency syncing. The libc++ headers and source files are not properly synced.

## Solution

### Option 1: Run Full Sync (Recommended)

Run a full `gclient sync` to ensure all dependencies are properly fetched:

```cmd
fix_libcxx_sync.bat
```

Or manually:

```cmd
cd C:\src\chromium
gclient.bat sync -D --no-history
```

This will take 30-60 minutes but ensures all dependencies are synced.

### Option 2: Rebuild After Fix

After running the sync, rebuild:

```cmd
build_browser.bat
```

## What Was Fixed

1. **Removed `--shallow` flag** from Windows gclient sync in `build/modules/git.py`
   - The `--shallow` flag may cause incomplete syncing on Windows
   - Now uses: `gclient.bat sync -D --no-history`

2. **Created sync fix script** (`fix_libcxx_sync.bat`)
   - Helps ensure all dependencies are properly synced

## Verification

After running the sync, verify libc++ headers exist:

```cmd
dir "C:\src\chromium\src\third_party\libc++\src\include\__config"
```

If the file exists, the sync was successful.

## Notes

- The `--no-history` flag is still used to reduce sync time
- Full sync without `--shallow` ensures all dependencies are fetched
- This is a one-time fix - subsequent builds should work


