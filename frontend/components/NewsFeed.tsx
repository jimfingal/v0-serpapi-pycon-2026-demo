'use client'

import { useState, useMemo } from 'react'
import { ExternalLink } from 'lucide-react'
import type { NewsResult } from '@/lib/types'
import { cn } from '@/lib/utils'

type FilterType = 'all' | 'tailwind' | 'headwind' | 'neutral'

interface NewsFeedProps {
  news: NewsResult[]
  isLoading: boolean
}

export function NewsFeed({ news, isLoading }: NewsFeedProps) {
  const [filter, setFilter] = useState<FilterType>('all')

  const getSignalStyle = (signal: string) => {
    switch (signal) {
      case 'tailwind':
        return { borderColor: '#00C48C', badgeClass: 'bg-[#00C48C]/20 text-[#00C48C]' }
      case 'headwind':
        return { borderColor: '#ef4444', badgeClass: 'bg-red-500/20 text-red-400' }
      default:
        return { borderColor: '#6b7280', badgeClass: 'bg-[#6b7280]/20 text-[#9ca3af]' }
    }
  }

  const getSignalLabel = (signal: string) => {
    switch (signal) {
      case 'tailwind': return 'Tailwind'
      case 'headwind': return 'Headwind'
      default: return 'Neutral'
    }
  }

  // Parse date for sorting (handles relative dates like "2 days ago", "3 hours ago", etc.)
  const parseDate = (dateStr: string): number => {
    if (!dateStr) return 0
    
    const now = Date.now()
    const lower = dateStr.toLowerCase().trim()
    
    // Handle "X minutes ago"
    if (lower.includes('minute')) {
      const match = lower.match(/(\d+)/)
      const minutes = match ? parseInt(match[1]) : 1
      return now - minutes * 60 * 1000
    }
    
    // Handle "X hours ago"
    if (lower.includes('hour')) {
      const match = lower.match(/(\d+)/)
      const hours = match ? parseInt(match[1]) : 1
      return now - hours * 60 * 60 * 1000
    }
    
    // Handle "yesterday"
    if (lower.includes('yesterday')) {
      return now - 24 * 60 * 60 * 1000
    }
    
    // Handle "X days ago"
    if (lower.includes('day')) {
      const match = lower.match(/(\d+)/)
      const days = match ? parseInt(match[1]) : 1
      return now - days * 24 * 60 * 60 * 1000
    }
    
    // Handle "X weeks ago"
    if (lower.includes('week')) {
      const match = lower.match(/(\d+)/)
      const weeks = match ? parseInt(match[1]) : 1
      return now - weeks * 7 * 24 * 60 * 60 * 1000
    }
    
    // Handle "X months ago"
    if (lower.includes('month')) {
      const match = lower.match(/(\d+)/)
      const months = match ? parseInt(match[1]) : 1
      return now - months * 30 * 24 * 60 * 60 * 1000
    }
    
    // Try to parse standard date formats (e.g., "Jan 15, 2026", "2026-01-15")
    const parsed = Date.parse(dateStr)
    if (!isNaN(parsed)) {
      return parsed
    }
    
    // Fallback: return 0 (will sort to bottom)
    return 0
  }

  // Sort by date (most recent first) and filter
  const filteredNews = useMemo(() => {
    const sorted = [...news].sort((a, b) => parseDate(b.date) - parseDate(a.date))
    if (filter === 'all') return sorted
    return sorted.filter(item => item.signal === filter)
  }, [news, filter])

  // Count by signal type
  const counts = useMemo(() => {
    return {
      all: news.length,
      tailwind: news.filter(n => n.signal === 'tailwind').length,
      headwind: news.filter(n => n.signal === 'headwind').length,
      neutral: news.filter(n => n.signal === 'neutral').length,
    }
  }, [news])

  const filters: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'tailwind', label: 'Tailwind' },
    { key: 'headwind', label: 'Headwind' },
    { key: 'neutral', label: 'Neutral' },
  ]

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h3 className="font-semibold text-[#e5e7eb] mb-4">Latest News</h3>
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-[#1a1d27] border border-[#2a2d3a] rounded-lg p-4 border-l-4"
            style={{ borderLeftColor: '#2a2d3a' }}
          >
            <div className="h-5 bg-[#2a2d3a] rounded w-3/4 mb-2 animate-pulse" />
            <div className="h-4 bg-[#2a2d3a] rounded w-1/4 mb-3 animate-pulse" />
            <div className="h-4 bg-[#2a2d3a] rounded w-full mb-1 animate-pulse" />
            <div className="h-4 bg-[#2a2d3a] rounded w-2/3 animate-pulse" />
          </div>
        ))}
      </div>
    )
  }

  if (news.length === 0) {
    return (
      <div className="bg-[#1a1d27] border border-[#2a2d3a] rounded-lg p-8 text-center">
        <p className="text-[#6b7280]">No news results found for this state.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h3 className="font-semibold text-[#e5e7eb]">Latest News ({filteredNews.length})</h3>
        <div className="flex gap-1">
          {filters.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded-full transition-colors',
                filter === key
                  ? key === 'tailwind'
                    ? 'bg-[#00C48C]/20 text-[#00C48C]'
                    : key === 'headwind'
                    ? 'bg-red-500/20 text-red-400'
                    : key === 'neutral'
                    ? 'bg-gray-500/20 text-gray-400'
                    : 'bg-[#2a2d3a] text-[#e5e7eb]'
                  : 'bg-[#1a1d27] text-[#6b7280] hover:bg-[#2a2d3a] hover:text-[#9ca3af]'
              )}
            >
              {label} ({counts[key]})
            </button>
          ))}
        </div>
      </div>

      {filteredNews.length === 0 ? (
        <div className="bg-[#1a1d27] border border-[#2a2d3a] rounded-lg p-8 text-center">
          <p className="text-[#6b7280]">No {filter} news found.</p>
        </div>
      ) : (
        filteredNews.map((item, index) => {
          const style = getSignalStyle(item.signal)
          return (
            <article
              key={index}
              className="bg-[#1a1d27] border border-[#2a2d3a] rounded-lg p-4 border-l-4 transition-colors hover:bg-[#1f222e]"
              style={{ borderLeftColor: style.borderColor }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[#e5e7eb] hover:text-[#00C48C] transition-colors line-clamp-2 flex items-start gap-2"
                  >
                    {item.title}
                    <ExternalLink className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#6b7280]" />
                  </a>
                  <div className="flex items-center gap-2 mt-2 text-sm text-[#6b7280]">
                    <span>{item.source}</span>
                    <span>•</span>
                    <span>{item.date}</span>
                  </div>
                  <p className="mt-2 text-sm text-[#9ca3af] line-clamp-2">{item.snippet}</p>
                </div>
                <span className={cn('text-xs font-medium px-2 py-1 rounded flex-shrink-0', style.badgeClass)}>
                  {getSignalLabel(item.signal)}
                </span>
              </div>
            </article>
          )
        })
      )}
    </div>
  )
}
