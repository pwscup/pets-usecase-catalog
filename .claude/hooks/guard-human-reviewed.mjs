#!/usr/bin/env node
/**
 * PreToolUse フック：AI が review_status を "human_reviewed" にする書き込みを止める。
 *
 * human_reviewed は人が出典と照合したときだけ付ける（docs/howto/review-case.md）。
 * CLAUDE.md の文章だけでは守れないので、Claude Code のツール呼び出しの手前で止める。
 *
 * - Write / Edit：public/cases/<id>/case.json と public/resources/<id>.json が対象。
 *   書き込み後の human_reviewed の数が、書き込み前より増えるときだけ止める
 *   （人が付けた human_reviewed の事例で、周りの文を直すのは止めない。下げるのも止めない）
 * - Bash：書き込みの形（sed -i、リダイレクト、json.dump など）があり、かつ
 *   review_status に human_reviewed を代入する形か、public/cases・public/resources と human_reviewed の両方が
 *   出てくるときに止める（読むだけの grep は止めない）
 *
 * これは事故を防ぐ柵で、権限の境界ではない。最後の砦は PR のレビュー。
 * 入力：stdin に Claude Code のフック JSON。止めるときは終了コード 2 と stderr の理由。
 */
import { readFileSync, existsSync } from 'node:fs'

const TARGET = /(^|\/)public\/(cases\/[^/]+\/case\.json|resources\/[^/]+\.json)$/
const STATUS = /"review_status"\s*:\s*"human_reviewed"/g
const ASSIGN = /review_status[\\'"\]]*\s*[:=]\s*\\?['"]human_reviewed/
const WRITES = /(sed\s+(-[a-zA-Z]*i|--in-place)|perl\s+-[a-zA-Z]*i|\btee\b|(?<![=-])>\s*[^&\s=>]|\bwriteFile|json\.dump|open\([^)]*['"][wa]['"]|\.write\()/

const count = (s) => (s ? (s.match(STATUS) || []).length : 0)

function deny(reason) {
  process.stderr.write(
    `${reason}\nhuman_reviewed は人が出典と照合したときだけ付けます。AI は ai_reviewed までにしてください（CLAUDE.md の4、docs/howto/review-case.md）。\n`,
  )
  process.exit(2)
}

let input
try {
  input = JSON.parse(readFileSync(0, 'utf-8'))
} catch {
  process.exit(0)
}
const tool = input.tool_name
const ti = input.tool_input || {}

if (tool === 'Write' || tool === 'Edit' || tool === 'MultiEdit') {
  const path = ti.file_path || ''
  if (!TARGET.test(path)) process.exit(0)
  if (tool === 'Write') {
    const before = existsSync(path) ? count(readFileSync(path, 'utf-8')) : 0
    if (count(ti.content) > before) deny(`${path} の review_status を human_reviewed にする書き込みを止めました。`)
  } else {
    const edits = tool === 'MultiEdit' ? ti.edits || [] : [ti]
    for (const e of edits) {
      if (count(e.new_string) > count(e.old_string)) {
        deny(`${path} の review_status を human_reviewed にする編集を止めました。`)
      }
    }
  }
  process.exit(0)
}

if (tool === 'Bash') {
  const cmd = ti.command || ''
  const touchesData = /public\/(cases|resources)\b/.test(cmd) && /human_reviewed/.test(cmd)
  if ((ASSIGN.test(cmd) || touchesData) && WRITES.test(cmd)) {
    deny('review_status に human_reviewed を書き込むコマンドを止めました。')
  }
}
process.exit(0)
