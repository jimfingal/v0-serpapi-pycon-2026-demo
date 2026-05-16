'use client'

import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import useSWR from 'swr'
import { RefreshCw, Sun, Zap } from 'lucide-react'
import { StateSidebar } from '@/components/StateSidebar'
import { MobileStateSelector } from '@/components/MobileStateSelector'
import { MarketBrief } from '@/components/MarketBrief'
import { NewsFeed } from '@/components/NewsFeed'
import { TrendsPanel } from '@/components/TrendsPanel'
import { MONITORED_STATES } from '@/lib/states'
import type { StateDataResponse } from '@/lib/types'

const fetcher = async (url: string): Promise<StateDataResponse> => {
  const res = await fetch(url)
  if (!res.ok) throw new Error('Failed to fetch')
  return res.json()
}

export default function Dashboard() {
  const [selectedState, setSelectedState] = useState('CA')
  
  // Cache for urgency scores - persists across state selections
  const scoresCacheRef = useRef<Record<string, number>>({})
  const [cachedScores, setCachedScores] = useState<Record<string, number>>({})
  
  const { data, error, isLoading, mutate } = useSWR<StateDataResponse>(
    `/api/state/${selectedState}`,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
    }
  )

  const handleRefresh = useCallback(() => {
    mutate()
  }, [mutate])

  const handleSelectState = useCallback((abbr: string) => {
    setSelectedState(abbr)
  }, [])

  // Update cache when we get new data
  useEffect(() => {
    if (data?.brief?.urgency_score) {
      scoresCacheRef.current[selectedState] = data.brief.urgency_score
      setCachedScores({ ...scoresCacheRef.current })
    }
  }, [data?.brief?.urgency_score, selectedState])

  // Use cached scores for all states we've fetched
  const urgencyScores = cachedScores

  const currentStateName = MONITORED_STATES.find(s => s.abbreviation === selectedState)?.name || selectedState

  return (
    <div className="h-screen flex flex-col bg-[#0f1117]">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-[#2a2d3a] bg-[#0f1117]">
        <div className="flex items-center justify-between px-4 py-3 md:px-6">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[#00C48C]/10">
              <Sun className="w-6 h-6 text-[#00C48C]" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#e5e7eb]">Solar Policy Intelligence</h1>
              <p className="text-xs text-[#6b7280]">Market Intelligence Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#00C48C]" />
            <span className="text-xs text-[#6b7280] hidden sm:inline">Powered by SerpApi + Claude</span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left sidebar - State list */}
        <StateSidebar
          states={MONITORED_STATES}
          selectedState={selectedState}
          onSelectState={handleSelectState}
          urgencyScores={urgencyScores}
        />

        {/* Center panel */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {/* Mobile state selector */}
          <MobileStateSelector
            states={MONITORED_STATES}
            selectedState={selectedState}
            onSelectState={handleSelectState}
            urgencyScores={urgencyScores}
          />

          {/* Page header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-[#e5e7eb]">{currentStateName}</h2>
            <button
              onClick={handleRefresh}
              disabled={isLoading}
              className="flex items-center gap-2 px-4 py-2 bg-[#1a1d27] border border-[#2a2d3a] rounded-lg text-sm text-[#e5e7eb] hover:bg-[#2a2d3a] transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>

          {/* Error state */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
              <p className="text-red-400 text-sm">Failed to load data. Please try again.</p>
            </div>
          )}

          {/* AI Market Brief */}
          <MarketBrief
            brief={data?.brief ?? null}
            isLoading={isLoading}
            error={data?.error}
          />

          {/* News Feed */}
          <NewsFeed
            news={data?.news ?? []}
            isLoading={isLoading}
          />

          {/* Mobile trends section */}
          <div className="lg:hidden mt-8">
            <h3 className="font-semibold text-[#e5e7eb] mb-4">Search Trends (90 days)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {isLoading ? (
                [1, 2, 3, 4].map((i) => (
                  <div key={i} className="bg-[#1a1d27] border border-[#2a2d3a] rounded-lg p-4">
                    <div className="h-4 bg-[#2a2d3a] rounded w-2/3 mb-2 animate-pulse" />
                    <div className="h-16 bg-[#2a2d3a] rounded animate-pulse" />
                  </div>
                ))
              ) : (
                data?.trends?.map((trend, index) => (
                  <div key={trend.term} className="bg-[#1a1d27] border border-[#2a2d3a] rounded-lg p-4">
                    <h4 className="text-sm font-medium text-[#e5e7eb] mb-2 truncate">{trend.term}</h4>
                    <div className="text-2xl font-bold text-[#00C48C]">
                      {trend.data.length > 0 ? trend.data[trend.data.length - 1].value : 0}
                      <span className="text-sm text-[#6b7280] font-normal ml-1">interest</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>

        {/* Right sidebar - Trends */}
        <TrendsPanel
          trends={data?.trends ?? []}
          isLoading={isLoading}
          stateName={currentStateName}
        />
      </div>

      {/* Footer */}
      <footer className="flex-shrink-0 border-t border-[#2a2d3a] px-4 py-2 md:px-6">
        <div className="flex items-center justify-between text-xs text-[#6b7280]">
          <span>Solar Policy Intelligence</span>
          <span>Powered by SerpAPI + Claude</span>
        </div>
      </footer>
    </div>
  )
}
