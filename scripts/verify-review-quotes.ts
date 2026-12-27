/**
 * reviews/ の記録にある引用が、保存した出典の本文にそのまま含まれるかを確かめる。
 *
 * - 「主張ごとの根拠（引用）」の表から、"…" と 「…」 で囲まれた引用を取り出す
 * - 出典の本文（HTML か テキスト）と、空白・引用符の違いを無視して突き合わせる
 * - PDF は先に `pdftotext -layout` でテキストにしてから渡す
 *
 * Usage:
 *   npx tsx scripts/verify-review-quotes.ts reviews/cases/<id>.md --source <file> [--source <file> ...]
 *
 * 出典が複数あるときは全部渡す。どれかに含まれていれば「見つかった」とする。
 * 見つからない引用があれば終了コード 1。PDF の段組みで行が割れた箇所などは、目で確かめる。
 * 手順は docs/howto/ai-review.md
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/** 「主張ごとの根拠」の表の、引用の列にある文字列を取り出す */
export function extractQuotes(markdown: string): string[] {
  const lines = markdown.split('\n')
  const start = lines.findIndex((l) => /^###\s*主張ごとの根拠/.test(l))
  if (start < 0) return []
  let quoteCol = -1
  const quotes: string[] = []
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i]
    if (/^#{1,3}\s/.test(line)) break
    if (!line.trim().startsWith('|')) continue
    const cells = splitRow(line)
    if (quoteCol < 0) {
      quoteCol = cells.findIndex((c) => c.includes('引用'))
      continue
    }
    if (cells.every((c) => /^:?-+:?$/.test(c.trim()))) continue
    const cell = cells[quoteCol]
    if (cell) quotes.push(...quotesInCell(cell))
  }
  return quotes
}

function splitRow(line: string): string[] {
  const body = line.trim().replace(/^\|/, '').replace(/\|$/, '')
  return body.split(/(?<!\\)\|/).map((c) => c.trim())
}

/** セルの中の "…" と、入れ子を許す 「…」 を取り出す */
export function quotesInCell(cell: string): string[] {
  const out: string[] = []
  let i = 0
  while (i < cell.length) {
    const ch = cell[i]
    if (ch === '"') {
      const end = cell.indexOf('"', i + 1)
      if (end < 0) break
      out.push(cell.slice(i + 1, end))
      i = end + 1
    } else if (ch === '「') {
      let depth = 1
      let j = i + 1
      for (; j < cell.length && depth > 0; j++) {
        if (cell[j] === '「') depth++
        else if (cell[j] === '」') depth--
      }
      if (depth !== 0) break
      out.push(cell.slice(i + 1, j - 1))
      i = j
    } else {
      i++
    }
  }
  return out.filter((q) => q.trim().length > 0)
}

const ENTITIES: Record<string, string> = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', ndash: '–', mdash: '—', hellip: '…',
}

/** HTML ならタグを外して本文にする */
export function toPlainText(raw: string): string {
  if (!/<\/?(html|body|p|div|span)\b/i.test(raw)) return raw
  return raw
    .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
}

/** 突き合わせ用に正規化する：NFKC、引用符・ダッシュの統一、空白をすべて除く */
export function normalize(s: string): string {
  return s
    .normalize('NFKC')
    .replace(/[‘’‚‛′]/g, "'")
    .replace(/[“”„‟″]/g, '"')
    .replace(/[‐‑‒–—―]/g, '-')
    .replace(/\s+/g, '')
}

export interface QuoteResult {
  quote: string
  found: boolean
  /** 見つかった出典の番号（sources の添字） */
  foundIn: number[]
}

export function verifyQuotes(quotes: string[], sources: string[]): QuoteResult[] {
  const haystacks = sources.map((s) => normalize(toPlainText(s)))
  return quotes.map((quote) => {
    const needle = normalize(quote)
    const foundIn = haystacks.flatMap((h, i) => (h.includes(needle) ? [i] : []))
    return { quote, found: foundIn.length > 0, foundIn }
  })
}

function main() {
  const args = process.argv.slice(2)
  const review = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--source')
  const sourcePaths = args.flatMap((a, i) => (a === '--source' && args[i + 1] ? [args[i + 1]] : []))
  if (!review || sourcePaths.length === 0) {
    console.error('Usage: npx tsx scripts/verify-review-quotes.ts <reviews/...md> --source <file> [--source <file> ...]')
    process.exit(2)
  }
  const quotes = extractQuotes(readFileSync(review, 'utf-8'))
  if (quotes.length === 0) {
    console.error(`✗ ${review}: 「主張ごとの根拠」の表に引用が見つかりません`)
    process.exit(1)
  }
  const results = verifyQuotes(quotes, sourcePaths.map((p) => readFileSync(p, 'utf-8')))
  sourcePaths.forEach((p, i) => {
    const n = results.filter((r) => r.foundIn.includes(i)).length
    console.log(`  ${p}: ${n} 件一致${n === 0 ? '（この出典に一致した引用はない。取得に失敗してエラーページを保存していないか確かめる）' : ''}`)
  })
  const missing = results.filter((r) => !r.found)
  for (const r of missing) console.error(`✗ 出典に見つからない: ${r.quote.slice(0, 120)}${r.quote.length > 120 ? '…' : ''}`)
  console.log(`${results.length - missing.length}/${results.length} 件の引用が出典の本文に見つかりました（${review}）`)
  if (missing.length) {
    console.error('\n見つからない引用は、出典の本文を開いて確かめる。PDF の行割れなら目で照合し、記録にそう書く。')
    process.exit(1)
  }
}

if (process.argv[1] && resolve(process.argv[1]) === resolve('scripts/verify-review-quotes.ts')) {
  main()
}
