"""Migrate Apex chart files to useChartColors hook."""
from __future__ import annotations

import ast
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "src"
IMPORT_LINE = "import { useChartColors } from '@/lib/hooks/use-chart-colors';\n"
HOOK_IMPORT = "useChartColors"

# Top-level ApexOptions `colors` — not nested label/stroke/dataLabel colours
ROOT_COLORS_RE = re.compile(
    r"^(\s{4})colors:\s*(\[[^\]]*\]),?\s*$",
    re.MULTILINE,
)


def count_array_items(array_literal: str) -> int:
    try:
        value = ast.literal_eval(array_literal.replace("theme.palette", '"theme"'))
        if isinstance(value, list):
            return len(value)
    except (ValueError, SyntaxError):
        pass
    # theme.palette references — count commas + 1
    inner = array_literal.strip()[1:-1].strip()
    if not inner:
        return 4
    return inner.count(",") + 1


def should_skip(array_literal: str) -> bool:
    lowered = array_literal.lower()
    if "'transparent'" in lowered or '"transparent"' in lowered:
        return True
    if "theme.palette.mode" in array_literal and "text" in array_literal:
        return True
    if array_literal.strip() in ("[]", "[ ]"):
        return True
    return False


def process_file(path: Path) -> bool:
    text = path.read_text(encoding="utf-8")
    if "useChartOptions" not in text and "ApexOptions" not in text:
        return False

    matches = list(ROOT_COLORS_RE.finditer(text))
    if not matches:
        return False

    usable = [m for m in matches if not should_skip(m.group(2))]
    if not usable:
        return False

    max_count = max(count_array_items(m.group(2)) for m in usable)
    changed = False
    new_text = text

    for match in reversed(usable):
        count = count_array_items(match.group(2))
        indent = match.group(1)
        replacement = f"{indent}colors: chartColors.slice(0, {count}),"
        new_text = new_text[: match.start()] + replacement + new_text[match.end() :]
        changed = True

    if not changed:
        return False

    if HOOK_IMPORT not in new_text:
        # Insert import after last existing import block line
        lines = new_text.splitlines(keepends=True)
        last_import_idx = 0
        for i, line in enumerate(lines):
            if line.startswith("import "):
                last_import_idx = i
        lines.insert(last_import_idx + 1, IMPORT_LINE)
        new_text = "".join(lines)

    # Inject hook inside useChartOptions after useTheme()
    if "const chartColors = useChartColors" not in new_text:
        theme_hook_re = re.compile(
            r"(const useChartOptions[^\{]*\{[^\n]*\n\s*const theme = useTheme\(\);)\s*\n",
            re.MULTILINE,
        )
        if theme_hook_re.search(new_text):
            new_text = theme_hook_re.sub(
                rf"\1\n  const chartColors = useChartColors({max_count});\n",
                new_text,
                count=1,
            )
        else:
            # useChartOptions with params e.g. (timeLeft: number)
            alt_re = re.compile(
                r"(const useChartOptions[^{]*\{)\n(\s*const theme = useTheme\(\);)\s*\n",
                re.MULTILINE,
            )
            if alt_re.search(new_text):
                new_text = alt_re.sub(
                    rf"\1\n\2\n  const chartColors = useChartColors({max_count});\n",
                    new_text,
                    count=1,
                )
            else:
                return False

    path.write_text(new_text, encoding="utf-8")
    return True


def main() -> None:
    updated: list[str] = []
    for path in sorted(ROOT.rglob("*")):
        if path.suffix not in {".ts", ".tsx"}:
            continue
        if "use-chart-colors" in path.name or "chart-colors.ts" in path.name:
            continue
        try:
            if process_file(path):
                updated.append(str(path.relative_to(ROOT.parent)))
        except Exception as exc:  # noqa: BLE001
            print(f"SKIP {path}: {exc}")

    print(f"Updated {len(updated)} files")
    for item in updated:
        print(f"  {item}")


if __name__ == "__main__":
    main()
