#!/usr/bin/env python3
"""
Design Craft Auditor — Brand-Agnostic Principles Checker (Zero Dependencies)

Audits .html, .css, .jsx, .tsx, .vue, .svelte, and .swift files against
universal design-engineering craft floors (focus rings, ink softness,
motion scale/easing floors, backdrop-filter hygiene, touch targets,
emoji-as-icon misuse, controls that do nothing or cannot be reached,
leftovers of a template, and accessibility media queries) without enforcing
Apple's visual brand, fonts, or colors.

It reads source files only. Contrast, layout and behaviour need the rendered
audit: node scripts/audit_page.mjs <url-or-file> shots --strict
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from dataclasses import asdict, dataclass
from pathlib import Path

SUPPORTED_EXTENSIONS = {".html", ".htm", ".css", ".js", ".ts", ".jsx", ".tsx", ".vue", ".svelte", ".swift"}

EMOJI_RE = re.compile(r"[\U0001F300-\U0001FAFF\U00002600-\U000027BF]")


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


MARKUP = {".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte"}

# (level, rule, pattern, message): slips that are visible in the markup itself
MARKUP_RULES: list[tuple[str, str, re.Pattern[str], str]] = [
    ("FAIL", "img-alt-missing", re.compile(r"<img\b(?![^>]*\balt\b)(?![^>]*\{\.\.\.)[^>]*>", re.I | re.S),
     "`<img>` without `alt`; describe the picture, or use alt=\"\" for decoration."),
    ("FAIL", "click-only", re.compile(r"<(?:div|span|li|img|p|section|article|td)\b(?![^>]*\brole=)(?=[^>]*\s(?:onclick|@click|v-on:click|on:click)\s*=)[^>]*>", re.I | re.S),
     "Click handler on an element the keyboard cannot reach; use `<button>` or `<a href>`."),
    ("FAIL", "zoom-disabled", re.compile(r"user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?:\.0)?\b", re.I),
     "The viewport tag stops people from zooming in; remove maximum-scale and user-scalable."),
    ("WARN", "handler-empty", re.compile(r"\bon(?:Click|Submit)=\{\s*\(?\w*\)?\s*=>\s*(?:\{\s*\}|console\.log\([^)]*\)|undefined|null)\s*\}|\b(?:onclick|@click)=\"(?:\s*|return false;?|alert\([^\"]*\))\"", re.I),
     "The control has a handler that does nothing useful; wire it up, or disable it and say why."),
    ("WARN", "title-default", re.compile(r"<title>\s*(?:Document|Vite \+ .*?|Vite App|React App|Create Next App|Untitled.*?|Title|)\s*</title>", re.I),
     "Default page title; name the page and the product."),
    ("WARN", "template-leftover", re.compile(r"lorem ipsum|\bJohn Doe\b|\bJane Doe\b|>\s*(?:Card|Section|Feature|Page) (?:title|heading)\s*<|via\.placeholder\.com|placehold\.co|picsum\.photos", re.I),
     "Template text or a placeholder picture left in; use the product's own content."),
]


def audit_markup(text: str) -> list[Finding]:
    findings: list[Finding] = []
    for level, rule, pattern, message in MARKUP_RULES:
        hits = [text.count("\n", 0, m.start()) + 1 for m in pattern.finditer(text)]
        if hits:
            where = f" ({len(hits)} places, lines {', '.join(map(str, hits[:5]))})" if len(hits) > 1 else ""
            findings.append(Finding(level, rule, message + where, hits[0]))
    dead = len(re.findall(r"""href=["']#["']""", text))
    if dead >= 3:
        findings.append(Finding("WARN", "dead-links", f"{dead} links go nowhere (href=\"#\"); point them at real sections or remove them."))
    return findings


def audit_web_file(path: Path, text: str) -> list[Finding]:
    findings: list[Finding] = []
    lines = text.splitlines()
    is_dense_desktop = "desktop" in path.name.lower() or "dense" in path.name.lower()

    # 1. Pure #000 text ink on light web surfaces
    pure_black_text = re.compile(
        r"(?:^|[;{\s])color\s*:\s*(?:#000\b|#000000\b|rgb\(\s*0\s*,\s*0\s*,\s*0\s*\))",
        re.IGNORECASE,
    )
    for idx, line in enumerate(lines, start=1):
        if pure_black_text.search(line):
            findings.append(
                Finding(
                    "WARN",
                    "ink-pure-black",
                    "Pure #000000 text ink detected; prefer deep neutral ink (e.g. #18181B or #1D1D1F) to reduce halation.",
                    idx,
                )
            )
            break

    # 2. Stripped focus outlines without :focus-visible replacement (Blocking A11y)
    if re.search(r"outline\s*:\s*(?:none|0)\b", text, re.IGNORECASE):
        if not re.search(r":focus-visible", text, re.IGNORECASE):
            line_no = find_line(lines, re.compile(r"outline\s*:\s*(?:none|0)\b", re.IGNORECASE))
            findings.append(
                Finding(
                    "FAIL",
                    "focus-outline-stripped",
                    "`outline: none/0` found without a `:focus-visible` ring replacement (blocking accessibility issue).",
                    line_no,
                )
            )
        else:
            findings.append(Finding("PASS", "focus-visible-ring", "`:focus-visible` keyboard focus styling present."))

    # 3. Linear UI transitions (exclude spinners)
    linear_re = re.compile(r"transition[^;]*\blinear\b", re.IGNORECASE)
    for idx, line in enumerate(lines, start=1):
        if linear_re.search(line) and "spin" not in line.lower():
            findings.append(
                Finding(
                    "FAIL",
                    "motion-linear",
                    "Linear UI transition detected; use eased or spring curves (e.g. cubic-bezier(0.2, 0.8, 0.2, 1)).",
                    idx,
                )
            )
            break

    # 4. Scaling UI from 0 (recommend 0.95-0.97 floor)
    scale_zero_re = re.compile(r"scale\(\s*0(?:\.0+)?\s*\)", re.IGNORECASE)
    for idx, line in enumerate(lines, start=1):
        if scale_zero_re.search(line):
            findings.append(
                Finding(
                    "WARN",
                    "motion-scale-zero",
                    "`scale(0)` detected; enter popovers/menus from `scale(0.95)`-`scale(0.97)` anchored at transform-origin.",
                    idx,
                )
            )
            break

    # 5. Reduce Motion safeguard
    if re.search(r"transition|@keyframes|animation", text, re.IGNORECASE):
        if re.search(r"prefers-reduced-motion", text, re.IGNORECASE):
            findings.append(Finding("PASS", "a11y-reduced-motion", "prefers-reduced-motion safeguard present."))
        else:
            findings.append(
                Finding(
                    "WARN",
                    "a11y-reduced-motion",
                    "Animations/transitions used without `@media (prefers-reduced-motion: reduce)`.",
                )
            )

    # 6. Translucent chrome hygiene (Safari prefix, reduced transparency, chrome-only rule)
    has_backdrop = bool(re.search(r"backdrop-filter\s*:", text, re.IGNORECASE))
    if has_backdrop:
        if re.search(r"-webkit-backdrop-filter\s*:", text, re.IGNORECASE):
            findings.append(Finding("PASS", "glass-safari-prefix", "-webkit-backdrop-filter paired with backdrop-filter."))
        else:
            line_no = find_line(lines, re.compile(r"backdrop-filter\s*:", re.IGNORECASE))
            findings.append(
                Finding(
                    "FAIL",
                    "glass-safari-prefix",
                    "Missing `-webkit-backdrop-filter` before `backdrop-filter` (required for Safari).",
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
                    "`backdrop-filter` used without `@media (prefers-reduced-transparency: reduce)` opaque fallback.",
                )
            )

        blocks = re.findall(r"([.#][a-zA-Z0-9_-]+)\s*\{([^}]*)\}", text, re.DOTALL)
        for selector, body in blocks:
            if re.search(r"backdrop-filter", body, re.IGNORECASE) and re.search(
                r"(?:row|list-item|article|feed|table|content-card)", selector, re.IGNORECASE
            ):
                findings.append(
                    Finding(
                        "WARN",
                        "glass-on-content",
                        f"Blur detected on content selector '{selector}'; keep translucency strictly on floating chrome.",
                    )
                )

    # 7. Harsh opaque drop shadows on light surfaces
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
                    "Harsh opaque drop shadow (alpha >= 0.5) on light UI; use layered soft ambient/contact shadows + 1px rim.",
                    idx,
                )
            )
            break

    # 8. Small touch targets (< 36px fixed height on buttons/tabs)
    if not is_dense_desktop:
        btn_blocks = re.findall(
            r"((?:button|\.(?:btn|tab-item|icon-btn))[^{]*)\{([^}]*)\}",
            text,
            re.DOTALL | re.IGNORECASE,
        )
        for selector, body in btn_blocks:
            h_match = re.search(r"(?:^|[;\s])height\s*:\s*(\d+)px", body, re.IGNORECASE)
            if h_match and int(h_match.group(1)) < 36 and "min-height" not in body.lower():
                findings.append(
                    Finding(
                        "WARN",
                        "touch-target-small",
                        f"Selector '{selector.strip()}' sets fixed height {h_match.group(1)}px (< 44px touch target floor; also breaks 200% zoom).",
                    )
                )
                break

    # 8b. Sideways scroll hidden instead of fixed, and full-height screens cut by the phone's browser bar
    hidden = re.compile(r"(?:^|[},\s])(?:html|body)[^{}]*\{[^}]*overflow-x\s*:\s*hidden", re.IGNORECASE)
    if hidden.search(text):
        findings.append(
            Finding(
                "WARN",
                "overflow-hidden-page",
                "`overflow-x: hidden` on the page hides content that does not fit; let the wide child wrap or shrink.",
                text.count("\n", 0, hidden.search(text).start()) + 1,
            )
        )
    if re.search(r"(?<![\w-])height\s*:\s*100vh|\bh-screen\b", text) and not re.search(r"100[ds]vh|\bh-[ds]vh\b", text):
        findings.append(
            Finding(
                "WARN",
                "viewport-height",
                "`height: 100vh` is taller than the visible screen on phones; add `height: 100dvh` after it.",
                find_line(lines, re.compile(r"(?<![\w-])height\s*:\s*100vh|\bh-screen\b")),
            )
        )

    # 9. Emoji used as UI chrome inside <button> or <nav>
    if path.suffix.lower() in MARKUP:
        findings.extend(audit_markup(text))
        ui_chrome = re.findall(r"<(?:button|nav)\b[^>]*>.*?</(?:button|nav)>", text, re.DOTALL | re.IGNORECASE)
        for snippet in ui_chrome:
            if EMOJI_RE.search(snippet):
                findings.append(
                    Finding(
                        "WARN",
                        "emoji-as-ui-icon",
                        "Raw emoji found inside <button> or <nav>; use crisp monochrome vector icons matching text weight.",
                    )
                )
                break

    # 10. AI-Slop Tells: purple/indigo SaaS gradients, buzzword filler, decorative animate-pulse
    purple_grad_re = re.compile(
        r"(?:linear-gradient\([^)]*(?:#6366f1|#7c3aed|#8b5cf6|#a855f7|#6d28d9|#4f46e5)[^)]*(?:#ec4899|#06b6d4|#a855f7)|from-(?:indigo|violet|purple)-\d{3}.*to-(?:purple|pink|cyan)-\d{3})",
        re.IGNORECASE,
    )
    for idx, line in enumerate(lines, start=1):
        if purple_grad_re.search(line):
            findings.append(
                Finding(
                    "WARN",
                    "ai-slop-purple-gradient",
                    "Cliche purple/indigo gradient detected; replace with neutral/parchment/obsidian canvas + 1 surgical accent.",
                    idx,
                )
            )
            break

    if path.suffix.lower() in {".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte"}:
        buzzword_re = re.compile(
            r"\b(?:supercharge your|revolutionize your|next-gen|seamlessly)\b|let's go!!|are you sure\?",
            re.IGNORECASE,
        )
        for idx, line in enumerate(lines, start=1):
            if buzzword_re.search(line):
                findings.append(
                    Finding(
                        "WARN",
                        "ai-slop-buzzword-copy",
                        "Generic AI marketing/alert copy detected; use concrete metrics and specific imperative verbs.",
                        idx,
                    )
                )
                break

        for idx, line in enumerate(lines, start=1):
            if "animate-pulse" in line and not re.search(r"skeleton|loading|placeholder", line, re.IGNORECASE):
                findings.append(
                    Finding(
                        "WARN",
                        "ai-slop-animate-pulse",
                        "Decorative `animate-pulse` on non-skeleton element; use crisp static status pills or subtle deliberate motion.",
                        idx,
                    )
                )
                break

    # 11. Real-time WebGL / Shader hygiene checks
    if re.search(r"getContext\s*\(\s*['\"]webgl2?['\"]", text, re.IGNORECASE):
        if re.search(r"webglcontextlost", text, re.IGNORECASE):
            findings.append(Finding("PASS", "webgl-context-lost", "WebGL context-loss handler present."))
        else:
            findings.append(
                Finding(
                    "WARN",
                    "webgl-context-lost",
                    "WebGL canvas missing `webglcontextlost` recovery/fallback listener.",
                )
            )
        if re.search(r"prefers-reduced-motion", text, re.IGNORECASE):
            findings.append(Finding("PASS", "webgl-reduced-motion", "WebGL checks `prefers-reduced-motion` to freeze motion."))
        else:
            findings.append(
                Finding(
                    "FAIL",
                    "webgl-reduced-motion",
                    "WebGL loop must check `prefers-reduced-motion` and render a composed static frame.",
                )
            )
        if re.search(r"IntersectionObserver|visibilitychange", text, re.IGNORECASE):
            findings.append(Finding("PASS", "webgl-offscreen-pause", "WebGL pauses off-screen or hidden tabs."))
        else:
            findings.append(
                Finding(
                    "WARN",
                    "webgl-offscreen-pause",
                    "WebGL loop lacks `IntersectionObserver` or `visibilitychange` pause (wastes GPU off-screen).",
                )
            )
        if re.search(r"Math\.min\s*\([^)]*devicePixelRatio", text, re.IGNORECASE):
            findings.append(Finding("PASS", "webgl-dpr-cap", "WebGL caps `devicePixelRatio` to protect GPU frame budget."))
        else:
            findings.append(
                Finding(
                    "WARN",
                    "webgl-dpr-cap",
                    "WebGL canvas should cap `devicePixelRatio` (e.g. `Math.min(devicePixelRatio || 1, 1.75)`).",
                )
            )

    # 12. Positive craft signals
    if re.search(r"tabular-nums", text, re.IGNORECASE):
        findings.append(Finding("PASS", "typography-tabular-nums", "`tabular-nums` enabled for numeric stability."))
    if re.search(r"text-wrap\s*:\s*balance", text, re.IGNORECASE):
        findings.append(Finding("PASS", "typography-wrap-balance", "`text-wrap: balance` enabled for headlines."))
    if re.search(r"prefers-color-scheme\s*:\s*dark|data-theme=[\"']dark[\"']|\.dark\b", text, re.IGNORECASE):
        findings.append(Finding("PASS", "dark-mode-support", "Dark mode styling rules present."))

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
        findings.append(Finding("PASS", "swift-geometry", "Continuous/concentric geometry used."))

    if re.search(r"\.monospacedDigit\(\)", text):
        findings.append(Finding("PASS", "swift-tabular-digits", "`monospacedDigit()` used for numeric stability."))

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
    parser = argparse.ArgumentParser(description="Audit UI code against universal design-engineering craft floors.")
    parser.add_argument("paths", nargs="+", help="Files or directories to audit")
    parser.add_argument("--strict", action="store_true", help="Exit with code 1 if any FAIL finding occurs")
    parser.add_argument("--json", action="store_true", help="Output structured JSON report")
    args = parser.parse_args()

    files = collect_files(args.paths)
    if not files:
        print("No supported files (.html, .css, .jsx, .tsx, .vue, .svelte, .swift) found.", file=sys.stderr)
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
