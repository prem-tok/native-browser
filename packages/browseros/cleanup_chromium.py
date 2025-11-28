#!/usr/bin/env python3
"""
Cleanup script to reset Chromium source to clean state
"""

import os
import sys
import subprocess
from pathlib import Path

def cleanup_chromium(chromium_src: Path):
    """Clean up Chromium source directory"""
    
    if not chromium_src.exists():
        print(f"ERROR: Chromium source not found at {chromium_src}")
        return False
    
    if not (chromium_src / ".git").exists():
        print(f"ERROR: Not a git repository: {chromium_src}")
        return False
    
    print(f"\nCleaning Chromium source at: {chromium_src}")
    print("\nThis will:")
    print("  1. Reset all local changes")
    print("  2. Clean untracked files")
    print("  3. Reset to the checked out tag")
    print("\nWARNING: This will discard all local modifications!")
    
    response = input("\nContinue? (y/N): ")
    if response.lower() != 'y':
        print("Cleanup cancelled.")
        return False
    
    os.chdir(chromium_src)
    
    print("\nStep 1: Resetting all local changes...")
    result = subprocess.run(["git", "reset", "--hard", "HEAD"], capture_output=True, text=True)
    if result.returncode != 0:
        print(f"ERROR: Failed to reset changes: {result.stderr}")
        return False
    
    print("Step 2: Cleaning untracked files...")
    result = subprocess.run(["git", "clean", "-fd"], capture_output=True, text=True)
    if result.returncode != 0:
        print(f"WARNING: Some files could not be cleaned: {result.stderr}")
    
    print("Step 3: Checking out the correct tag (137.0.7151.69)...")
    result = subprocess.run(["git", "checkout", "tags/137.0.7151.69"], capture_output=True, text=True)
    if result.returncode != 0:
        print(f"ERROR: Failed to checkout tag: {result.stderr}")
        return False
    
    print("\n✓ Cleanup complete!")
    print("\nYou can now run: build_browser.bat")
    return True

if __name__ == "__main__":
    chromium_src = Path("C:/src/chromium/src")
    
    try:
        success = cleanup_chromium(chromium_src)
        sys.exit(0 if success else 1)
    except KeyboardInterrupt:
        print("\n\nCleanup interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\nERROR: Cleanup failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


