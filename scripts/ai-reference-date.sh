#!/bin/sh
# Pre-commit: when the AI reference page or its content is part of a commit,
# set its "Checked" date (content/ai-reference.ts) to today and add it back.
CHANGED=$(git diff --cached --name-only -- content/ai-reference.ts 'app/[locale]/ai-reference/page.tsx' app/llms.txt/route.ts)
[ -z "$CHANGED" ] && exit 0
TODAY=$(LC_ALL=en_GB.UTF-8 date "+%-d %B %Y")
sed -i '' -E "s/^export const checked = \".*\";/export const checked = \"$TODAY\";/" content/ai-reference.ts
git add content/ai-reference.ts
