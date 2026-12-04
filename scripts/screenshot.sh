#!/usr/bin/env bash
# Capture a page at desktop (1440x900) and phone (390x844 @2x) sizes for the critique pass.
#
#   scripts/screenshot.sh http://localhost:5173/            -> ./shots/desktop.png, ./shots/mobile.png
#   scripts/screenshot.sh http://localhost:5173/ out/dir     -> out/dir/desktop.png, out/dir/mobile.png
#   STILL=1 scripts/screenshot.sh URL                         -> final states (prefers-reduced-motion)
#
# Uses an installed Chrome, Chromium or Edge in headless mode. Nothing is downloaded.
set -euo pipefail
url="${1:?usage: scripts/screenshot.sh URL [out-dir]}"
out="${2:-shots}"
mkdir -p "$out"

for c in "${CHROME:-}" \
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  "/Applications/Chromium.app/Contents/MacOS/Chromium" \
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" \
  "$(command -v google-chrome 2>/dev/null || true)" "$(command -v chromium 2>/dev/null || true)" "$(command -v chromium-browser 2>/dev/null || true)"; do
  if [ -n "$c" ] && [ -x "$c" ]; then chrome="$c"; break; fi
done
: "${chrome:?No Chrome, Chromium or Edge found. Set CHROME=/path/to/browser}"

flags=(--headless=new --hide-scrollbars --virtual-time-budget="${WAIT_MS:-9000}")
[ "${STILL:-0}" = "1" ] && flags+=(--force-prefers-reduced-motion)

"$chrome" "${flags[@]}" --window-size=1440,900 --screenshot="$out/desktop.png" "$url" >/dev/null 2>&1

# Headless Chrome keeps a minimum window width, so the phone view renders through a 390px iframe
# served from a throwaway local server (file:// pages cannot frame http:// pages).
dir="$(mktemp -d)"
printf '<!doctype html><html><body style="margin:0"><iframe src="%s" style="border:0;width:390px;height:844px;display:block"></iframe></body></html>' "$url" > "$dir/frame.html"
port=$(( 20000 + RANDOM % 20000 ))
python3 -m http.server "$port" --bind 127.0.0.1 --directory "$dir" >/dev/null 2>&1 &
srv=$!
trap 'kill $srv 2>/dev/null || true; rm -rf "$dir"' EXIT
sleep 0.6
"$chrome" "${flags[@]}" --force-device-scale-factor=2 --window-size=520,844 --screenshot="$out/mobile-raw.png" "http://127.0.0.1:$port/frame.html" >/dev/null 2>&1 || true
if command -v python3 >/dev/null && python3 -c "import PIL" 2>/dev/null; then
  python3 -c "from PIL import Image; Image.open('$out/mobile-raw.png').crop((0,0,780,1688)).save('$out/mobile.png')" && rm -f "$out/mobile-raw.png"
else
  mv "$out/mobile-raw.png" "$out/mobile.png"
fi
echo "Saved $out/desktop.png and $out/mobile.png"
