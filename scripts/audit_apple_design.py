#!/usr/bin/env python3
"""
Apple Design Skill — Automated HIG & Liquid Glass Auditor (Zero Dependencies)

Scans .html, .css, .jsx, .tsx, and .swift files for Apple 1:1 design
compliance, Liquid Glass discipline, typography, dark mode, touch targets,
emoji-as-icon misuse, spring motion, and accessibility safeguards.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import asdict, dataclass
from pathlib import Path

SUPPORTED_EXTENSIONS = {".html", ".htm", ".css", ".jsx", ".tsx", ".swift"}

EMOJI_RE = re.compile(
    r"[\U0001F300-\U0001FAFF\U00002600-\U000027BF]"
)


@dataclass
class Finding:
    level: str  # PASS, WARN, FAIL
    rule: str
    message: str
    line: int | None = None


def collect_files(targets: list[str]) -> list[Path]:
    files: list[Path] = []
    for raw in targets:
        p = Path(raw)
        if not p.exists():
            print(f"[ERROR] Path not found: {raw}", file=sys.stderr)
            continue
        if p.is_file():
            if p.suffix.lower() in SUPPORTED_EXTENSIONS:
                files.append(p)
        else:
            for child in sorted(p.rglob("*")):
                if child.is_file() and child.suffix.lower() in SUPPORTED_EXTENSIONS:
                    files.append(child)
    return files


def find_line(lines: list[str], pattern: re.Pattern[str]) -> int | None:
    for idx, line in enumerate(lines, start=1):
        if pattern.search(line):
            return idx
    return None


def audit_web_file(path: Path, text: str) -> list[Finding]:
    findings: list[Finding] = []
    lines = text.splitlines()
    is_desktop_scoped = "macos" in path.name.lower() or "mac-window" in text

    # 1. System Font Stack
    has_apple_font = bool(
        re.search(r"-apple-system|SF Pro|BlinkMacSystemFont|system-ui", text, re.IGNORECASE)
    )
    if has_apple_font:
        findings.append(Finding("PASS", "typography-font", "Apple/system font stack detected."))
    elif re.search(r"font-family\s*:", text, re.IGNORECASE):
        line_no = find_line(lines, re.compile(r"font-family\s*:", re.IGNORECASE))
        findings.append(
            Finding(
                "FAIL",
                "typography-font",
                "Custom font-family found without -apple-system / SF Pro stack.",
                line_no,
            )
        )

    # 2. Pure #000 text color on web
    pure_black_text = re.compile(
        r"(?:^|[;{\s])color\s*:\s*(?:#000\b|#000000\b|rgb\(\s*0\s*,\s*0\s*,\s*0\s*\))",
        re.IGNORECASE,
    )
    for idx, line in enumerate(lines, start=1):
        if pure_black_text.search(line):
            findings.append(
                Finding(
                    "WARN",
                    "color-pure-black-text",
                    "Pure #000000 text detected; Apple.com & web UI prefer #1D1D1F or semantic var(--apple-label-primary).",
                    idx,
                )
            )
            break

    # 3. Dark Mode Support
    has_dark = bool(
        re.search(r"prefers-color-scheme\s*:\s*dark|data-theme=[\"']dark[\"']|\[data-theme=\"dark\"\]", text, re.IGNORECASE)
    )
    if has_dark:
        findings.append(Finding("PASS", "dark-mode", "Dark mode tokens / media query present."))
    else:
        findings.append(
            Finding(
                "WARN",
                "dark-mode",
                "No prefers-color-scheme: dark or [data-theme=\"dark\"] semantic mapping found.",
            )
        )

    # 4. Motion anti-pattern: linear transitions
    linear_re = re.compile(r"transition[^;]*\blinear\b", re.IGNORECASE)
    for idx, line in enumerate(lines, start=1):
        if linear_re.search(line) and "spin" not in line.lower():
            findings.append(
                Finding(
                    "FAIL",
                    "motion-linear",
                    "Linear transition detected; Apple UI uses spring curves (--ease-apple-snappy / .smooth).",
                    idx,
                )
            )
            break

    # 5. Accessibility: prefers-reduced-motion
    if re.search(r"transition|@keyframes|animation", text, re.IGNORECASE):
        if re.search(r"prefers-reduced-motion", text, re.IGNORECASE):
            findings.append(Finding("PASS", "a11y-reduced-motion", "prefers-reduced-motion safeguard present."))
        else:
            findings.append(
                Finding(
                    "WARN",
                    "a11y-reduced-motion",
                    "Animations/transitions used without @media (prefers-reduced-motion: reduce).",
                )
            )

    # 6. Liquid Glass Safari prefix + prefers-reduced-transparency + content misuse
    has_backdrop = bool(re.search(r"backdrop-filter\s*:", text, re.IGNORECASE))
    if has_backdrop:
        has_webkit = bool(re.search(r"-webkit-backdrop-filter\s*:", text, re.IGNORECASE))
        if has_webkit:
            findings.append(Finding("PASS", "glass-safari-prefix", "-webkit-backdrop-filter paired with backdrop-filter."))
        else:
            line_no = find_line(lines, re.compile(r"backdrop-filter\s*:", re.IGNORECASE))
            findings.append(
                Finding(
                    "FAIL",
                    "glass-safari-prefix",
                    "Missing -webkit-backdrop-filter before backdrop-filter (required for Safari).",
                    line_no,
                )
            )

        if re.search(r"prefers-reduced-transparency", text, re.IGNORECASE):
            findings.append(Finding("PASS", "a11y-reduced-transparency", "prefers-reduced-transparency fallback present."))
        else:
            findings.append(
                Finding(
                    "WARN",
                    "a11y-reduced-transparency",
                    "Liquid Glass used without @media (prefers-reduced-transparency: reduce) fallback.",
                )
            )

        blocks = re.findall(r"([.#][a-zA-Z0-9_-]+)\s*\{([^}]*)\}", text, re.DOTALL)
        for selector, body in blocks:
            if re.search(r"backdrop-filter", body, re.IGNORECASE) and re.search(
                r"(?:row|list-item|article|feed|table|bento-card)", selector, re.IGNORECASE
            ):
                findings.append(
                    Finding(
                        "WARN",
                        "glass-on-content",
                        f"Liquid Glass detected on content selector '{selector}'; reserve glass for floating chrome only.",
                    )
                )

    # 7. Harsh shadows check (outer dark drop-shadows alpha >= 0.5 on light UI)
    shadow_re = re.compile(
        r"box-shadow\s*:[^;]*rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*(?:0?\.[5-9]\d*|1(?:\.0+)?)\s*\)",
        re.IGNORECASE,
    )
    for idx, line in enumerate(lines, start=1):
        if shadow_re.search(line) and "dark" not in "".join(lines[max(0, idx - 8) : idx]).lower():
            findings.append(
                Finding(
                    "FAIL",
                    "shadow-harsh",
                    "Harsh opaque box-shadow (alpha >= 0.5) detected on light UI; Apple uses soft 0.04-0.18 shadows.",
                    idx,
                )
            )
            break

    # 8. Small touch targets on non-macOS web/mobile views
    if not is_desktop_scoped:
        btn_blocks = re.findall(r"((?:button|\.(?:btn|tab-item|nav-glass-pill|icon-btn))[^{]*)\{([^}]*)\}", text, re.DOTALL | re.IGNORECASE)
        for selector, body in btn_blocks:
            h_match = re.search(r"(?:^|[;\s])(?:height|min-height)\s*:\s*(\d+)px", body, re.IGNORECASE)
            if h_match and int(h_match.group(1)) < 36 and "min-height" not in body.lower():
                findings.append(
                    Finding(
                        "WARN",
                        "touch-target-small",
                        f"Selector '{selector.strip()}' sets height {h_match.group(1)}px (< 44pt Apple touch target).",
                    )
                )
                break

    # 9. Emoji used as UI icon inside <button> or <nav>
    if path.suffix.lower() in {".html", ".htm", ".jsx", ".tsx"}:
        ui_chrome = re.findall(r"<(?:button|nav)\b[^>]*>.*?</(?:button|nav)>", text, re.DOTALL | re.IGNORECASE)
        for snippet in ui_chrome:
            if EMOJI_RE.search(snippet):
                findings.append(
                    Finding(
                        "WARN",
                        "emoji-as-ui-icon",
                        "Emoji detected inside <button> or <nav>; Apple interfaces use SF Symbols or round-stroke SVGs.",
                    )
                )
                break

    # 10. Tabular numbers check
    if re.search(r"tabular-nums", text, re.IGNORECASE):
        findings.append(Finding("PASS", "typography-tabular-nums", "tabular-nums alignment enabled."))

    return findings


def audit_swift_file(path: Path, text: str) -> list[Finding]:
    findings: list[Finding] = []
    lines = text.splitlines()

    if re.search(r"\.linear\b", text):
        line_no = find_line(lines, re.compile(r"\.linear\b"))
        findings.append(
            Finding(
                "WARN",
                "swift-motion-linear",
                "`.linear` animation detected; prefer `.snappy`, `.smooth`, or `.bouncy` spring presets.",
                line_no,
            )
        )
    else:
        findings.append(Finding("PASS", "swift-motion", "No linear UI animations detected."))

    if re.search(r"style:\s*\.continuous|ContainerRelativeShape|capsule", text):
        findings.append(Finding("PASS", "swift-geometry", "Continuous/concentric Apple geometry used."))

    if re.search(r"\.monospacedDigit\(\)", text):
        findings.append(Finding("PASS", "swift-tabular-digits", "monospacedDigit() used for numeric stability."))

    return findings


def score_findings(findings: list[Finding]) -> int:
    score = 100
    for f in findings:
        if f.level == "FAIL":
            score -= 20
        elif f.level == "WARN":
            score -= 8
    return max(0, score)


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit files against Apple HIG & Liquid Glass 1:1 standards.")
    parser.add_argument("paths", nargs="+", help="Files or directories to audit")
    parser.add_argument("--strict", action="store_true", help="Exit with code 1 if any FAIL finding occurs")
    parser.add_argument("--json", action="store_true", help="Output audit results as JSON")
    args = parser.parse_args()

    files = collect_files(args.paths)
    if not files:
        print("No supported files (.html, .css, .jsx, .tsx, .swift) found.", file=sys.stderr)
        return 1

    total_fails = 0
    scores: list[int] = []
    report_files: list[dict[str, object]] = []

    for fpath in files:
        text = fpath.read_text(encoding="utf-8", errors="ignore")
        findings = audit_swift_file(fpath, text) if fpath.suffix.lower() == ".swift" else audit_web_file(fpath, text)
        file_score = score_findings(findings)
        scores.append(file_score)
        fails_in_file = sum(1 for item in findings if item.level == "FAIL")
        total_fails += fails_in_file

        if args.json:
            report_files.append(
                {
                    "path": str(fpath),
                    "score": file_score,
                    "fails": fails_in_file,
                    "findings": [asdict(item) for item in findings],
                }
            )
        else:
            print(f"\n=== {fpath} — Score: {file_score}/100 ===")
            for item in findings:
                loc = f" (line {item.line})" if item.line else ""
                print(f"  [{item.level}] {item.rule}{loc}: {item.message}")

    avg = round(sum(scores) / len(scores)) if scores else 0

    if args.json:
        print(
            json.dumps(
                {
                    "filesAudited": len(files),
                    "averageScore": avg,
                    "totalFails": total_fails,
                    "files": report_files,
                },
                indent=2,
            )
        )
    else:
        print(f"\nSummary: {len(files)} file(s) audited | Average Score: {avg}/100 | FAILs: {total_fails}")

    if args.strict and total_fails > 0:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
