"""Deprecated — use scripts/setup_database.py instead.

Kept as a thin wrapper so older docs/commands still work.
"""

from __future__ import annotations

import runpy
from pathlib import Path


if __name__ == "__main__":
    target = Path(__file__).with_name("setup_database.py")
    print("NOTE: bootstrap_db.py is deprecated; running setup_database.py ...")
    runpy.run_path(str(target), run_name="__main__")
