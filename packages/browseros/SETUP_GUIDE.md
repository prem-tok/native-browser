# BrowserOS Browser Development Setup Guide

This guide helps you set up the BrowserOS browser development environment on Windows, based on the requirements in [CONTRIBUTING.md](../../CONTRIBUTING.md).

## Prerequisites Checklist

Based on CONTRIBUTING.md, you need:

- ✅ **Python 3.12+** - You have Python 3.14.0
- ✅ **Visual Studio Build Tools** - Visual Studio 2022 detected
- ✅ **~100GB disk space** - You have 321.5 GB free
- ⚠️ **16GB+ RAM** - You have 15.5 GB (should be sufficient)
- ⚠️ **depot_tools** - May need to be added to PATH
- ✅ **Chromium source** - Found at `C:\src\chromium`

## Quick Setup

### 1. Verify Environment

Run the setup diagnostic script:

```cmd
python setup_dev_environment.py
```

This will check all prerequisites and provide a status report.

### 2. Install Python Dependencies

If not already installed:

```cmd
pip install -r requirements.txt
```

Required packages:
- `click>=8.0.0`
- `PyYAML>=5.4.1`
- `requests>=2.25.1`
- `google-cloud-storage>=2.10.0`

### 3. Verify Chromium Source

Your Chromium source is located at: `C:\src\chromium`

The config file (`build/config/debug.windows.yaml`) is already configured with this path.

### 4. Build the Browser

**Option A: Using the batch script (recommended)**

```cmd
build_browser.bat
```

**Option B: Manual command**

```cmd
python build\build.py --config build\config\debug.windows.yaml --chromium-src "C:\src\chromium" --build
```

**Build time:** 1-3 hours on modern hardware (as noted in CONTRIBUTING.md)

### 5. Run the Browser

After the build completes:

**Option A: Using the batch script**

```cmd
run_browser.bat
```

**Option B: Manual command**

```cmd
"C:\src\chromium\out\Default_x64\BrowserOS.exe" --user-data-dir="C:\src\chromium\tmp\test-profile"
```

## Build Configuration

The debug build configuration is set up in:
- `build/config/debug.windows.yaml`
- Chromium source path: `C:\src\chromium` (already configured)

### Build Steps (from config)

The debug build will:
- ✅ Clean: `false` (faster for development)
- ✅ Git setup: `true` (checkout correct Chromium version)
- ✅ Apply patches: `true` (apply BrowserOS patches)
- ✅ Build: `true` (compile Chromium)
- ✅ Sign: `false` (not needed for debug builds)
- ✅ Package: `true` (create portable ZIP)

## Troubleshooting

### Build Fails

1. **Check Visual Studio**: Ensure Visual Studio 2022 with C++ workload is installed
2. **Check depot_tools**: May need to add to PATH or run `gclient sync` manually
3. **Check disk space**: Ensure you have enough free space
4. **Check Chromium source**: Verify `C:\src\chromium` is a valid Chromium checkout

### Browser Not Found After Build

The browser executable should be at:
- `C:\src\chromium\out\Default_x64\BrowserOS.exe` (debug)
- `C:\src\chromium\out\Default_x64\BrowserOS Dev.exe` (debug with Dev branding)

If not found, the build may have failed. Check build logs in:
- `logs/build_*.log`

### Missing Dependencies

If you get import errors:

```cmd
pip install -r requirements.txt
```

## Development Workflow

Based on CONTRIBUTING.md:

1. **Make changes** to Chromium patches in `chromium_patches/`
2. **Apply patches** (automatically done during build, or manually)
3. **Build** the browser
4. **Test** by running the browser
5. **Iterate** on changes

## Additional Resources

- **CONTRIBUTING.md**: Main contributing guide
- **Chromium Build Guide**: https://www.chromium.org/developers/how-tos/get-the-code/
- **depot_tools Setup**: https://commondatastorage.googleapis.com/chrome-infra-docs/flat/depot_tools/docs/html/depot_tools_tutorial.html

## Helper Scripts

- `setup_dev_environment.py` - Check prerequisites
- `build_browser.bat` - Build the browser
- `run_browser.bat` - Run the browser
- `find_and_run_browser.py` - Find and run browser (Python)
- `diagnose_browser.py` - Diagnostic tool

## Notes

- First build takes 1-3 hours (as per CONTRIBUTING.md)
- Subsequent builds are faster (incremental)
- Debug builds don't require code signing
- Use `--user-data-dir` to create isolated test profiles


