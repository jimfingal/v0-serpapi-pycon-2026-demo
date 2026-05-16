import { NextRequest, NextResponse } from "next/server"
import { getNewsQueries } from "@/lib/states"
import { classifySignal } from "@/lib/classify"
import type { NewsArticle } from "@/lib/types"

// NOTE: In production, use server-side env vars without NEXT_PUBLIC_ prefix
const SERPAPI_KEY = process.env.SERPAPI_KEY || process.env.NEXT_PUBLIC_SERPAPI_KEY

// Keywords that indicate an article is relevant to solar/energy
const RELEVANCE_KEYWORDS = [
  "solar",
  "renewable",
  "energy",
  "utility",
  "grid",
  "battery",
  "storage",
  "power",
  "electricity",
  "electric",
  "megawatt",
  "kilowatt",
  "photovoltaic",
  "pv",
  "net metering",
  "interconnection",
  "rate case",
  "commission",
  "puc",
  "ferc",
  "ira",
  "itc",
  "tax credit",
  "incentive",
  "tariff",
  "clean energy",
  "carbon",
  "emissions",
  "climate",
  "virtual power plant",
  "vpp",
  "distributed",
  "rooftop",
  "community solar",
]

// Check if an article is relevant to solar/energy topics
function isRelevantArticle(title: string, snippet: string): boolean {
  const text = `${title} ${snippet}`.toLowerCase()
  return RELEVANCE_KEYWORDS.some((keyword) => text.includes(keyword.toLowerCase()))
}

interface SerpApiNewsResult {
  title?: string
  source?: { name?: string }
  date?: string
  snippet?: string
  link?: string
}

interface SerpApiResponse {
  news_results?: SerpApiNewsResult[]
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const stateName = searchParams.get("state")

  if (!stateName) {
    return NextResponse.json({ error: "State parameter required" }, { status: 400 })
  }

  if (!SERPAPI_KEY) {
    return NextResponse.json({ error: "SerpApi key not configured" }, { status: 500 })
  }

  const queries = getNewsQueries(stateName)
  
  try {
    // Fire parallel fetch calls for all queries
    const results = await Promise.allSettled(
      queries.map(async (query) => {
        const url = new URL("https://serpapi.com/search.json")
        url.searchParams.set("engine", "google_news")
        url.searchParams.set("q", query)
        url.searchParams.set("api_key", SERPAPI_KEY)

        const response = await fetch(url.toString())
        if (!response.ok) {
          throw new Error(`SerpApi request failed: ${response.status}`)
        }
        return response.json() as Promise<SerpApiResponse>
      })
    )

    // Combine and deduplicate results by URL
    const seen = new Set<string>()
    const articles: NewsArticle[] = []

    for (const result of results) {
      if (result.status === "fulfilled" && result.value.news_results) {
        for (const item of result.value.news_results) {
          const title = item.title || ""
          const snippet = item.snippet || ""
          
          // Skip irrelevant articles (e.g., product reviews, unrelated topics)
          if (!isRelevantArticle(title, snippet)) {
            continue
          }
          
          if (item.link && !seen.has(item.link)) {
            seen.add(item.link)
            const text = `${title} ${snippet}`
            articles.push({
              title: title || "Untitled",
              source: item.source?.name || "Unknown Source",
              date: item.date || "Unknown Date",
              snippet: snippet,
              link: item.link,
              signal: classifySignal(text),
            })
          }
        }
      }
    }

    return NextResponse.json({ articles })
  } catch (error) {
    console.error("News API error:", error)
    return NextResponse.json(
      { error: "Failed to fetch news", articles: [] },
      { status: 500 }
    )
  }
}
