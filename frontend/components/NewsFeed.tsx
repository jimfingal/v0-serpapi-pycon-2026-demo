'use client'

import { ExternalLink } from 'lucide-react'
import type { NewsResult } from '@/lib/types'
import { cn } from '@/lib/utils'

interface NewsFeedProps {
  news: NewsResult[]
  isLoading: boolean
}

export function NewsFeed({ news, isLoading }: NewsFeedProps) {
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
      <h3 className="font-semibold text-[#e5e7eb]">Latest News ({news.length})</h3>
      {news.map((item, index) => {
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
      })}
    </div>
  )
}
