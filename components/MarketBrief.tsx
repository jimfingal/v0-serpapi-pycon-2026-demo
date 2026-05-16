"use client"

import { Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"
import { getSignalBgClass, getScoreColor } from "@/lib/classify"
import type { MarketBrief as MarketBriefType } from "@/lib/types"

interface MarketBriefProps {
  brief: MarketBriefType
}

export function MarketBrief({ brief }: MarketBriefProps) {
  const signalLabel =
    brief.signal.charAt(0).toUpperCase() + brief.signal.slice(1)
  const scoreColor = getScoreColor(brief.urgency_score)

  return (
    <div className="rounded-lg bg-[#1a1d27] border border-[#2a2d3a] p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#00C48C]" />
          <h3 className="text-lg font-semibold text-gray-100">
            AI Market Brief
          </h3>
        </div>
        <span className="text-sm text-gray-500">Updated just now</span>
      </div>

      {/* Signal and Score */}
      <div className="flex items-center gap-4 mb-4">
        <span
          className={cn(
            "px-3 py-1 rounded-full text-sm font-medium",
            getSignalBgClass(brief.signal)
          )}
        >
          {signalLabel}
        </span>
        <div className="flex items-baseline gap-1">
          <span
            className="text-3xl font-bold"
            style={{ color: scoreColor }}
          >
            {brief.urgency_score}
          </span>
          <span className="text-gray-500 text-sm">/10</span>
          <span className="text-xs text-gray-500 ml-1">Urgency</span>
        </div>
      </div>

      {/* Brief Text */}
      <p className="text-gray-300 leading-relaxed mb-4">{brief.brief}</p>

      {/* Top Story */}
      <div className="mb-3">
        <span className="font-semibold text-gray-200">Top Story: </span>
        <span className="text-gray-400">{brief.top_story}</span>
      </div>

      {/* Watch For */}
      <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
        <span className="font-semibold text-blue-400">Watch For: </span>
        <span className="text-gray-300">{brief.watch_for}</span>
      </div>
    </div>
  )
}

interface BriefErrorBannerProps {
  message?: string
}

export function BriefErrorBanner({
  message = "AI brief unavailable — showing raw results",
}: BriefErrorBannerProps) {
  return (
    <div className="rounded-lg bg-yellow-500/10 border border-yellow-500/20 px-4 py-3 mb-4">
      <p className="text-yellow-400 text-sm">{message}</p>
    </div>
  )
}
