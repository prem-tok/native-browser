#!/usr/bin/env python3
"""
Diagnostic script to identify why Chromium browser cannot start
"""

import os
import sys
from pathlib import Path

def check_chromium_source():
    """Check if Chromium source directory exists"""
    print("\n=== Checking Chromium Source ===")
    
    # Check common locations
    possible_paths = [
        Path.cwd() / "chromium_src",
        Path.cwd().parent.parent / "chromium_src",
        Path.home() / "chromium" / "src",
        Path("C:/chromium/src"),
        Path("D:/chromium/src"),
    ]
    
    found = False
    for path in possible_paths:
        if path.exists() and (path / ".git").exists():
            print(f"✓ Found Chromium source at: {path}")
            found = True
            return path
    
    if not found:
        print("✗ Chromium source directory not found")
        print("  You need to checkout Chromium source first.")
        print("  See: https://www.chromium.org/developers/how-tos/get-the-code/")
        return None

def check_built_browser(chromium_src=None):
    """Check if browser has been built"""
    print("\n=== Checking for Built Browser ===")
    
    if chromium_src is None:
        chromium_src = check_chromium_source()
        if chromium_src is None:
            return None
    
    # Check for Windows executable
    possible_paths = [
        chromium_src / "out" / "Default_x64" / "BrowserOS.exe",
        chromium_src / "out" / "Default_x64" / "BrowserOS Dev.exe",
        chromium_src / "out" / "Default" / "BrowserOS.exe",
        chromium_src / "out" / "Default" / "BrowserOS Dev.exe",
        chromium_src / "out" / "Default_x64" / "chrome.exe",
    ]
    
    for path in possible_paths:
        if path.exists():
            print(f"✓ Found built browser at: {path}")
            return path
    
    print("✗ Built browser executable not found")
    print("  You need to build the browser first.")
    print("  Run: python build/build.py --config build/config/debug.windows.yaml --chromium-src <path> --build")
    return None

def check_build_config():
    """Check build configuration"""
    print("\n=== Checking Build Configuration ===")
    
    config_file = Path("build/config/debug.windows.yaml")
    if config_file.exists():
        print(f"✓ Found config file: {config_file}")
        
        # Check if chromium_src is configured
        with open(config_file, 'r') as f:
            content = f.read()
            if "chromium_src:" in content and not content.split("chromium_src:")[1].strip().startswith("#"):
                print("  ✓ chromium_src is configured in config file")
            else:
                print("  ⚠ chromium_src is not configured (commented out)")
                print("    You'll need to provide it via --chromium-src flag")
    else:
        print(f"✗ Config file not found: {config_file}")

def check_dependencies():
    """Check if required dependencies are available"""
    print("\n=== Checking Dependencies ===")
    
    # Check Python
    print(f"✓ Python {sys.version.split()[0]} found")
    
    # Check if build tools are available
    try:
        import yaml
        print("✓ PyYAML found")
    except ImportError:
        print("✗ PyYAML not found - run: pip install -r requirements.txt")
    
    # Check for depot_tools (needed for Chromium builds)
    depot_tools_paths = [
        Path("C:/depot_tools"),
        Path("D:/depot_tools"),
        Path.home() / "depot_tools",
    ]
    
    found_depot = False
    for path in depot_tools_paths:
        if path.exists() and (path / "gclient.py").exists():
            print(f"✓ depot_tools found at: {path}")
            found_depot = True
            break
    
    if not found_depot:
        print("⚠ depot_tools not found")
        print("  Required for building Chromium")
        print("  See: https://commondatastorage.googleapis.com/chrome-infra-docs/flat/depot_tools/docs/html/depot_tools_tutorial.html")

def main():
    print("=" * 60)
    print("BrowserOS Chromium Browser Diagnostic Tool")
    print("=" * 60)
    
    # Change to script directory
    script_dir = Path(__file__).parent
    os.chdir(script_dir)
    print(f"\nWorking directory: {script_dir}")
    
    # Run checks
    check_dependencies()
    check_build_config()
    chromium_src = check_chromium_source()
    browser_exe = check_built_browser(chromium_src)
    
    # Summary
    print("\n" + "=" * 60)
    print("SUMMARY")
    print("=" * 60)
    
    if browser_exe:
        print(f"\n✓ Browser is built and ready to run!")
        print(f"\nTo start the browser, run:")
        print(f'  "{browser_exe}" --user-data-dir=tmp/test-profile')
    elif chromium_src:
        print(f"\n⚠ Chromium source found but browser is not built yet.")
        print(f"\nTo build the browser, run:")
        print(f'  python build/build.py --config build/config/debug.windows.yaml --chromium-src "{chromium_src}" --build')
    else:
        print(f"\n✗ Chromium source not found. You need to:")
        print(f"  1. Checkout Chromium source (see https://www.chromium.org/developers/how-tos/get-the-code/)")
        print(f"  2. Build the browser using the build system")
        print(f"  3. Then run the built executable")
    
    print("\n" + "=" * 60)

if __name__ == "__main__":
    main()


