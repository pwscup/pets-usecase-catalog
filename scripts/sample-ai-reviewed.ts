/**
 * AIレビュー済み（review_status: "ai_reviewed"）の事例と参考資料から、
 * 月1回の抜き取り確認の対象を無作為に選び、Issue に貼れる Markdown で出力する。
 *
 * 種（seed）に年月を使うので、同じ月に誰が実行しても同じ結果になる。
 * 人が確かめたものは human_reviewed に上がるので、次の月からは自然に対象外になる。
 *
 * Usage: npx tsx scripts/sample-ai-reviewed.ts [--month YYYY-MM] [--count 10]
 * 手順は docs/howto/audit-ai-reviews.md
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { resolve, join } from 'node:path'

export interface ReviewTarget {
  kind: 'case' | 'resource'
  id: string
  title: string
}

/** 文字列から 32bit の種を作る（FNV-1a） */
export function seedFromString(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** 種つき乱数（mulberry32） */
function mulberry32(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 対象を並べ替えてから、種つき乱数で count 件を重複なく選ぶ（入力の順番に左右されない） */
export function sampleTargets(targets: ReviewTarget[], count: number, seedText: string): ReviewTarget[] {
  const sorted = [...targets].sort((a, b) => `${a.kind}/${a.id}`.localeCompare(`${b.kind}/${b.id}`))
  const rand = mulberry32(seedFromString(seedText))
  for (let i = sorted.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[sorted[i], sorted[j]] = [sorted[j], sorted[i]]
  }
  return sorted.slice(0, Math.min(count, sorted.length))
}

export function collectAiReviewed(root: string): ReviewTarget[] {
  const out: ReviewTarget[] = []
  const casesDir = join(root, 'public/cases')
  if (existsSync(casesDir)) {
    for (const d of readdirSync(casesDir, { withFileTypes: true })) {
      const f = join(casesDir, d.name, 'case.json')
      if (!d.isDirectory() || !existsSync(f)) continue
      const c = JSON.parse(readFileSync(f, 'utf-8'))
      if (c.review_status === 'ai_reviewed') out.push({ kind: 'case', id: c.id, title: c.title })
    }
  }
  const resDir = join(root, 'public/resources')
  if (existsSync(resDir)) {
    for (const name of readdirSync(resDir)) {
      if (!name.endsWith('.json') || name === 'index.json') continue
      const r = JSON.parse(readFileSync(join(resDir, name), 'utf-8'))
      if (r.review_status === 'ai_reviewed') out.push({ kind: 'resource', id: r.id, title: r.title_ja ?? r.title })
    }
  }
  return out
}

export function toMarkdown(picked: ReviewTarget[], month: string, total: number): string {
  const repo = 'https://github.com/pwscup/pets-usecase-catalog/blob/develop'
  const lines = picked.map((t) => {
    const data = t.kind === 'case' ? `public/cases/${t.id}/case.json` : `public/resources/${t.id}.json`
    const review = t.kind === 'case' ? `reviews/cases/${t.id}.md` : `reviews/resources/${t.id}.md`
    return `- [ ] ${t.kind === 'case' ? '事例' : '参考資料'} \`${t.id}\` ${t.title}（[データ](${repo}/${data})・[AIレビューの記録](${repo}/${review})）`
  })
  return [
    `## ${month} の抜き取り対象（AIレビュー済み ${total} 件から ${picked.length} 件）`,
    '',
    ...lines,
    '',
    `種：\`${month}\`（\`npx tsx scripts/sample-ai-reviewed.ts --month ${month}\` で同じ結果を再現できる）`,
  ].join('\n')
}

function main() {
  const args = process.argv.slice(2)
  const arg = (name: string) => {
    const i = args.indexOf(name)
    return i >= 0 ? args[i + 1] : undefined
  }
  const month = arg('--month') ?? new Date().toISOString().slice(0, 7)
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    console.error('--month は YYYY-MM で指定する')
    process.exit(1)
  }
  const count = Number(arg('--count') ?? 10)
  const all = collectAiReviewed(resolve('.'))
  console.log(toMarkdown(sampleTargets(all, count, month), month, all.length))
}

// テストから import されたときは実行しない
if (process.argv[1] && resolve(process.argv[1]) === resolve('scripts/sample-ai-reviewed.ts')) {
  main()
}
