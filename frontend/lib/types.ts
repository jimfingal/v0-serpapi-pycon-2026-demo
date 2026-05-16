export interface State {
  name: string
  abbreviation: string
  code: string
}

export interface NewsResult {
  title: string
  source: string
  date: string
  snippet: string
  link: string
  signal: 'tailwind' | 'headwind' | 'neutral'
}

export interface MarketBrief {
  brief: string
  urgency_score: number
  signal: 'tailwind' | 'headwind' | 'mixed' | 'neutral'
  top_story: string
  watch_for: string
  timestamp: string
}

export interface TrendDataPoint {
  date: string
  value: number
}

export interface TrendData {
  term: string
  data: TrendDataPoint[]
}

export interface StateDataResponse {
  state: State
  news: NewsResult[]
  brief: MarketBrief | null
  trends: TrendData[]
  error: string | null
}
