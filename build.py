#!/usr/bin/env python3
"""Builds site/index.html from src/. Needs only Python 3.12 or newer, no packages."""
import subprocess, sys
from pathlib import Path

root = Path(__file__).resolve().parent
for step in ('template.py', 'page.py'):
    subprocess.run([sys.executable, str(root / 'src' / step)], cwd=root / 'src', check=True)
print('Built', root / 'site' / 'index.html')
