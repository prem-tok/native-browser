# Quick Start - BrowserOS Browser Development

## ✅ Your Environment Status

Based on the setup check, your environment is ready:

- ✅ Python 3.14.0
- ✅ Visual Studio 2022
- ✅ All Python dependencies installed
- ✅ Chromium source at `C:\src\chromium`
- ✅ 321.5 GB free disk space
- ⚠️ 15.5 GB RAM (should be sufficient)

## 🚀 Build the Browser (First Time)

This will take **1-3 hours** (as per CONTRIBUTING.md):

```cmd
build_browser.bat
```

Or manually:

```cmd
python build\build.py --config build\config\debug.windows.yaml --chromium-src "C:\src\chromium" --build
```

## 🎯 Run the Browser

After build completes:

```cmd
run_browser.bat
```

Or manually:

```cmd
"C:\src\chromium\out\Default_x64\BrowserOS.exe" --user-data-dir="C:\src\chromium\tmp\test-profile"
```

## 📋 Available Scripts

| Script | Purpose |
|-------|---------|
| `setup_dev_environment.py` | Check prerequisites |
| `build_browser.bat` | Build the browser |
| `run_browser.bat` | Run the browser |
| `find_and_run_browser.py` | Find and run (Python) |
| `diagnose_browser.py` | Diagnostic tool |

## 📚 Documentation

- **SETUP_GUIDE.md** - Detailed setup instructions
- **README_RUNNING_BROWSER.md** - Running the browser guide
- **CONTRIBUTING.md** - Main contributing guide (in parent directory)

## ⚠️ Important Notes

1. **First build takes 1-3 hours** - Be patient!
2. **Subsequent builds are faster** - Only changed files are rebuilt
3. **Debug builds don't need signing** - Faster development cycle
4. **Use test profiles** - The `--user-data-dir` flag creates isolated profiles

## 🐛 Troubleshooting

Run diagnostics:

```cmd
python setup_dev_environment.py
python diagnose_browser.py
```

For more help, see **SETUP_GUIDE.md**


