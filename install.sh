#!/bin/sh
set -eu
cd "$(dirname "$0")"
mods="${HERDR_APP_HOME:-$HOME/.config/herdr-app}/mods"
mkdir -p "$mods"
for name in file-editor editor-links; do
  if [ -e "$mods/$name" ]; then echo "Already installed: $mods/$name" >&2; exit 1; fi
done
herdr-app check "$PWD/mods/file-editor"
for name in file-editor editor-links; do
  mkdir "$mods/$name"
  cp "mods/$name"/* "$mods/$name/"
done
