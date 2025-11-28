# Running BrowserOS Chromium Browser

## Quick Start

### Option 1: Use the Batch Scripts (Easiest)

1. **Build the browser** (first time only, takes 1-3 hours):
   ```cmd
   build_browser.bat
   ```

2. **Run the browser**:
   ```cmd
   run_browser.bat
   ```

### Option 2: Manual Commands

1. **Build the browser**:
   ```cmd
   python build\build.py --config build\config\debug.windows.yaml --chromium-src "C:\src\chromium" --build
   ```

2. **Run the browser**:
   ```cmd
   "C:\src\chromium\out\Default_x64\BrowserOS.exe" --user-data-dir="C:\src\chromium\tmp\test-profile"
   ```

## Troubleshooting

### Browser Not Found

If you get "Browser executable not found", it means the browser hasn't been built yet. You need to:

1. Make sure Chromium source is at `C:\src\chromium`
2. Run the build command (takes 1-3 hours)
3. Wait for the build to complete

### Build Fails

Common issues:

1. **Missing dependencies**: Make sure you have:
   - Python 3.12+
   - Visual Studio Build Tools
   - depot_tools in your PATH
   - All Chromium build prerequisites

2. **Chromium source not set up**: Follow the [Chromium build guide](https://www.chromium.org/developers/how-tos/get-the-code/)

3. **Not enough disk space**: Chromium builds require ~100GB free space

### Check Build Status

To see if the browser has been built, check:
- `C:\src\chromium\out\Default_x64\BrowserOS.exe` (debug build)
- `C:\src\chromium\out\Default_x64\BrowserOS Dev.exe` (debug build with Dev branding)

## Configuration

The Chromium source path is configured in:
- `build\config\debug.windows.yaml` (currently set to `C:\src\chromium`)

To use a different path, either:
1. Edit the config file, or
2. Use the `--chromium-src` flag when building

## Notes

- The first build takes 1-3 hours
- Subsequent builds are faster (incremental)
- Use `--user-data-dir` to create isolated test profiles
- Debug builds don't require code signing


