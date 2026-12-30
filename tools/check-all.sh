#!/usr/bin/env bash
# Run by the "Study check" workflow on main: check each open pull request once per commit.
set -uo pipefail
NAME="Study check"
merged=
gh api "repos/$GH_REPO/pulls?state=open&base=main&per_page=100" \
  --jq '.[] | select(.draft | not) | [.number, .head.sha, .user.login] | @tsv' > /tmp/pulls || exit 1
while IFS=$'\t' read -r PR HEAD AUTHOR; do
  if [ "$PR" != "${AGAIN:-}" ] && [ "$(gh api "repos/$GH_REPO/commits/$HEAD/status" --jq "[.statuses[] | select(.context == \"$NAME\")] | length")" != 0 ]; then continue; fi
  echo "::group::Pull request $PR by $AUTHOR"
  : > /tmp/out
  if PR=$PR HEAD=$HEAD AUTHOR=$AUTHOR GITHUB_OUTPUT=/tmp/out bash tools/pr-check.sh > /tmp/log 2>&1; then
    state=success; text="$(grep -oP '(?<=^::notice::).*' /tmp/log || tail -1 /tmp/log)"
  else
    state=failure; text="Not accepted. The reasons are in the comment."
  fi
  cat /tmp/log; echo "::endgroup::"
  gh api "repos/$GH_REPO/statuses/$HEAD" -f state="$state" -f context="$NAME" -f description="${text:0:140}" --silent
  if [ "$state" = failure ]; then
    { echo "The study check did not accept this:"; echo; echo '~~~'; sed -n -e 's/^::error:://p' -e '/^  - /p' /tmp/log | tr -d '~' | head -40; echo '~~~'
      echo; echo "Fix it with the study tool, push to the same branch, then comment \`/check\`. Editing the file by hand does not work."; } > /tmp/say
    gh api "repos/$GH_REPO/issues/$PR/comments" -F body=@/tmp/say --silent
  elif grep -qx merge=yes /tmp/out; then
    # Only the exact commit that was checked can be merged.
    if gh pr merge "$PR" --squash --match-head-commit "$HEAD" --subject "Study by $AUTHOR (#$PR)" --body ""; then merged=1; git pull -q --ff-only origin main || true; fi
  fi
done < /tmp/pulls
if [ -n "$merged" ]; then gh workflow run build.yml --ref main; fi
