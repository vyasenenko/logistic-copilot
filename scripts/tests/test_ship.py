import os
import subprocess
import tempfile
import unittest
from pathlib import Path

SHA = "a" * 40
BRANCH = "release/release-test"


class ShipTest(unittest.TestCase):
    def run_ship(self, confirmation="", *, preview=False, existing=False, watch_exit=0):
        script = Path(__file__).resolve().parents[1] / "ship.sh"
        with tempfile.TemporaryDirectory() as root:
            directory = Path(root)
            commands = {
                "git": """#!/bin/sh
case "$1" in
  status|cat-file) ;;
  remote) echo https://github.com/example/project.git ;;
  rev-parse) printf '%s\n' "$TEST_SHA" ;;
  show) echo "      - 'release/*'" ;;
  ls-remote) if [ "$TEST_EXISTING" = 1 ]; then echo "existing branch"; fi ;;
  push) printf '%s\n' "git $*" >> "$TEST_LOG" ;;
  *) exit 99 ;;
esac
""",
                "gh": """#!/bin/sh
printf '%s\n' "gh $*" >> "$TEST_LOG"
case "$1 $2" in
  'auth status') ;;
  'run list') printf '123\thttps://github.com/example/project/actions/runs/123\n' ;;
  'run watch') exit "$TEST_WATCH_EXIT" ;;
  *) exit 99 ;;
esac
""",
            }
            for name, body in commands.items():
                executable = directory / name
                executable.write_text(body, encoding="utf-8")
                executable.chmod(0o700)
            log = directory / "calls"
            result = subprocess.run(
                ["bash", str(script), *(["--preview"] if preview else [])],
                input="",
                capture_output=True,
                text=True,
                env={
                    **os.environ,
                    "PATH": f"{root}{os.pathsep}{os.environ['PATH']}",
                    "RELEASE_ENV": "production",
                    "RELEASE_REF": SHA,
                    "RELEASE_NAME": "release-test",
                    "CONFIRM_SHA": confirmation,
                    "TEST_SHA": SHA,
                    "TEST_EXISTING": str(int(existing)),
                    "TEST_WATCH_EXIT": str(watch_exit),
                    "TEST_LOG": str(log),
                },
            )
            return result, log.read_text().splitlines() if log.exists() else []

    def test_preview_has_no_remote_side_effects(self):
        result, calls = self.run_ship(preview=True)
        self.assertEqual(result.returncode, 0)
        self.assertIn(f"Commit: {SHA}\nBranch: {BRANCH}", result.stdout)
        self.assertEqual(calls, [])

    def test_confirmed_release_watches_exact_push_and_propagates_failure(self):
        result, calls = self.run_ship(SHA, watch_exit=1)
        self.assertEqual(result.returncode, 1)
        self.assertEqual(calls, [
            "gh auth status --hostname github.com",
            f"git push --force-with-lease=refs/heads/{BRANCH}: origin {SHA}:refs/heads/{BRANCH}",
            f"gh run list --repo example/project --workflow ship.yml --branch {BRANCH} "
            f"--commit {SHA} --event push --limit 1 --json databaseId,url "
            "--jq .[0] | select(. != null) | [.databaseId, .url] | @tsv",
            "gh run watch 123 --repo example/project --exit-status",
        ])

    def test_existing_branch_and_wrong_confirmation_do_not_push(self):
        for result, calls in (self.run_ship(SHA, existing=True), self.run_ship("b" * 40)):
            self.assertEqual(result.returncode, 2)
            self.assertEqual(calls, [])
