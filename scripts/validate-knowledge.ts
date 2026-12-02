/**
 * 判断と失敗の記録（docs/knowledge/*.md）のファイル名と書式を検査する。
 *
 * - ファイル名は `<接頭語>-<話題>.md`（話題は英小文字・数字・ハイフン）
 * - 1行目は `# 見出し`、その後に `キーワード：` の行
 * - 記録の見出しは `## YYYY-MM 見出し`、新しい順
 * - 同じフォルダの .md へのリンク切れがない
 *
 * Usage: npx tsx scripts/validate-knowledge.ts
 * 決まりは docs/knowledge/README.md
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { resolve, join, dirname, normalize } from 'node:path'

/** 接頭語。増やすときは docs/knowledge/README.md の表も直す */
export const PREFIXES = ['error', 'uiux', 'data', 'process', 'scope', 'arch'] as const

const NAME_RE = new RegExp(`^(${PREFIXES.join('|')})-[a-z0-9]+(-[a-z0-9]+)*\\.md$`)

/** 1ファイルを検査し、問題の一覧を返す（問題がなければ空） */
export function validateKnowledgeFile(name: string, content: string): string[] {
  const errors: string[] = []
  if (!NAME_RE.test(name)) {
    errors.push(`ファイル名が「<接頭語>-<話題>.md」の形ではありません（接頭語: ${PREFIXES.join(', ')}）`)
  }
  const lines = content.split('\n')
  if (!/^# \S/.test(lines[0] ?? '')) errors.push('1行目が「# 見出し」ではありません')
  if (!lines.some((l) => /^キーワード：\S/.test(l))) errors.push('「キーワード：」の行がありません')

  const headings = lines.filter((l) => l.startsWith('## '))
  if (headings.length === 0) errors.push('記録（## YYYY-MM 見出し）が1件もありません')
  const months: string[] = []
  for (const h of headings) {
    const m = /^## (\d{4}-(0[1-9]|1[0-2])) \S/.exec(h)
    if (!m) errors.push(`見出しが「## YYYY-MM 見出し」の形ではありません: ${h}`)
    else months.push(m[1])
  }
  for (let i = 1; i < months.length; i++) {
    if (months[i] > months[i - 1]) {
      errors.push(`記録が新しい順になっていません（${months[i - 1]} の後に ${months[i]}）`)
      break
    }
  }
  return errors
}

/** 同じフォルダ内の相対リンク（.md）が存在するか */
export function findBrokenLinks(dir: string, name: string, content: string): string[] {
  const broken: string[] = []
  for (const m of content.matchAll(/\]\(([^)#\s]+\.md)(#[^)]*)?\)/g)) {
    const target = m[1]
    if (/^[a-z]+:/.test(target)) continue
    const p = normalize(join(dir, dirname(name), target))
    if (!existsSync(p)) broken.push(target)
  }
  return broken
}

function main() {
  const dir = resolve('docs/knowledge')
  const files = readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md').sort()
  let failed = 0
  for (const f of files) {
    const content = readFileSync(join(dir, f), 'utf-8')
    const errors = [
      ...validateKnowledgeFile(f, content),
      ...findBrokenLinks(dir, f, content).map((l) => `リンク先がありません: ${l}`),
    ]
    if (errors.length) {
      failed++
      console.error(`✗ ${f}`)
      for (const e of errors) console.error(`  - ${e}`)
    }
  }
  console.log(`Validated ${files.length} knowledge file(s)`)
  if (failed) {
    console.error(`\n${failed} file(s) have problems. 決まりは docs/knowledge/README.md`)
    process.exit(1)
  }
  console.log('\nAll knowledge files are valid.')
}

if (process.argv[1] && resolve(process.argv[1]) === resolve('scripts/validate-knowledge.ts')) {
  main()
}
