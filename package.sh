#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"
Name="hide-family-recent-games"
rm -rf out
mkdir -p "out/$Name/dist"
cp plugin.json package.json README.md "out/$Name/"
cp dist/index.js "out/$Name/dist/"
(cd out && python3 -m zipfile -c "$Name.zip" "$Name")
