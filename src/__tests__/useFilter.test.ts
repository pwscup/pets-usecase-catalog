import type { Case } from '../types'
import { applyFilters, applySorting, collectFilterOptions, parseFiltersFromParams, filtersToParams, isRecent, ITEMS_PER_PAGE, type FilterState } from '../hooks/useFilter'

function makeCase(overrides: Partial<Case> = {}): Case {
  return {
    id: 'case-001',
    title: 'デフォルトタイトル',
    region: '国内',
    domain: '医療',
    organization: 'テスト組織',
    usecase_category: ['組織内データ共有'],
    summary: 'デフォルト概要',
    value_proposition: '成果',
    privacy_enhancement_method: 'GAN',
    safety_assurance_method: 'k-匿名性',
    utility_evaluation_method: '精度比較',
    tags: ['タグ1'],
    sources: [{ source_type: 'web', title: 'ソースA', url: 'https://example.com', note: '' }],
    figures: [],
    technology_category: ['synthetic_data'],
    review_status: 'ai_generated',
    status: 'seed',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  } as Case
}

function defaultFilters(overrides: Partial<FilterState> = {}): FilterState {
  return {
    query: '',
    region: [],
    domain: [],
    usecase_category: [],
    technology_category: [],
    review_status: [],
    recentOnly: false,
    sortBy: 'updated_at_desc',
    page: 1,
    ...overrides,
  }
}

describe('useFilter - recentOnly', () => {
  // 実行環境のタイムゾーンに左右されないよう、現地時間で組み立てる
  const now = new Date(2026, 2, 10, 15, 30)
  const boundary = new Date(2026, 2, 3, 0, 0, 0, 0)
  const beforeBoundary = new Date(boundary.getTime() - 1)

  it('今日から7日前の0時ちょうどは含み、その直前は含まない', () => {
    expect(isRecent(boundary.toISOString(), now)).toBe(true)
    expect(isRecent(beforeBoundary.toISOString(), now)).toBe(false)
  })

  it('Z と +09:00 の表記が違っても、同じ時刻なら同じ判定になる', () => {
    // +09:00 の表記に直した文字列
    const toJst = (d: Date) => new Date(d.getTime() + 9 * 3600_000).toISOString().replace('Z', '+09:00')
    expect(isRecent(toJst(boundary), now)).toBe(true)
    expect(isRecent(toJst(beforeBoundary), now)).toBe(false)
  })

  it('日付として読めない値は含まない', () => {
    expect(isRecent('調査中', now)).toBe(false)
  })

  it('recentOnly が true のときだけ絞り込み、他のフィルタとは AND になる', () => {
    const cases = [
      makeCase({ id: 'new-domestic', region: '国内', updated_at: now.toISOString() }),
      makeCase({ id: 'new-overseas', region: '国外', updated_at: boundary.toISOString() }),
      makeCase({ id: 'old', region: '国内', updated_at: beforeBoundary.toISOString() }),
    ]
    const ids = (overrides: Partial<FilterState>) =>
      applyFilters(cases, defaultFilters(overrides), now).map((c) => c.id)

    expect(ids({})).toEqual(['new-domestic', 'new-overseas', 'old'])
    expect(ids({ recentOnly: true })).toEqual(['new-domestic', 'new-overseas'])
    expect(ids({ recentOnly: true, region: ['国内'] })).toEqual(['new-domestic'])
  })

  it('URL の recent=1 と相互に変換できる', () => {
    expect(parseFiltersFromParams(new URLSearchParams('recent=1')).recentOnly).toBe(true)
    expect(parseFiltersFromParams(new URLSearchParams()).recentOnly).toBe(false)
    expect(filtersToParams(defaultFilters({ recentOnly: true })).get('recent')).toBe('1')
    expect(filtersToParams(defaultFilters()).has('recent')).toBe(false)
  })
})

