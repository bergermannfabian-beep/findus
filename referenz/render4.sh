#!/bin/sh
# Renders the four all-fours sheets (black Murphy) to out/. Usage: sh render4.sh
cd "$(dirname "$0")"
for s in A B C D; do
  google-chrome --headless=new --no-sandbox --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=3840,2160 --screenshot="out/tmp_$s.png" "file://$PWD/sheets4.html?sheet=$s" >/dev/null 2>&1 && mv "out/tmp_$s.png" "out/Murphy4-$s.png"
done
