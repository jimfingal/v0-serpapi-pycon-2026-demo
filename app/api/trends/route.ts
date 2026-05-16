import { NextRequest, NextResponse } from "next/server"
import { SEARCH_TERMS } from "@/lib/states"
import type { TrendData, TrendDataPoint } from "@/lib/types"

// NOTE: In production, use server-side env vars without NEXT_PUBLIC_ prefix
const SERPAPI_KEY = process.env.SERPAPI_KEY || process.env.NEXT_PUBLIC_SERPAPI_KEY

interface TimelineDataPoint {
  date?: string
  values?: Array<{ value?: string | number }>
}

interface SerpApiTrendsResponse {
  interest_over_time?: {
    timeline_data?: TimelineDataPoint[]
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const stateCode = searchParams.get("stateCode")
  const stateName = searchParams.get("stateName")

  if (!stateCode || !stateName) {
    return NextResponse.json(
      { error: "stateCode and stateName parameters required" },
      { status: 400 }
    )
  }

  if (!SERPAPI_KEY) {
    return NextResponse.json({ error: "SerpApi key not configured" }, { status: 500 })
  }

  // Add state-specific context to some search terms
  const termsWithState = SEARCH_TERMS.map((term) => {
    if (term === "community solar") {
      return `community solar ${stateName}`
    }
    if (term === "utility commission solar") {
      return `${stateName} utility commission solar`
    }
    if (term === "virtual power plant") {
      return `virtual power plant ${stateName}`
    }
    return term
  })

  try {
    const results = await Promise.allSettled(
      termsWithState.map(async (term, index) => {
        const url = new URL("https://serpapi.com/search.json")
        url.searchParams.set("engine", "google_trends")
        url.searchParams.set("q", term)
        url.searchParams.set("date", "today 3-m")
        url.searchParams.set("geo", stateCode)
        url.searchParams.set("api_key", SERPAPI_KEY)

        const response = await fetch(url.toString())
        if (!response.ok) {
          throw new Error(`SerpApi Trends request failed: ${response.status}`)
        }
        const data = (await response.json()) as SerpApiTrendsResponse
        
        // Parse timeline data
        const timelineData = data.interest_over_time?.timeline_data || []
        const dataPoints: TrendDataPoint[] = timelineData.map((point) => ({
          date: point.date || "",
          value: Number(point.values?.[0]?.value) || 0,
        }))

        return {
          term: SEARCH_TERMS[index], // Use original term for display
          data: dataPoints,
        } as TrendData
      })
    )

    const trends: TrendData[] = results
      .filter((r): r is PromiseFulfilledResult<TrendData> => r.status === "fulfilled")
      .map((r) => r.value)

    return NextResponse.json({ trends })
  } catch (error) {
    console.error("Trends API error:", error)
    return NextResponse.json(
      { error: "Failed to fetch trends", trends: [] },
      { status: 500 }
    )
  }
}
