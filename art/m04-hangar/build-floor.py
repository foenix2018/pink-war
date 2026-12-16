"""Bake the 52 × 56 m JANUS workshop slabs using the project-owned concrete scan."""
from pathlib import Path
from runpy import run_path

if __name__ == '__main__':
    source = Path(__file__).resolve().parents[1] / 'm04-court' / 'build-wear.py'
    run_path(str(source))['bake']('hangar-atelier', 52, 56, 1344, 1440, 49031)
