import { Fragment } from 'react'
import type { DataFlowData } from '../../types'

interface DataFlowDiagramProps {
  data: DataFlowData
  icons?: [string, string, string]
}

const COLUMN_CONFIG = [
  {
    key: 'collect',
    label: '収集',
    categories: ['source', 'constraint'],
    bgClass: 'bg-blue-50',
    arrowClass: 'bg-blue-700',
    defaultIcon: '📊',
  },
  {
    key: 'generate',
    label: 'PETs適用',
    categories: ['process'],
    bgClass: 'bg-indigo-50',
    arrowClass: 'bg-indigo-700',
    defaultIcon: '⚙️',
  },
  {
    key: 'utilize',
    label: '価値創出',
    categories: ['application', 'outcome'],
    bgClass: 'bg-emerald-50',
    arrowClass: 'bg-emerald-700',
    defaultIcon: '🎯',
  },
]

export default function DataFlowDiagram({ data, icons }: DataFlowDiagramProps) {
  const columns = COLUMN_CONFIG.map((col, i) => ({
    ...col,
    icon: icons?.[i] ?? col.defaultIcon,
    nodes: data.nodes.filter((n) => col.categories.includes(n.category)),
  }))

  return (
    <div className="flex flex-col" data-testid="data-flow-diagram">
      {columns.map((col, i) => (
        <Fragment key={col.key}>
          <section className={`rounded-lg ${col.bgClass} p-4`} aria-label={col.label}>
            <div className="flex items-center gap-3">
              <span className="text-2xl" aria-hidden="true">{col.icon}</span>
              <span className={`${col.arrowClass} text-white text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap`}>
                {col.label}
              </span>
            </div>
            <ul className="space-y-2 mt-3">
              {col.nodes.map((node) => (
                <li key={node.id} className="flex items-start gap-2 text-sm">
                  <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${col.arrowClass}`} />
                  <span className="text-gray-800">{node.label}</span>
                </li>
              ))}
            </ul>
          </section>

          {i < columns.length - 1 && (
            <div className="flex justify-center py-1 text-gray-400 text-lg leading-none" aria-hidden="true">▼</div>
          )}
        </Fragment>
      ))}
    </div>
  )
}
