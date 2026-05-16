import type { Signal } from "./classify"

export interface NewsArticle {
  title: string
  source: string
  date: string
  snippet: string
  link: string
  signal: Signal
}

export interface MarketBrief {
  brief: string
  urgency_score: number
  signal: "tailwind" | "headwind" | "mixed" | "neutral"
  top_story: string
  watch_for: string
}

export interface TrendDataPoint {
  date: string
  value: number
}

export interface TrendData {
  term: string
  data: TrendDataPoint[]
}

export interface StateData {
  news: NewsArticle[]
  brief: MarketBrief | null
  trends: TrendData[]
  loading: boolean
  error: string | null
}
