#!/usr/bin/env python3
"""
Script to find and run the BrowserOS Chromium browser
"""

import os
import sys
import subprocess
from pathlib import Path

def find_browser_executable(chromium_src: Path):
    """Find the browser executable in the Chromium source directory"""
    
    # Possible locations for Windows
    possible_paths = [
        chromium_src / "out" / "Default_x64" / "BrowserOS.exe",
        chromium_src / "out" / "Default_x64" / "BrowserOS Dev.exe",
        chromium_src / "out" / "Default" / "BrowserOS.exe",
        chromium_src / "Default" / "BrowserOS.exe",
        chromium_src / "out" / "Default_x64" / "chrome.exe",
        chromium_src / "out" / "Default" / "chrome.exe",
    ]
    
    # Also search in all out subdirectories
    out_dir = chromium_src / "out"
    if out_dir.exists():
        for subdir in out_dir.iterdir():
            if subdir.is_dir():
                possible_paths.extend([
                    subdir / "BrowserOS.exe",
                    subdir / "BrowserOS Dev.exe",
                    subdir / "chrome.exe",
                ])
    
    for path in possible_paths:
        if path.exists():
            return path
    
    return None

def main():
    chromium_src = Path("C:/src/chromium/src")
    
    if not chromium_src.exists():
        print(f"Error: Chromium source directory not found at {chromium_src}")
        print("Please verify the path is correct.")
        sys.exit(1)
    
    print(f"Looking for browser executable in: {chromium_src}")
    
    browser_exe = find_browser_executable(chromium_src)
    
    if not browser_exe:
        print("\nBrowser executable not found!")
        print("\nPossible reasons:")
        print("1. The browser hasn't been built yet")
        print("2. The build output is in a different location")
        print("\nTo build the browser, run:")
        print(f'  python build/build.py --config build/config/debug.windows.yaml --chromium-src "{chromium_src}" --build')
        print("\nSearching for any .exe files in out directories...")
        
        # Search for any exe files
        out_dir = chromium_src / "out"
        if out_dir.exists():
            exe_files = list(out_dir.rglob("*.exe"))
            if exe_files:
                print(f"\nFound {len(exe_files)} .exe files:")
                for exe in exe_files[:10]:  # Show first 10
                    print(f"  {exe}")
                if len(exe_files) > 10:
                    print(f"  ... and {len(exe_files) - 10} more")
        sys.exit(1)
    
    print(f"\n✓ Found browser executable: {browser_exe}")
    
    # Create a test profile directory
    test_profile = chromium_src / "tmp" / "test-profile"
    test_profile.mkdir(parents=True, exist_ok=True)
    
    print(f"\nStarting browser with test profile: {test_profile}")
    print(f"Command: {browser_exe} --user-data-dir={test_profile}")
    
    try:
        # Run the browser
        subprocess.run([str(browser_exe), f"--user-data-dir={test_profile}"], check=False)
    except KeyboardInterrupt:
        print("\nBrowser closed by user")
    except Exception as e:
        print(f"\nError starting browser: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()

