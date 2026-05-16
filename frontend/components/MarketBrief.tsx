'use client'

import { Sparkles, AlertCircle } from 'lucide-react'
import type { MarketBrief as MarketBriefType } from '@/lib/types'
import { cn } from '@/lib/utils'

interface MarketBriefProps {
  brief: MarketBriefType | null
  isLoading: boolean
  error?: string | null
}

export function MarketBrief({ brief, isLoading, error }: MarketBriefProps) {
  const getSignalColor = (signal: string) => {
    switch (signal) {
      case 'tailwind': return 'bg-[#00C48C] text-white'
      case 'headwind': return 'bg-red-500 text-white'
      case 'mixed': return 'bg-yellow-500 text-black'
      default: return 'bg-[#6b7280] text-white'
    }
  }

  const getSignalLabel = (signal: string) => {
    switch (signal) {
      case 'tailwind': return 'Tailwind'
      case 'headwind': return 'Headwind'
      case 'mixed': return 'Mixed'
      default: return 'Neutral'
    }
  }

  const getScoreColor = (signal: string) => {
    switch (signal) {
      case 'tailwind': return 'text-[#00C48C]'
      case 'headwind': return 'text-red-500'
      case 'mixed': return 'text-yellow-500'
      default: return 'text-[#6b7280]'
    }
  }

  if (isLoading) {
    return (
      <div className="bg-[#1a1d27] border border-[#2a2d3a] rounded-lg p-6 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-5 h-5 rounded bg-[#2a2d3a] animate-pulse" />
          <div className="h-5 w-32 bg-[#2a2d3a] rounded animate-pulse" />
        </div>
        <div className="space-y-3">
          <div className="h-4 bg-[#2a2d3a] rounded w-3/4 animate-pulse" />
          <div className="h-4 bg-[#2a2d3a] rounded w-full animate-pulse" />
          <div className="h-4 bg-[#2a2d3a] rounded w-5/6 animate-pulse" />
        </div>
      </div>
    )
  }

  if (error || !brief) {
    return (
      <div className="bg-[#1a1d27] border border-[#2a2d3a] rounded-lg p-6 mb-6">
        <div className="flex items-center gap-2 text-yellow-500">
          <AlertCircle className="w-5 h-5" />
          <span className="text-sm">{error || 'AI brief unavailable — showing raw results'}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[#1a1d27] border border-[#2a2d3a] rounded-lg p-6 mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#00C48C]" />
          <h2 className="font-semibold text-[#e5e7eb]">AI Market Brief</h2>
          <span className="text-xs text-[#6b7280]">Updated just now</span>
        </div>
        <div className="flex items-center gap-3">
          <span className={cn('px-3 py-1 rounded-full text-sm font-medium', getSignalColor(brief.signal))}>
            {getSignalLabel(brief.signal)}
          </span>
          <div className="flex items-center gap-1">
            <span className={cn("text-2xl font-bold", getScoreColor(brief.signal))}>{brief.urgency_score}</span>
            <span className="text-sm text-[#6b7280]">/10</span>
          </div>
        </div>
      </div>

      <p className="text-[#e5e7eb] mb-4 leading-relaxed">{brief.brief}</p>

      <div className="space-y-3">
        <div>
          <span className="font-semibold text-[#e5e7eb]">Top Story: </span>
          <span className="text-[#9ca3af]">{brief.top_story}</span>
        </div>
        
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
          <span className="font-semibold text-blue-400">Watch For: </span>
          <span className="text-[#e5e7eb]">{brief.watch_for}</span>
        </div>
      </div>
    </div>
  )
}
