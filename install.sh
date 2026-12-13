#!/bin/sh
set -eu
cd "$(dirname "$0")"
home="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"
mods="$home/mods"
tmp=$(mktemp -d "$home/.editor.XXXXXXXX")
trap 'rm -rf "$tmp"' EXIT

panel="$tmp/editor-files"
mkdir "$panel" "$tmp/file-editor" "$tmp/editor-links"
cp "$mods/files/main.js" "$mods/files/"*.svg "$panel/"
cp editor-files/mod.json editor-files/*.mjs "$panel/"
(cd "$panel" && patch -f -F 0 -p1) < editor-files/mod.patch
cp mods/file-editor/*.js mods/file-editor/*.mjs mods/file-editor/mod.json mods/file-editor/html-preview.py "$tmp/file-editor/"
cp mods/editor-links/link.js mods/editor-links/mod.json "$tmp/editor-links/"
herdr-app check "$panel"
herdr-app check "$tmp/file-editor"

layout="$home/layouts/file-editor.json"
if [ ! -e "$layout" ]; then
  main="$home/layouts/main.json"
  if [ "$(grep -c '"mod": "files"' "$main")" != 1 ]; then
    echo "Expected one Files panel in $main" >&2
    exit 1
  fi
  sed 's/"mod": "files"/"mod": "editor-files"/' "$main" > "$tmp/file-editor.json"
fi

# Reuse matching standalone installs without replacing local changes.
for name in file-editor editor-links editor-files; do
  [ -e "$mods/$name" ] || continue
  for file in "$tmp/$name"/*; do
    case ${file##*/} in gpui-kit.d.ts|jsconfig.json) continue;; esac
    if ! cmp -s "$file" "$mods/$name/${file##*/}"; then
      echo "Existing mod differs: $mods/$name. Back it up and move it before installing." >&2
      exit 1
    fi
  done
done
for name in file-editor editor-links editor-files; do
  [ -e "$mods/$name" ] || mv "$tmp/$name" "$mods/$name"
done
[ -e "$layout" ] || mv "$tmp/file-editor.json" "$layout"
echo "To use the editor layout: herdr-app do layout.switch '{\"name\":\"file-editor\"}'"
