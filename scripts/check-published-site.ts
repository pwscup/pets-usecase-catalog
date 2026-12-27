/**
 * 本番に出したあと、公開サイトが手元の main と同じ中身を見せているかを確かめる。
 *
 * 確かめること
 * - cases/index.json・resources/index.json の件数が、手元の public/ と一致する
 * - 一覧・統計・参考資料の各ページが開き、ページのエラー（pageerror）が出ない
 * - --case <id> で指定した事例の詳細ページに、その事例のタイトルが出る（何度でも指定できる）
 * - --resource-kind <種類> で指定した種類が、参考資料ページの絞り込みに出る
 *
 * Usage:
 *   git checkout main && git pull
 *   npx tsx scripts/check-published-site.ts [--url <公開URL>] [--case <id> ...] [--resource-kind <種類> ...]
 *
 * プロキシのある環境では HTTPS_PROXY をブラウザに渡す。
 * 入っているブラウザと @playwright/test の版が合わないときは CHROMIUM_PATH でブラウザの場所を指定する。
 * 手順は docs/howto/release.md
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { chromium } from '@playwright/test'

const DEFAULT_URL = 'https://pwscup.github.io/pets-usecase-catalog/'
const SETTLE_MS = 4000

export function localCounts(root = '.'): { cases: number; resources: number } {
  const casesDir = join(root, 'public/cases')
  const cases = readdirSync(casesDir).filter((d) => existsSync(join(casesDir, d, 'case.json'))).length
  const resources = readdirSync(join(root, 'public/resources')).filter(
    (f) => f.endsWith('.json') && f !== 'index.json',
  ).length
  return { cases, resources }
}

/** index.json は { cases: [...] } や { resources: [...] }、または配列 */
export function countIndex(json: unknown, key: string): number {
  if (Array.isArray(json)) return json.length
  if (json && typeof json === 'object') {
    const v = (json as Record<string, unknown>)[key]
    if (Array.isArray(v)) return v.length
    const arr = Object.values(json).find(Array.isArray)
    if (arr) return arr.length
  }
  return -1
}

function parseArgs(argv: string[]) {
  const many = (flag: string) => argv.flatMap((a, i) => (a === flag && argv[i + 1] ? [argv[i + 1]] : []))
  const url = many('--url')[0] ?? DEFAULT_URL
  return { url: url.endsWith('/') ? url : url + '/', cases: many('--case'), kinds: many('--resource-kind') }
}

async function main() {
  const { url, cases, kinds } = parseArgs(process.argv.slice(2))
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy
  const executablePath = process.env.CHROMIUM_PATH || undefined
  const browser = await chromium.launch({ ...(proxy ? { proxy: { server: proxy } } : {}), executablePath })
  const page = await browser.newPage()
  const pageErrors: string[] = []
  page.on('pageerror', (e) => pageErrors.push(e.message))
  const problems: string[] = []
  const ok = (msg: string) => console.log(`✓ ${msg}`)
  const ng = (msg: string) => {
    problems.push(msg)
    console.error(`✗ ${msg}`)
  }

  const local = localCounts()
  for (const [kind, expected] of [['cases', local.cases], ['resources', local.resources]] as const) {
    const res = await page.request.get(`${url}${kind}/index.json`)
    if (!res.ok()) {
      ng(`${kind}/index.json が取れない（HTTP ${res.status()}）`)
      continue
    }
    const n = countIndex(await res.json(), kind)
    if (n === expected) ok(`${kind}: 公開 ${n} 件 = 手元 ${expected} 件`)
    else ng(`${kind}: 公開 ${n} 件、手元 ${expected} 件（デプロイ前か、別のブランチを見ている）`)
  }

  const visit = async (hash: string) => {
    await page.goto(url + hash, { waitUntil: 'networkidle' })
    await page.waitForTimeout(SETTLE_MS)
    return page.innerText('body')
  }

  for (const [hash, label] of [['#/', '一覧'], ['#/stats', '統計'], ['#/resources', '参考資料']] as const) {
    const text = await visit(hash)
    if (text.trim().length > 200) ok(`${label}ページが表示される`)
    else ng(`${label}ページの本文がほとんど空（${text.trim().length} 文字）`)
    if (hash === '#/resources') {
      for (const k of kinds) {
        if (text.includes(k)) ok(`参考資料の絞り込みに「${k}」がある`)
        else ng(`参考資料ページに「${k}」が見当たらない`)
      }
    }
  }

  for (const id of cases) {
    const file = join('public/cases', id, 'case.json')
    if (!existsSync(file)) {
      ng(`手元に ${file} がない`)
      continue
    }
    const title = String(JSON.parse(readFileSync(file, 'utf-8')).title ?? '')
    const text = await visit(`#/cases/${id}`)
    if (title && text.includes(title)) ok(`事例 ${id} の詳細にタイトルが出る`)
    else ng(`事例 ${id} の詳細にタイトル「${title.slice(0, 40)}…」が出ない`)
  }

  await browser.close()
  if (pageErrors.length) ng(`ページのエラーが ${pageErrors.length} 件: ${pageErrors.slice(0, 3).join(' / ')}`)
  else ok('ページのエラーは 0 件')

  if (problems.length) {
    console.error(`\n${problems.length} 件の問題。強制再読み込みで直らなければ Actions の Deploy を確かめる（docs/howto/release.md）`)
    process.exit(1)
  }
  console.log(`\n公開サイト（${url}）は手元と一致しました。`)
}

if (process.argv[1] && resolve(process.argv[1]) === resolve('scripts/check-published-site.ts')) {
  main().catch((e) => {
    console.error(e)
    process.exit(1)
  })
}
