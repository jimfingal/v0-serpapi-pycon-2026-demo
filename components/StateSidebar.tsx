"use client"

import { cn } from "@/lib/utils"
import { MONITORED_STATES, type StateConfig } from "@/lib/states"
import { getScoreColor } from "@/lib/classify"

interface StateSidebarProps {
  selectedState: StateConfig
  onSelectState: (state: StateConfig) => void
  stateScores: Record<string, number>
}

export function StateSidebar({
  selectedState,
  onSelectState,
  stateScores,
}: StateSidebarProps) {
  return (
    <aside className="w-64 bg-[#1a1d27] border-r border-[#2a2d3a] flex flex-col h-full">
      <div className="p-4 border-b border-[#2a2d3a]">
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
          Monitored States
        </h2>
      </div>
      <nav className="flex-1 overflow-y-auto">
        {MONITORED_STATES.map((state) => {
          const score = stateScores[state.abbreviation]
          const hasScore = score !== undefined
          const isSelected = selectedState.abbreviation === state.abbreviation
          const dotColor = hasScore ? getScoreColor(score) : "#4b5563" // gray-600 when no score

          return (
            <button
              key={state.abbreviation}
              onClick={() => onSelectState(state)}
              className={cn(
                "w-full px-4 py-3 flex items-center justify-between text-left transition-colors",
                "hover:bg-[#2a2d3a]/50",
                isSelected && "bg-[#00C48C]/10 border-l-2 border-[#00C48C]"
              )}
            >
              <div className="flex items-center gap-3">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: dotColor }}
                />
                <div>
                  <span
                    className={cn(
                      "font-medium",
                      isSelected ? "text-[#00C48C]" : "text-gray-200"
                    )}
                  >
                    {state.name}
                  </span>
                  <span className="ml-2 text-sm text-gray-500">
                    {state.abbreviation}
                  </span>
                </div>
              </div>
              {hasScore ? (
                <span
                  className={cn(
                    "text-xs font-bold px-2 py-0.5 rounded",
                    score >= 7 && "bg-emerald-500/20 text-emerald-400",
                    score >= 4 && score < 7 && "bg-yellow-500/20 text-yellow-400",
                    score < 4 && "bg-red-500/20 text-red-400"
                  )}
                >
                  {score}
                </span>
              ) : (
                <span className="text-xs text-gray-600 px-2 py-0.5">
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

// Mobile dropdown version
interface MobileStateSelectorProps {
  selectedState: StateConfig
  onSelectState: (state: StateConfig) => void
  stateScores: Record<string, number>
}

export function MobileStateSelector({
  selectedState,
  onSelectState,
  stateScores,
}: MobileStateSelectorProps) {
  return (
    <div className="p-4 bg-[#1a1d27] border-b border-[#2a2d3a]">
      <label htmlFor="state-select" className="sr-only">
        Select State
      </label>
      <select
        id="state-select"
        value={selectedState.abbreviation}
        onChange={(e) => {
          const state = MONITORED_STATES.find(
            (s) => s.abbreviation === e.target.value
          )
          if (state) onSelectState(state)
        }}
        className="w-full bg-[#0f1117] border border-[#2a2d3a] text-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#00C48C]"
      >
        {MONITORED_STATES.map((state) => {
          const score = stateScores[state.abbreviation]
          const hasScore = score !== undefined
          return (
            <option key={state.abbreviation} value={state.abbreviation}>
              {state.name} ({state.abbreviation}){hasScore ? ` - Score: ${score}` : ""}
            </option>
          )
        })}
      </select>
    </div>
  )
}
