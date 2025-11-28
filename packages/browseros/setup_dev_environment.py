#!/usr/bin/env python3
"""
Setup script for BrowserOS browser development environment
Based on CONTRIBUTING.md requirements
"""

import os
import sys
import subprocess
import platform
from pathlib import Path
from typing import List, Tuple

# Colors for output (Windows compatible)
class Colors:
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    RED = '\033[91m'
    BLUE = '\033[94m'
    RESET = '\033[0m'
    BOLD = '\033[1m'

def print_header(text: str):
    print(f"\n{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.BLUE}{text}{Colors.RESET}")
    print(f"{Colors.BOLD}{Colors.BLUE}{'='*60}{Colors.RESET}\n")

def print_success(text: str):
    print(f"{Colors.GREEN}✓ {text}{Colors.RESET}")

def print_warning(text: str):
    print(f"{Colors.YELLOW}⚠ {text}{Colors.RESET}")

def print_error(text: str):
    print(f"{Colors.RED}✗ {text}{Colors.RESET}")

def print_info(text: str):
    print(f"  {text}")

def check_python() -> Tuple[bool, str]:
    """Check Python version (requires 3.12+)"""
    version = sys.version_info
    if version.major == 3 and version.minor >= 12:
        return True, f"Python {version.major}.{version.minor}.{version.micro}"
    return False, f"Python {version.major}.{version.minor}.{version.micro} (requires 3.12+)"

def check_dependencies() -> Tuple[bool, List[str]]:
    """Check required Python dependencies"""
    missing = []
    required = ['yaml', 'click']
    
    for dep in required:
        try:
            __import__(dep)
        except ImportError:
            missing.append(dep)
    
    return len(missing) == 0, missing

def check_chromium_source(chromium_path: Path) -> Tuple[bool, str]:
    """Check if Chromium source is properly set up"""
    if not chromium_path.exists():
        return False, f"Chromium source not found at {chromium_path}"
    
    # Check for .gclient (depot_tools setup)
    if not (chromium_path / ".gclient").exists():
        return False, "Chromium source exists but .gclient not found. May need to run 'gclient config'"
    
    # Check if it's a git repo (may not be if using gclient)
    if (chromium_path / ".git").exists():
        print_success("Chromium source is a git repository")
    else:
        print_warning("Chromium source is not a git repo (this is OK if using gclient)")
    
    return True, "Chromium source found"

def check_depot_tools() -> Tuple[bool, str]:
    """Check if depot_tools is in PATH"""
    try:
        result = subprocess.run(
            ["gclient", "--version"],
            capture_output=True,
            text=True,
            timeout=5
        )
        if result.returncode == 0:
            return True, "depot_tools found in PATH"
    except (FileNotFoundError, subprocess.TimeoutExpired):
        pass
    
    # Check common locations
    common_paths = [
        Path("C:/depot_tools"),
        Path("D:/depot_tools"),
        Path.home() / "depot_tools",
    ]
    
    for path in common_paths:
        if path.exists() and (path / "gclient.py").exists():
            return False, f"depot_tools found at {path} but not in PATH. Add it to PATH."
    
    return False, "depot_tools not found. Install from: https://commondatastorage.googleapis.com/chrome-infra-docs/flat/depot_tools/docs/html/depot_tools_tutorial.html"

def check_visual_studio() -> Tuple[bool, str]:
    """Check for Visual Studio Build Tools on Windows"""
    if platform.system() != "Windows":
        return True, "Not required on this platform"
    
    # Check common VS installation paths
    vs_paths = [
        Path("C:/Program Files/Microsoft Visual Studio"),
        Path("C:/Program Files (x86)/Microsoft Visual Studio"),
    ]
    
    for vs_path in vs_paths:
        if vs_path.exists():
            # Look for recent versions
            for year in ["2022", "2019", "2017"]:
                year_path = vs_path / year
                if year_path.exists():
                    return True, f"Visual Studio {year} found"
    
    return False, "Visual Studio Build Tools not found. Install from: https://visualstudio.microsoft.com/downloads/"

def check_disk_space(chromium_path: Path) -> Tuple[bool, str]:
    """Check available disk space (need ~100GB)"""
    try:
        import shutil
        total, used, free = shutil.disk_usage(chromium_path)
        free_gb = free / (1024**3)
        
        if free_gb >= 100:
            return True, f"{free_gb:.1f} GB free (sufficient)"
        else:
            return False, f"{free_gb:.1f} GB free (need ~100GB for Chromium source)"
    except Exception as e:
        return False, f"Could not check disk space: {e}"

