#!/usr/bin/env bash
# PreToolUse フック：Claude Code が git commit する前に、データの検査3種を流す。
# どれかが落ちたら終了コード 2 でコミットを止め、出力を Claude に返す。
# test と build は重いので、ここでは流さない（PR の前に通す。docs/reference/commands.md）。
set -u
cmd=$(jq -r '.tool_input.command // ""')
# git commit を含むコマンドだけが対象（git commit-tree などは除く）
if ! printf '%s' "$cmd" | grep -Eq '(^|[;&|[:space:]])git([[:space:]]+(-[Cc][[:space:]]+[^[:space:]]+|-[^[:space:]]+))*[[:space:]]+commit([[:space:]]|$)'; then
  exit 0
fi
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0
out=""
failed=0
for s in validate-cases validate-resources validate-knowledge; do
  if ! r=$(npx --no-install tsx "scripts/$s.ts" 2>&1); then
    failed=1
    out+=$'\n'"== scripts/$s.ts が落ちました =="$'\n'"$(printf '%s\n' "$r" | grep -v '^npm notice' | tail -40)"
  fi
done
if [ "$failed" -ne 0 ]; then
  printf 'コミットの前の検査で問題が見つかったので、コミットを止めました。直してからコミットしてください。%s\n' "$out" >&2
  exit 2
fi
exit 0