const testCases: Case[] = [
  makeCase({
    id: 'case-001',
    title: '医療データ匿名化',
    region: '国内',
    domain: '医療',
    organization: '大学病院A',
    usecase_category: ['組織内データ共有'],
    summary: '患者データを匿名化して研究に活用',
    tags: ['匿名化', 'ヘルスケア'],
    sources: [{ source_type: 'web', title: '論文A', url: 'https://example.com/a', note: '' }],
    privacy_enhancement_method: 'GAN',
    safety_assurance_method: 'k-匿名性',
    utility_evaluation_method: '精度比較',
    updated_at: '2026-03-01T00:00:00Z',
  }),
  makeCase({
    id: 'case-002',
    title: '金融不正検知',
    region: '国外',
    domain: '金融',
    organization: 'FinTech社',
    usecase_category: ['R&D'],
    summary: '不正取引パターンの合成データ生成',
    tags: ['不正検知', 'Finance'],
    sources: [{ source_type: 'pdf', title: 'レポートB', url: 'https://example.com/b', note: '' }],
    privacy_enhancement_method: 'VAE',
    safety_assurance_method: '差分プライバシー',
    utility_evaluation_method: 'F値',
    updated_at: '2026-01-15T00:00:00Z',
  }),
  makeCase({
    id: 'case-003',
    title: '自動運転シミュレーション',
    region: '国外',
    domain: '通信',
    organization: 'AutoDrive Inc.',
    usecase_category: ['外部分析者活用'],
    summary: '走行データの合成によるモデル訓練',
    tags: ['自動運転', 'シミュレーション'],
    sources: [{ source_type: 'web', title: '論文A', url: 'https://example.com/a2', note: '' }],
    privacy_enhancement_method: '調査中',
    safety_assurance_method: '調査中',
    utility_evaluation_method: '精度比較',
    updated_at: '2026-02-10T00:00:00Z',
  }),
]

describe('useFilter - applyFilters', () => {
  it('フリーワード検索: titleで絞り込める', () => {
    const result = applyFilters(testCases, defaultFilters({ query: '医療' }))
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('case-001')
  })

  it('フリーワード検索: summaryで絞り込める', () => {
    const result = applyFilters(testCases, defaultFilters({ query: '不正取引' }))
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('case-002')
  })

  it('フリーワード検索: organizationで絞り込める', () => {
    const result = applyFilters(testCases, defaultFilters({ query: 'FinTech' }))
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('case-002')
  })

  it('フリーワード検索: tagsで絞り込める', () => {
    const result = applyFilters(testCases, defaultFilters({ query: '自動運転' }))
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('case-003')
  })

  it('フリーワード検索: domain_subで絞り込める', () => {
    const casesWithSub = [
      makeCase({ id: 'case-sub', title: 'テスト', domain_sub: '保険', tags: [] }),
      makeCase({ id: 'case-nosub', title: 'その他', tags: [] }),
    ]
    const result = applyFilters(casesWithSub, defaultFilters({ query: '保険' }))
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('case-sub')
  })

  it('フリーワード検索: 大文字小文字を区別しない', () => {
    const result = applyFilters(testCases, defaultFilters({ query: 'finance' }))
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('case-002')
  })

  it('regionフィルタ: 「国内」で絞り込める', () => {
    const result = applyFilters(testCases, defaultFilters({ region: ['国内'] }))
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('case-001')
  })

  it('domainフィルタ: 特定のdomainで絞り込める', () => {
    const result = applyFilters(testCases, defaultFilters({ domain: ['金融'] }))
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('case-002')
  })

  it('複数フィルタのAND結合', () => {
    const result = applyFilters(testCases, defaultFilters({ region: ['国外'], domain: ['金融'] }))
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('case-002')

    const noResult = applyFilters(testCases, defaultFilters({ region: ['国内'], domain: ['金融'] }))
    expect(noResult).toHaveLength(0)
  })

  it('usecase_categoryフィルタで絞り込める', () => {
    const result = applyFilters(testCases, defaultFilters({ usecase_category: ['R&D'] }))
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('case-002')
  })

  it('technology_categoryフィルタで絞り込める', () => {
    const cases = [
      makeCase({ id: 'tc-1', technology_category: ['synthetic_data'] }),
      makeCase({ id: 'tc-2', technology_category: ['differential_privacy'] }),
      makeCase({ id: 'tc-3', technology_category: ['synthetic_data', 'anonymization'] }),
    ]
    const result = applyFilters(cases, defaultFilters({ technology_category: ['differential_privacy'] }))
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('tc-2')
  })

  it('technology_categoryフィルタ: 複数カテゴリのOR一致', () => {
    const cases = [
      makeCase({ id: 'tc-1', technology_category: ['synthetic_data'] }),
      makeCase({ id: 'tc-2', technology_category: ['differential_privacy'] }),
      makeCase({ id: 'tc-3', technology_category: ['anonymization'] }),
    ]
    const result = applyFilters(cases, defaultFilters({ technology_category: ['synthetic_data', 'differential_privacy'] }))
    expect(result).toHaveLength(2)
  })

  it('review_statusフィルタで絞り込める', () => {
    const cases = [
      makeCase({ id: 'rs-1', review_status: 'ai_generated' }),
      makeCase({ id: 'rs-2', review_status: 'human_reviewed' }),
      makeCase({ id: 'rs-3', review_status: 'flagged' }),
    ]
    const result = applyFilters(cases, defaultFilters({ review_status: ['human_reviewed'] }))
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('rs-2')
  })

  it('フィルタクリア（空フィルタで全件返る）', () => {
    const result = applyFilters(testCases, defaultFilters())
    expect(result).toHaveLength(3)
  })
})

