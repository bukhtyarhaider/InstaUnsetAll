#!/bin/sh
set -eu

project_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
version=$(sed -n 's/.*"version": "\([^"]*\)".*/\1/p' "$project_dir/manifest.json" | head -n 1)
store_zip="$project_dir/chrome-web-store/Unsend-This-Chat-for-Instagram-v${version}.zip"
distribution_zip="$project_dir/Unsend-This-Chat-for-Instagram.zip"

cd "$project_dir"

python3 chrome-web-store/build_assets.py

rm -f "$store_zip" "$distribution_zip"

zip -q "$store_zip" \
  manifest.json background.js content.js popup.html popup.css popup.js \
  assets/brand-mark.png assets/paper-texture.png \
  assets/icon-16.png assets/icon-32.png assets/icon-48.png assets/icon-128.png

zip -q "$distribution_zip" \
  manifest.json background.js content.js popup.html popup.css popup.js README.md PRIVACY.md \
  assets/brand-mark.png assets/paper-texture.png \
  assets/icon-16.png assets/icon-32.png assets/icon-48.png assets/icon-128.png

unzip -t "$store_zip"
unzip -t "$distribution_zip"
