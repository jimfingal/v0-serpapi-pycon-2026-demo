"use client"

import { useState, useMemo } from "react"
import { ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"
import { getSignalBgClass, getSignalColor } from "@/lib/classify"
import type { NewsArticle } from "@/lib/types"

type FilterType = "all" | "tailwind" | "headwind" | "neutral" | "mixed"

interface NewsFeedProps {
  articles: NewsArticle[]
}

// Parse various date formats to Date object
function parseDate(dateStr: string): Date {
  // Try parsing as-is first
  const direct = new Date(dateStr)
  if (!isNaN(direct.getTime())) {
    return direct
  }
  
  // Handle relative dates like "2 days ago", "1 week ago"
  const relativeMatch = dateStr.match(/(\d+)\s+(day|week|month|hour|minute)s?\s+ago/i)
  if (relativeMatch) {
    const amount = parseInt(relativeMatch[1])
    const unit = relativeMatch[2].toLowerCase()
    const now = new Date()
    
    switch (unit) {
      case "minute":
        return new Date(now.getTime() - amount * 60 * 1000)
      case "hour":
        return new Date(now.getTime() - amount * 60 * 60 * 1000)
      case "day":
        return new Date(now.getTime() - amount * 24 * 60 * 60 * 1000)
      case "week":
        return new Date(now.getTime() - amount * 7 * 24 * 60 * 60 * 1000)
      case "month":
        return new Date(now.getTime() - amount * 30 * 24 * 60 * 60 * 1000)
    }
  }
  
  // Fallback to epoch if unparseable
  return new Date(0)
}

export function NewsFeed({ articles }: NewsFeedProps) {
  const [filter, setFilter] = useState<FilterType>("all")

  // Sort by date (most recent first) and filter
  const filteredAndSortedArticles = useMemo(() => {
    const sorted = [...articles].sort((a, b) => {
      const dateA = parseDate(a.date)
      const dateB = parseDate(b.date)
      return dateB.getTime() - dateA.getTime()
    })

    if (filter === "all") {
      return sorted
    }
    return sorted.filter((article) => article.signal === filter)
  }, [articles, filter])

  // Count articles by signal type
  const counts = useMemo(() => {
    return {
      all: articles.length,
      tailwind: articles.filter((a) => a.signal === "tailwind").length,
      headwind: articles.filter((a) => a.signal === "headwind").length,
      neutral: articles.filter((a) => a.signal === "neutral").length,
      mixed: articles.filter((a) => a.signal === "mixed").length,
    }
  }, [articles])

  if (articles.length === 0) {
    return (
      <div className="rounded-lg bg-[#1a1d27] border border-[#2a2d3a] p-8 text-center">
        <p className="text-gray-400">No news articles found for this state.</p>
      </div>
    )
  }

  const filterButtons: { key: FilterType; label: string; color?: string }[] = [
    { key: "all", label: "All" },
    { key: "tailwind", label: "Tailwind", color: "text-emerald-400" },
    { key: "headwind", label: "Headwind", color: "text-red-400" },
    { key: "neutral", label: "Neutral", color: "text-gray-400" },
    { key: "mixed", label: "Mixed", color: "text-yellow-400" },
  ]

  return (
    <div>
      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-4">
        {filterButtons.map(({ key, label, color }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
              filter === key
                ? "bg-[#2a2d3a] text-white"
                : "bg-[#1a1d27] text-gray-400 hover:bg-[#2a2d3a]/50 hover:text-gray-200"
            )}
          >
            <span className={filter === key ? color : undefined}>
              {label}
            </span>
            <span className="ml-1.5 text-xs opacity-60">
              ({counts[key]})
            </span>
          </button>
        ))}
      </div>

      {/* Articles */}
      <div className="space-y-3">
        {filteredAndSortedArticles.length === 0 ? (
          <div className="rounded-lg bg-[#1a1d27] border border-[#2a2d3a] p-6 text-center">
            <p className="text-gray-400">No {filter} articles found.</p>
          </div>
        ) : (
          filteredAndSortedArticles.map((article, index) => (
            <NewsCard key={`${article.link}-${index}`} article={article} />
          ))
        )}
      </div>
    </div>
  )
}

interface NewsCardProps {
  article: NewsArticle
}

function NewsCard({ article }: NewsCardProps) {
  const signalLabel =
    article.signal.charAt(0).toUpperCase() + article.signal.slice(1)
  const borderColor = getSignalColor(article.signal)

  return (
    <article
      className="rounded-lg bg-[#1a1d27] border border-[#2a2d3a] p-4 hover:bg-[#1e212b] transition-colors"
      style={{ borderLeftWidth: "3px", borderLeftColor: borderColor }}
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <a
          href={article.link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 group"
        >
          <h4 className="font-medium text-gray-100 group-hover:text-[#00C48C] transition-colors line-clamp-2">
            {article.title}
            <ExternalLink className="inline-block w-3 h-3 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h4>
        </a>
        <span
          className={cn(
            "px-2 py-0.5 rounded text-xs font-medium shrink-0",
            getSignalBgClass(article.signal)
          )}
        >
          {signalLabel}
        </span>
      </div>

      <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
        <span className="font-medium">{article.source}</span>
        <span>•</span>
        <span>{article.date}</span>
      </div>

      <p className="text-sm text-gray-400 line-clamp-2">{article.snippet}</p>
    </article>
  )
}
