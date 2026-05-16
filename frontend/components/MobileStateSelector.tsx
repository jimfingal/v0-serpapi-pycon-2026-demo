'use client'

import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import type { State } from '@/lib/types'
import { cn } from '@/lib/utils'

interface MobileStateSelectorProps {
  states: State[]
  selectedState: string
  onSelectState: (abbr: string) => void
  urgencyScores: Record<string, number>
}

export function MobileStateSelector({ states, selectedState, onSelectState, urgencyScores }: MobileStateSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const currentState = states.find(s => s.abbreviation === selectedState)
  const score = urgencyScores[selectedState]

  const getScoreDotColor = (score: number | undefined) => {
    if (score === undefined) return '#4b5563'
    if (score >= 7) return '#00C48C'
    if (score >= 4) return '#eab308'
    return '#ef4444'
  }

  return (
    <div className="md:hidden relative mb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-[#1a1d27] border border-[#2a2d3a] rounded-lg"
      >
        <div className="flex items-center gap-3">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: getScoreDotColor(score) }}
          />
          <span className="font-medium text-[#e5e7eb]">{currentState?.name}</span>
          <span className="text-[#6b7280]">{currentState?.abbreviation}</span>
        </div>
        <ChevronDown className={cn('w-5 h-5 text-[#6b7280] transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#1a1d27] border border-[#2a2d3a] rounded-lg shadow-xl z-50 max-h-64 overflow-y-auto">
          {states.map((state) => {
            const stateScore = urgencyScores[state.abbreviation]
            const hasScore = stateScore !== undefined
            return (
              <button
                key={state.abbreviation}
                onClick={() => {
                  onSelectState(state.abbreviation)
                  setIsOpen(false)
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-3 text-left transition-colors',
                  selectedState === state.abbreviation
                    ? 'bg-[#00C48C]/10'
                    : 'hover:bg-[#2a2d3a]'
                )}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: getScoreDotColor(stateScore) }}
                />
                <span className="font-medium text-[#e5e7eb] flex-1">{state.name}</span>
                <span className="text-[#6b7280] text-sm">{state.abbreviation}</span>
                {hasScore && (
                  <span className="text-xs font-bold text-[#00C48C]">{stateScore}</span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
