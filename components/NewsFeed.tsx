"use client"

import { ExternalLink } from "lucide-react"
import { cn } from "@/lib/utils"
import { getSignalBgClass, getSignalColor } from "@/lib/classify"
import type { NewsArticle } from "@/lib/types"

interface NewsFeedProps {
  articles: NewsArticle[]
}

export function NewsFeed({ articles }: NewsFeedProps) {
  if (articles.length === 0) {
    return (
      <div className="rounded-lg bg-[#1a1d27] border border-[#2a2d3a] p-8 text-center">
        <p className="text-gray-400">No news articles found for this state.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {articles.map((article, index) => (
        <NewsCard key={`${article.link}-${index}`} article={article} />
      ))}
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
