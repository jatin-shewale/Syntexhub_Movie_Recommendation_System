#!/usr/bin/env python3
"""
CineMatch - Movie Recommendation Flask App
Quick Start Script (Cross-platform)
"""

import os
import sys
import subprocess
import platform

def run_command(cmd, shell=False):
    """Run a shell command"""
    try:
        if shell:
            return subprocess.run(cmd, shell=True, check=True)
        else:
            return subprocess.run(cmd, check=True)
    except subprocess.CalledProcessError as e:
        print(f"Error running command: {e}")
        return None

def main():
    print("\n" + "=" * 50)
    print("  CineMatch - Movie Recommendation App")
    print("=" * 50 + "\n")

    system = platform.system()
    
    # Check if venv exists
    venv_path = "venv"
    if not os.path.exists(venv_path):
        print("Creating virtual environment...")
        run_command([sys.executable, "-m", "venv", venv_path])
        print("✓ Virtual environment created!\n")
    
    # Determine the activation script path based on OS
    if system == "Windows":
        activate_script = os.path.join(venv_path, "Scripts", "activate.bat")
        pip_path = os.path.join(venv_path, "Scripts", "pip.exe")
        python_path = os.path.join(venv_path, "Scripts", "python.exe")
    else:
        activate_script = os.path.join(venv_path, "bin", "activate")
        pip_path = os.path.join(venv_path, "bin", "pip")
        python_path = os.path.join(venv_path, "bin", "python")
    
    # Install requirements
    print("Installing dependencies...")
    run_command([pip_path, "install", "-r", "requirements.txt"])
    print("✓ Dependencies installed!\n")
    
    # Run Flask app
    print("=" * 50)
    print("Starting Flask App...")
    print("=" * 50)
    print("\n✓ App will be available at: http://localhost:5000")
    print("✓ Press Ctrl+C to stop the server\n")
    
    run_command([python_path, "app.py"])

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\nServer stopped.")
        sys.exit(0)
