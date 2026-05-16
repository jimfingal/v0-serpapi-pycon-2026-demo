'use client'

import { cn } from '@/lib/utils'
import type { State } from '@/lib/types'

interface StateSidebarProps {
  states: State[]
  selectedState: string
  onSelectState: (abbr: string) => void
  urgencyScores: Record<string, number>
}

export function StateSidebar({ states, selectedState, onSelectState, urgencyScores }: StateSidebarProps) {
  const getScoreColor = (score: number | undefined) => {
    if (score === undefined) return 'bg-[#374151]'
    if (score >= 7) return 'bg-[#00C48C]'
    if (score >= 4) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  const getScoreDotColor = (score: number | undefined) => {
    if (score === undefined) return '#4b5563'
    if (score >= 7) return '#00C48C'
    if (score >= 4) return '#eab308'
    return '#ef4444'
  }

  return (
    <aside className="w-64 border-r border-[#2a2d3a] h-full overflow-y-auto flex-shrink-0 hidden md:block">
      <div className="p-4 border-b border-[#2a2d3a]">
        <h2 className="text-sm font-semibold text-[#9ca3af] uppercase tracking-wider">Monitored States</h2>
      </div>
      <nav className="py-2">
        {states.map((state) => {
          const score = urgencyScores[state.abbreviation]
          const hasScore = score !== undefined
          const isSelected = selectedState === state.abbreviation

          return (
            <button
              key={state.abbreviation}
              onClick={() => onSelectState(state.abbreviation)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors',
                isSelected
                  ? 'bg-[#00C48C]/10 border-l-2 border-[#00C48C]'
                  : 'hover:bg-[#1a1d27] border-l-2 border-transparent'
              )}
            >
              <span
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: getScoreDotColor(score) }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className={cn(
                    'font-medium truncate',
                    isSelected ? 'text-[#00C48C]' : 'text-[#e5e7eb]'
                  )}>
                    {state.name}
                  </span>
                  <span className="text-[#6b7280] text-sm ml-2">{state.abbreviation}</span>
                </div>
              </div>
              {hasScore ? (
                <span className={cn(
                  'text-xs font-bold px-2 py-0.5 rounded',
                  getScoreColor(score),
                  'text-white'
                )}>
                  {score}
                </span>
              ) : (
                <span className="text-xs text-[#6b7280] px-2 py-0.5">
                  --
                </span>
              )}
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
