import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class CheckEnvTest(unittest.TestCase):
    def test_paste_blocks_use_template_and_keep_values_private(self):
        checker = Path(__file__).resolve().parents[1] / "check_env.py"
        with tempfile.TemporaryDirectory() as root:
            env = Path(root) / ".env"
            template = Path(root) / ".env.example"
            env.write_text("OPENAI_API_KEY=private-provider\nREPLACE=\n", encoding="utf-8")
            template.write_text(
                'PORT=3000\n# @secret true\nPASSWORD=template-secret\n'
                '# @required true\nREPLACE="template value"\n',
                encoding="utf-8",
            )
            result = subprocess.run(
                [sys.executable, str(checker), "--env", str(env), "--example", str(template), "--color", "never"],
                capture_output=True,
                text=True,
            )
        self.assertEqual(result.returncode, 1)
        self.assertIn("Paste into .env to add missing keys\nPORT=3000\nPASSWORD=\n", result.stdout)
        self.assertIn('Replace existing .env lines in place\nREPLACE="template value"\n', result.stdout)
        self.assertNotIn("template-secret", result.stdout)
        self.assertNotIn("private-provider", result.stdout)


if __name__ == "__main__":
    unittest.main()
