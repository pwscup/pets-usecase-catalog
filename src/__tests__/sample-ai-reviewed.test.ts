import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { collectAiReviewed, sampleTargets, toMarkdown, type ReviewTarget } from '../../scripts/sample-ai-reviewed'

const targets: ReviewTarget[] = Array.from({ length: 30 }, (_, i) => ({
  kind: i % 3 === 0 ? 'resource' : 'case',
  id: `item-${String(i).padStart(2, '0')}`,
  title: `Title ${i}`,
}))

describe('sampleTargets', () => {
  it('指定した件数を重複なく選ぶ', () => {
    const picked = sampleTargets(targets, 10, '2026-12')
    expect(picked).toHaveLength(10)
    expect(new Set(picked.map((t) => t.id)).size).toBe(10)
  })

  it('同じ月なら、入力の順番が違っても同じ結果になる', () => {
    const a = sampleTargets(targets, 10, '2026-12').map((t) => t.id)
    const b = sampleTargets([...targets].reverse(), 10, '2026-12').map((t) => t.id)
    expect(b).toEqual(a)
  })

  it('月が変わると選ばれるものが変わる', () => {
    const a = sampleTargets(targets, 10, '2026-12').map((t) => t.id)
    const b = sampleTargets(targets, 10, '2027-01').map((t) => t.id)
    expect(b).not.toEqual(a)
  })

  it('対象が件数より少なければ全件を返す', () => {
    expect(sampleTargets(targets.slice(0, 3), 10, '2026-12')).toHaveLength(3)
  })
})

describe('collectAiReviewed', () => {
  let root: string
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'sample-ai-reviewed-'))
    const put = (dir: string, file: string, data: object) => {
      mkdirSync(join(root, dir), { recursive: true })
      writeFileSync(join(root, dir, file), JSON.stringify(data))
    }
    put('public/cases/c1', 'case.json', { id: 'c1', title: 'Case 1', review_status: 'ai_reviewed' })
    put('public/cases/c2', 'case.json', { id: 'c2', title: 'Case 2', review_status: 'ai_generated' })
    put('public/cases/c3', 'case.json', { id: 'c3', title: 'Case 3', review_status: 'human_reviewed' })
    put('public/resources', 'r1.json', { id: 'r1', title: 'Res 1', title_ja: '資料1', review_status: 'ai_reviewed' })
    put('public/resources', 'r2.json', { id: 'r2', title: 'Res 2', review_status: 'ai_generated' })
    put('public/resources', 'index.json', { resources: ['r1', 'r2'] })
  })
  afterEach(() => rmSync(root, { recursive: true, force: true }))

  it('AIレビュー済みの事例と参考資料だけを集める', () => {
    const got = collectAiReviewed(root).map((t) => `${t.kind}/${t.id}/${t.title}`).sort()
    expect(got).toEqual(['case/c1/Case 1', 'resource/r1/資料1'])
  })
})

describe('toMarkdown', () => {
  it('チェックリストと再現用のコマンドを出す', () => {
    const md = toMarkdown([{ kind: 'case', id: 'c1', title: 'Case 1' }], '2026-12', 5)
    expect(md).toContain('AIレビュー済み 5 件から 1 件')
    expect(md).toContain('- [ ] 事例 `c1` Case 1')
    expect(md).toContain('reviews/cases/c1.md')
    expect(md).toContain('--month 2026-12')
  })
})
