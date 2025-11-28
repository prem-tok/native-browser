# Fixing Compiler Crashes

## Problem

The build failed with a clang compiler crash:
```
clang-cl: error: clang frontend command failed due to signal
ninja: build stopped: subcommand failed.
```

## Root Causes

Compiler crashes typically happen due to:
1. **Out of Memory** - Too many parallel compilation jobs
2. **Corrupted Build State** - Partial build artifacts causing issues
3. **System Resource Limits** - Not enough RAM or swap space
4. **Compiler Bugs** - Rare, but can happen with complex code

## Solutions

### Solution 1: Build with Reduced Parallelism (Recommended)

Use the script that limits parallel jobs:

```cmd
build_with_reduced_jobs.bat
```

This uses **4 parallel jobs** instead of the default (which can be 16+). 

**Adjust jobs based on your RAM:**
- **16GB+ RAM**: 4-8 jobs
- **8-16GB RAM**: 2-4 jobs  
- **<8GB RAM**: 1-2 jobs

Edit `build_with_reduced_jobs.bat` and change:
```batch
set NINJA_JOBS=4
```

### Solution 2: Clean and Rebuild

Sometimes corrupted build state causes crashes:

```cmd
cleanup_and_build.bat
```

Or manually:
```cmd
cd C:\src\chromium\src
rmdir /s /q out\Default_x64
build_browser.bat
```

### Solution 3: Set Environment Variable

You can also set `NINJA_JOBS` environment variable before building:

```cmd
set NINJA_JOBS=4
build_browser.bat
```

### Solution 4: Check System Resources

1. **Check available RAM**:
   - Press `Ctrl+Shift+Esc` to open Task Manager
   - Look at "Available" memory
   - Need at least **8GB free** for building

2. **Close other applications**:
   - Close browsers, IDEs, and other memory-intensive apps
   - Free up as much RAM as possible

3. **Check disk space**:
   - Need at least **100GB free** on the drive with Chromium source

### Solution 5: Use Ninja Directly

If autoninja is causing issues, use ninja directly:

```cmd
cd C:\src\chromium\src
ninja.bat -C out\Default_x64 -j 4 chrome chromedriver
```

## Quick Fix Workflow

1. **Try reduced parallelism first**:
   ```cmd
   build_with_reduced_jobs.bat
   ```

2. **If that fails, clean and rebuild**:
   ```cmd
   cleanup_and_build.bat
   ```

3. **If still failing, reduce jobs further**:
   - Edit `build_with_reduced_jobs.bat`
   - Change `NINJA_JOBS=4` to `NINJA_JOBS=2`
   - Run again

## Understanding the Crash

The crash report is saved at:
```
C:\src\chromium\src\tools\clang\crashreports\style_engine-31b04d.cpp
```

This file contains the preprocessed source that caused the crash. You can:
- Check if it's a specific file causing issues
- Report to Chromium team if it's a compiler bug
- Skip that file temporarily (not recommended)

## Prevention

To avoid crashes in future builds:

1. **Always use reduced parallelism** if you have <16GB RAM
2. **Close other applications** before building
3. **Keep build directory clean** - don't interrupt builds
4. **Use incremental builds** - they're faster and less likely to crash

## Progress

The build was at **~54% complete** (28440/52471 files) when it crashed. This means:
- ✅ Most of the build completed successfully
- ✅ Only a few files remain
- ✅ Rebuilding will be faster (incremental)

## Next Steps

After fixing the crash:

1. **Complete the build** using one of the solutions above
2. **Verify the browser** runs correctly
3. **For future builds**, use `build_with_reduced_jobs.bat` if you have limited RAM

## Summary

**Quickest fix:**
```cmd
build_with_reduced_jobs.bat
```

This should complete the remaining ~46% of the build successfully.