def check_ram() -> Tuple[bool, str]:
    """Check available RAM (recommend 16GB+)"""
    try:
        if platform.system() == "Windows":
            import ctypes
            class MEMORYSTATUSEX(ctypes.Structure):
                _fields_ = [
                    ("dwLength", ctypes.c_ulong),
                    ("dwMemoryLoad", ctypes.c_ulong),
                    ("ullTotalPhys", ctypes.c_ulonglong),
                    ("ullAvailPhys", ctypes.c_ulonglong),
                    ("ullTotalPageFile", ctypes.c_ulonglong),
                    ("ullAvailPageFile", ctypes.c_ulonglong),
                    ("ullTotalVirtual", ctypes.c_ulonglong),
                    ("ullAvailVirtual", ctypes.c_ulonglong),
                    ("ullAvailExtendedVirtual", ctypes.c_ulonglong),
                ]
            
            mem_status = MEMORYSTATUSEX()
            mem_status.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
            ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(mem_status))
            
            total_gb = mem_status.ullTotalPhys / (1024**3)
            if total_gb >= 16:
                return True, f"{total_gb:.1f} GB RAM (sufficient)"
            else:
                return False, f"{total_gb:.1f} GB RAM (recommend 16GB+)"
        else:
            # Linux/Mac - simplified check
            return True, "RAM check skipped (platform-specific)"
    except Exception:
        return True, "RAM check skipped (could not determine)"

def setup_environment():
    """Main setup function"""
    print_header("BrowserOS Browser Development Environment Setup")
    print("Based on CONTRIBUTING.md requirements\n")
    
    # Get Chromium source path
    chromium_src = Path("C:/src/chromium")
    
    all_checks_passed = True
    
    # Check prerequisites
    print_header("Checking Prerequisites")
    
    # Python version
    python_ok, python_msg = check_python()
    if python_ok:
        print_success(python_msg)
    else:
        print_error(python_msg)
        all_checks_passed = False
    
    # Python dependencies
    deps_ok, missing_deps = check_dependencies()
    if deps_ok:
        print_success("Required Python dependencies installed")
    else:
        print_error(f"Missing dependencies: {', '.join(missing_deps)}")
        print_info("Install with: pip install -r requirements.txt")
        all_checks_passed = False
    
    # Visual Studio (Windows)
    vs_ok, vs_msg = check_visual_studio()
    if vs_ok:
        print_success(vs_msg)
    else:
        print_warning(vs_msg)
        all_checks_passed = False
    
    # Depot tools
    depot_ok, depot_msg = check_depot_tools()
    if depot_ok:
        print_success(depot_msg)
    else:
        print_warning(depot_msg)
        # Not critical for initial setup
    
    # Chromium source
    chromium_ok, chromium_msg = check_chromium_source(chromium_src)
    if chromium_ok:
        print_success(chromium_msg)
    else:
        print_error(chromium_msg)
        all_checks_passed = False
    
    # Disk space
    disk_ok, disk_msg = check_disk_space(chromium_src)
    if disk_ok:
        print_success(disk_msg)
    else:
        print_warning(disk_msg)
    
    # RAM
    ram_ok, ram_msg = check_ram()
    if ram_ok:
        print_success(ram_msg)
    else:
        print_warning(ram_msg)
    
    # Summary and next steps
    print_header("Setup Summary")
    
    if all_checks_passed:
        print_success("All critical prerequisites met!")
        print("\nNext steps:")
        print_info("1. Build the browser:")
        print_info(f'   python build/build.py --config build/config/debug.windows.yaml --chromium-src "{chromium_src}" --build')
        print_info("\n2. After build completes, run the browser:")
        print_info(f'   "{chromium_src}/out/Default_x64/BrowserOS.exe" --user-data-dir="{chromium_src}/tmp/test-profile"')
        print_info("\nOr use the helper scripts:")
        print_info("   build_browser.bat  - Build the browser")
        print_info("   run_browser.bat    - Run the browser")
    else:
        print_error("Some prerequisites are missing")
        print("\nPlease fix the issues above before building.")
        print("\nFor detailed setup instructions, see:")
        print_info("  - CONTRIBUTING.md")
        print_info("  - https://www.chromium.org/developers/how-tos/get-the-code/")
    
    print()

if __name__ == "__main__":
    try:
        setup_environment()
    except KeyboardInterrupt:
        print("\n\nSetup interrupted by user")
        sys.exit(1)
    except Exception as e:
        print_error(f"Setup failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)


