#!/usr/bin/env bash
# Checks one pull request. Run by check-all.sh, with PR, HEAD, AUTHOR, OWNER and GH_REPO.
set -euo pipefail
OUT="${GITHUB_OUTPUT:-/dev/null}"
W="$(mktemp -d)"
no() { echo "::error::$1"; exit 1; }

[ -n "${SKIP_FETCH:-}" ] || git fetch --no-tags "https://github.com/$GH_REPO" "refs/pull/$PR/head"
git -c core.quotePath=true diff --no-renames --name-status "HEAD...$HEAD" > "$W/changed"
cat "$W/changed"

# The maintainer's own work on the repo. It passes, and is merged by hand.
if [ "$AUTHOR" = "$OWNER" ] && ! grep -qP '^A\tstudies/' "$W/changed"; then
  echo "Maintainer change, no new study in it."; exit 0
fi
if [ "$(wc -l < "$W/changed")" != 1 ] || ! grep -qP '^A\tstudies/\d{4}-\d{2}-\d{2}-[0-9a-f]{6}\.json$' "$W/changed"; then
  no "A contribution adds exactly one new file in studies/, made by the study prompt in the README. No other file can be changed."
fi
FILE="$(cut -f2 "$W/changed")"
[ "$(git ls-tree "$HEAD" "$FILE" | cut -d' ' -f1)" = 100644 ] || no "The study must be a plain file."
[ "$(git cat-file -s "$HEAD:$FILE")" -lt 1000000 ] || no "The study is over 1 MB."
STUDY="$W/$(basename "$FILE")"
git show "$HEAD:$FILE" > "$STUDY"
AUTHOR="$AUTHOR" node tools/check.mjs "$STUDY" || no "The study did not pass:"

# It passed. These two only decide whether it merges by itself or waits for a look.
SINCE="$(date -u -d '1 day ago' +%F)"
for f in studies/[0-9]*.json; do
  [ -e "$f" ] || continue
  if [ "$(jq -r '.by | ascii_downcase' "$f")" = "$(echo "$AUTHOR" | tr '[:upper:]' '[:lower:]')" ] && [[ ! "$(jq -r .date "$f")" < "$SINCE" ]]; then
    echo "::notice::Passed. This person already added a study in the last day, so the maintainer will merge it."; exit 0
  fi
done
# Many accounts at once can't flood the ranking either.
if [ "$(git log --since='1 day ago' --diff-filter=A --name-only --format= -- studies | grep -c '\.json$' || true)" -ge 20 ]; then
  echo "::notice::Passed. 20 studies were already added in the last day, so the maintainer will merge it."; exit 0
fi
CREATED="$(gh api "users/$AUTHOR" --jq .created_at)"
if [ "$(date -u -d "$CREATED" +%s)" -gt "$(date -u -d '30 days ago' +%s)" ]; then
  echo "::notice::Passed. The GitHub account is under 30 days old, so the maintainer will merge it."; exit 0
fi
echo "merge=yes" >> "$OUT"
echo "Passed. It will be merged by itself."
