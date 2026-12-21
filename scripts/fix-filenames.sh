#!/usr/bin/env bash
# Fix file names such as "index (1).html" that appear when files are downloaded
# twice or uploaded from a folder that already held a copy.
#
# Usage (from the repository root, in Git Bash, macOS or Linux):
#   bash scripts/fix-filenames.sh            # scan and fix, then stage the changes
#   bash scripts/fix-filenames.sh --check    # only report; exit 1 if problems exist
#
# Rules
#   name (N).ext  ->  name.ext   (also "name (N)" without an extension)
#   If name.ext already exists and is identical, the duplicate is removed.
#   If name.ext exists but differs, the "(N)" copy is treated as the newer upload
#   and replaces it. Every action is printed.
set -euo pipefail

MODE="fix"
[ "${1:-}" = "--check" ] && MODE="check"

in_git=false
git rev-parse --is-inside-work-tree >/dev/null 2>&1 && in_git=true

found=0
while IFS= read -r -d '' f; do
  base="$(basename "$f")"
  dir="$(dirname "$f")"
  # strip " (N)" before the extension, or at the end when there is none
  clean="$(printf '%s' "$base" | sed -E 's/ \([0-9]+\)(\.[^.]+)?$/\1/')"
  [ "$clean" = "$base" ] && continue
  found=$((found + 1))
  target="$dir/$clean"
  if [ "$MODE" = "check" ]; then
    echo "PROBLEM  $f  ->  should be  $target"
    continue
  fi
  if [ -e "$target" ]; then
    if cmp -s "$f" "$target"; then
      echo "REMOVE   $f  (identical copy of $target)"
      if $in_git && git ls-files --error-unmatch "$f" >/dev/null 2>&1; then git rm -q -- "$f"; else rm -- "$f"; fi
      continue
    fi
    echo "REPLACE  $target  with newer  $f"
    if $in_git && git ls-files --error-unmatch "$target" >/dev/null 2>&1; then git rm -q -- "$target"; else rm -- "$target"; fi
  else
    echo "RENAME   $f  ->  $target"
  fi
  if $in_git && git ls-files --error-unmatch "$f" >/dev/null 2>&1; then git mv -- "$f" "$target"; else mv -- "$f" "$target"; $in_git && git add -- "$target"; fi
done < <(find . -path ./.git -prune -o -type f -regextype posix-extended -regex '.* \([0-9]+\)(\.[^./]+)?$' -print0)

# GitHub Pages needs these at the root
for need in index.html 404.html .nojekyll; do
  [ -e "$need" ] || echo "WARNING  $need is missing at the repository root"
done

if [ "$found" -eq 0 ]; then
  echo "OK: no duplicated file names found."
  exit 0
fi
if [ "$MODE" = "check" ]; then
  echo "$found file(s) need fixing. Run: bash scripts/fix-filenames.sh"
  exit 1
fi
echo "Fixed $found file(s). Review with 'git status', then: git commit -m \"Fix file names\" && git push"
