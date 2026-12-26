#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Builds the Linux download for a release: dist/SonaGameShows-Linux.tar.gz
# and dist/SonaGameShows-Linux-Installer.sh.
#   bash scripts/make-linux-download.sh [TAG]     (default: the newest tag)
# The download holds the app's code from TAG, with the Linux installer
# scripts from the current branch. The starter "sona-game-shows" at the top runs it.
set -euo pipefail
cd "$(dirname "$0")/.."
TAG=${1:-$(git describe --tags --abbrev=0)}
OUT=dist; mkdir -p "$OUT"
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
git archive --prefix=SonaGameShows/ "$TAG" | tar x -C "$W"
mkdir -p "$W/SonaGameShows/scripts"
cp scripts/build-linux.sh scripts/linux-installer.sh scripts/make-linux-download.sh "$W/SonaGameShows/scripts/"
cp sona-game-shows "$W/SonaGameShows/sona-game-shows"
# Only the starter and the .sh scripts may be marked as programs.
find "$W/SonaGameShows" -type f ! -name '*.sh' -exec chmod a-x {} +
chmod +x "$W/SonaGameShows/sona-game-shows" "$W/SonaGameShows"/scripts/*.sh
tar czf "$OUT/SonaGameShows-Linux.tar.gz" --owner=0 --group=0 --sort=name -C "$W" SonaGameShows
cp scripts/linux-installer.sh "$OUT/SonaGameShows-Linux-Installer.sh"
echo "Made $OUT/SonaGameShows-Linux.tar.gz and $OUT/SonaGameShows-Linux-Installer.sh from $TAG."
