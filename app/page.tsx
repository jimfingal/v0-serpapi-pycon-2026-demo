"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { RefreshCw } from "lucide-react"
import { MONITORED_STATES, type StateConfig } from "@/lib/states"
import type { NewsArticle, MarketBrief as MarketBriefType, TrendData } from "@/lib/types"
import { StateSidebar, MobileStateSelector } from "@/components/StateSidebar"
import { MarketBrief, BriefErrorBanner } from "@/components/MarketBrief"
import { NewsFeed } from "@/components/NewsFeed"
import { TrendsPanel } from "@/components/TrendsPanel"
import {
  SkeletonBrief,
  SkeletonNewsList,
  SkeletonTrends,
} from "@/components/SkeletonLoader"

// Cache type for storing state data
interface StateDataCache {
  news: NewsArticle[]
  brief: MarketBriefType | null
  trends: TrendData[]
  briefError: boolean
}

export default function Dashboard() {
  const [selectedState, setSelectedState] = useState<StateConfig>(
    MONITORED_STATES[0] // California by default
  )
  const [news, setNews] = useState<NewsArticle[]>([])
  const [brief, setBrief] = useState<MarketBriefType | null>(null)
  const [trends, setTrends] = useState<TrendData[]>([])
  const [stateScores, setStateScores] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [briefError, setBriefError] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  // Cache to store fetched data per state
  const cacheRef = useRef<Record<string, StateDataCache>>({})

  const fetchStateData = useCallback(async (state: StateConfig, forceRefresh = false) => {
    // Check cache first (unless forcing refresh)
    const cached = cacheRef.current[state.abbreviation]
    if (cached && !forceRefresh) {
      setNews(cached.news)
      setBrief(cached.brief)
      setTrends(cached.trends)
      setBriefError(cached.briefError)
      setLoading(false)
      return
    }

    setLoading(true)
    setBriefError(false)
    setNews([])
    setBrief(null)
    setTrends([])

    try {
      // Fetch news and trends in parallel
      const [newsRes, trendsRes] = await Promise.all([
        fetch(`/api/news?state=${encodeURIComponent(state.name)}`),
        fetch(
          `/api/trends?stateCode=${encodeURIComponent(state.code)}&stateName=${encodeURIComponent(state.name)}`
        ),
      ])

      const newsData = await newsRes.json()
      const trendsData = await trendsRes.json()

      const articles: NewsArticle[] = newsData.articles || []
      const trendsResult: TrendData[] = trendsData.trends || []
      setNews(articles)
      setTrends(trendsResult)

      let briefResult: MarketBriefType | null = null
      let briefErrorResult = false

      // Fetch AI brief if we have articles
      if (articles.length > 0) {
        try {
          const briefRes = await fetch("/api/brief", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              stateName: state.name,
              articles,
            }),
          })

          if (briefRes.ok) {
            const briefData = await briefRes.json()
            briefResult = briefData.brief
            setBrief(briefResult)
            // Update state score
            if (briefData.brief?.urgency_score) {
              setStateScores((prev) => ({
                ...prev,
                [state.abbreviation]: briefData.brief.urgency_score,
              }))
            }
          } else {
            briefErrorResult = true
            setBriefError(true)
          }
        } catch {
          briefErrorResult = true
          setBriefError(true)
        }
      }

      // Store in cache
      cacheRef.current[state.abbreviation] = {
        news: articles,
        brief: briefResult,
        trends: trendsResult,
        briefError: briefErrorResult,
      }
    } catch (error) {
      console.error("Error fetching state data:", error)
      setBriefError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStateData(selectedState)
  }, [selectedState, fetchStateData])

  const handleRefresh = async () => {
    setRefreshing(true)
    await fetchStateData(selectedState, true) // Force refresh, bypass cache
    setRefreshing(false)
  }

  const handleSelectState = (state: StateConfig) => {
    setSelectedState(state)
  }

  return (
    <div className="min-h-screen bg-[#0f1117] text-gray-100">
      {/* Mobile State Selector - visible on small screens */}
      <div className="lg:hidden">
        <MobileStateSelector
          selectedState={selectedState}
          onSelectState={handleSelectState}
          stateScores={stateScores}
        />
      </div>

      <div className="flex h-screen lg:overflow-hidden">
        {/* Left Sidebar - hidden on mobile */}
        <div className="hidden lg:block">
          <StateSidebar
            selectedState={selectedState}
            onSelectState={handleSelectState}
            stateScores={stateScores}
          />
        </div>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-100">
                  {selectedState.name}
                </h1>
                <p className="text-sm text-gray-500">
                  Solar Policy Intelligence
                </p>
              </div>
              <button
                onClick={handleRefresh}
                disabled={loading || refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-[#1a1d27] border border-[#2a2d3a] rounded-lg text-gray-300 hover:bg-[#2a2d3a] transition-colors disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>

            {/* AI Market Brief */}
            <div className="mb-6">
              {loading ? (
                <SkeletonBrief />
              ) : briefError ? (
                <BriefErrorBanner />
              ) : brief ? (
                <MarketBrief brief={brief} />
              ) : null}
            </div>

            {/* News Feed */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-200 mb-4">
                Latest News
              </h2>
              {loading ? <SkeletonNewsList /> : <NewsFeed articles={news} />}
            </div>

            {/* Footer */}
            <footer className="text-center text-xs text-gray-600 py-4 border-t border-[#2a2d3a]">
              Powered by SerpApi + Claude
            </footer>
          </div>
        </main>

        {/* Right Sidebar - Trends Panel - hidden on mobile */}
        <div className="hidden xl:block">
          {loading ? (
            <aside className="w-80 bg-[#1a1d27] border-l border-[#2a2d3a] p-4 overflow-y-auto">
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                Google Trends (90 days)
              </h3>
              <SkeletonTrends />
            </aside>
          ) : (
            <TrendsPanel trends={trends} stateName={selectedState.name} />
          )}
        </div>
      </div>
    </div>
  )
}