describe('useFilter - applySorting', () => {
  it('ソート: title辞書順', () => {
    const sorted = applySorting(testCases, 'title')
    expect(sorted[0].id).toBe('case-001') // 医療
    expect(sorted[1].id).toBe('case-002') // 金融
    expect(sorted[2].id).toBe('case-003') // 自動運転
  })

  it('ソート: updated_at降順（新しい順）', () => {
    const sorted = applySorting(testCases, 'updated_at_desc')
    expect(sorted[0].id).toBe('case-001') // 2026-03-01
    expect(sorted[1].id).toBe('case-003') // 2026-02-10
    expect(sorted[2].id).toBe('case-002') // 2026-01-15
  })

  it('ソート: updated_at昇順（古い順）', () => {
    const sorted = applySorting(testCases, 'updated_at_asc')
    expect(sorted[0].id).toBe('case-002') // 2026-01-15
    expect(sorted[1].id).toBe('case-003') // 2026-02-10
    expect(sorted[2].id).toBe('case-001') // 2026-03-01
  })
})

describe('useFilter - collectFilterOptions', () => {
  it('filterOptions が正しくユニーク値を収集する', () => {
    const options = collectFilterOptions(testCases)

    expect(options.region).toEqual(expect.arrayContaining(['国内', '国外']))
    expect(options.region).toHaveLength(2)

    expect(options.domain).toEqual(expect.arrayContaining(['医療', '金融', '通信']))
    expect(options.domain).toHaveLength(3)

    expect(options.usecase_category).toEqual(expect.arrayContaining(['組織内データ共有', 'R&D', '外部分析者活用']))
    expect(options.usecase_category).toHaveLength(3)

    expect(options.technology_category).toEqual(expect.arrayContaining(['synthetic_data']))
    expect(options.technology_category).toHaveLength(1)

    expect(options.review_status).toEqual(expect.arrayContaining(['ai_generated']))
    expect(options.review_status).toHaveLength(1)
  })

  it('technology_category/review_statusの多様な値が収集される', () => {
    const cases = [
      makeCase({ id: 'c1', technology_category: ['synthetic_data', 'anonymization'], review_status: 'ai_generated' }),
      makeCase({ id: 'c2', technology_category: ['differential_privacy'], review_status: 'human_reviewed' }),
    ]
    const options = collectFilterOptions(cases)
    expect(options.technology_category).toEqual(expect.arrayContaining(['synthetic_data', 'anonymization', 'differential_privacy']))
    expect(options.technology_category).toHaveLength(3)
    expect(options.review_status).toEqual(expect.arrayContaining(['ai_generated', 'human_reviewed']))
    expect(options.review_status).toHaveLength(2)
  })

  it('filterOptions の値がソートされている', () => {
    const options = collectFilterOptions(testCases)
    for (const key of Object.keys(options)) {
      const sorted = [...options[key]].sort()
      expect(options[key]).toEqual(sorted)
    }
  })
})

describe('useFilter - parseFiltersFromParams / filtersToParams', () => {
  it('デフォルトのsortByがupdated_at_descである', () => {
    const params = new URLSearchParams()
    const filters = parseFiltersFromParams(params)
    expect(filters.sortBy).toBe('updated_at_desc')
    expect(filters.page).toBe(1)
  })

  it('pageパラメータをパースできる', () => {
    const params = new URLSearchParams('page=3')
    const filters = parseFiltersFromParams(params)
    expect(filters.page).toBe(3)
  })

  it('page=1の時はURLパラメータに含まれない', () => {
    const params = filtersToParams(defaultFilters({ page: 1 }))
    expect(params.get('page')).toBeNull()
  })

  it('page>1の時はURLパラメータに含まれる', () => {
    const params = filtersToParams(defaultFilters({ page: 3 }))
    expect(params.get('page')).toBe('3')
  })

  it('sortByがupdated_at_descの時はURLパラメータに含まれない', () => {
    const params = filtersToParams(defaultFilters({ sortBy: 'updated_at_desc' }))
    expect(params.get('sortBy')).toBeNull()
  })

  it('sortByがtitleの時はURLパラメータに含まれる', () => {
    const params = filtersToParams(defaultFilters({ sortBy: 'title' }))
    expect(params.get('sortBy')).toBe('title')
  })
})

describe('useFilter - ITEMS_PER_PAGE', () => {
  it('ITEMS_PER_PAGEが12である', () => {
    expect(ITEMS_PER_PAGE).toBe(12)
  })
})
