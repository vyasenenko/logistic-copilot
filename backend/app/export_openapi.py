"""Export the registered FastAPI HTTP contract without running its lifespan."""

import argparse
import json
from pathlib import Path

from app.main import app

OPENAPI_PATH = Path(__file__).resolve().parents[2] / "docs" / "openapi.json"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if the saved snapshot differs.")
    args = parser.parse_args()
    content = json.dumps(app.openapi(), ensure_ascii=False, indent=2, sort_keys=True)
    snapshot = (content + "\n").encode("utf-8")

    if args.check:
        if not OPENAPI_PATH.is_file() or OPENAPI_PATH.read_bytes() != snapshot:
            parser.exit(1, "docs/openapi.json is stale. Run python -m app.export_openapi.\n")
        print("docs/openapi.json matches the FastAPI contract.")
    else:
        OPENAPI_PATH.write_bytes(snapshot)
        print(f"Wrote {OPENAPI_PATH}")


if __name__ == "__main__":
    main()
