#!/bin/bash
# Puts the Expatrocious stack page live, free, on GitHub Pages: https://expatrocious.github.io
# Run it yourself once (publishing a new public repo is your call):  ~/Projects/expatrocious-site/go-live.sh
# What it does: makes the public repo Expatrocious/expatrocious.github.io from this folder and pushes it.
# GitHub turns Pages on by itself for a repo named <user>.github.io; the site is up a minute or two later.
# Nothing personal is in this folder: no name, no location, no home paths (checked 12/3).
set -euo pipefail
cd "$(dirname "$0")"
REPO=Expatrocious/expatrocious.github.io

if ! git rev-parse --git-dir >/dev/null 2>&1; then
  git init -q -b main
  git add -A
  git -c user.name=Expatrocious -c user.email=92207774+Expatrocious@users.noreply.github.com \
    commit -q -m "Stack page and the free Stack & Config Vault"
fi

if gh repo view "$REPO" >/dev/null 2>&1; then
  git remote get-url origin >/dev/null 2>&1 || git remote add origin "https://github.com/$REPO.git"
  git push -u origin main
else
  gh repo create "$REPO" --public --source . --push \
    --description "Self-hosted, model-agnostic AI builds that replace subscriptions. Free code and my exact stack." \
    --homepage "https://expatrocious.github.io"
fi

echo
echo "Done. In a minute or two: https://expatrocious.github.io"
echo "Tell Claude it's live: it adds the link to the bios, the READMEs and the pinned comments."
