import { NextRequest, NextResponse } from "next/server"
import type { MarketBrief, NewsArticle } from "@/lib/types"

// NOTE: In production, use server-side env vars without NEXT_PUBLIC_ prefix
const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY || process.env.NEXT_PUBLIC_ANTHROPIC_KEY

const SYSTEM_PROMPT = `You are a solar policy analyst providing market intelligence on US state solar policy developments.
You will receive a batch of recent news snippets about solar policy in a given US state. 
Respond only in JSON with this shape:
{
  "brief": "2-3 sentence market summary",
  "urgency_score": <number 1-10>,
  "signal": "tailwind" | "headwind" | "mixed" | "neutral",
  "top_story": "one sentence about the single most important development",
  "watch_for": "one sentence highlighting key trends to monitor, upcoming rulings, pending decisions, or expected policy developments"
}

Guidelines:
- urgency_score: 1-3 = low activity/stable, 4-6 = moderate activity, 7-10 = high activity/significant changes

SIGNAL CLASSIFICATION (this is critical - get it right):
- "tailwind" = GOOD for solar industry. Examples: new solar capacity approved, incentive programs launched, net metering expanded, renewable energy mandates, pro-solar legislation passed, utility solar investments, community solar expansion
- "headwind" = BAD for solar industry. Examples: solar tariffs/fees introduced, net metering reduced, incentive programs cut, anti-solar legislation, permitting restrictions, utility opposition to rooftop solar
- "mixed" = both positive AND negative factors present in the news
- "neutral" = no significant policy changes, routine updates only

Remember: Expansion of solar capacity, new solar programs, and pro-renewable policies are TAILWINDS (positive), not headwinds.

- For watch_for: Focus on upcoming commission hearings, pending legislation, rate case decisions, interconnection rule changes, or emerging policy trends
- Be concise and informative`

export async function POST(request: NextRequest) {
  try {
    const { stateName, articles } = (await request.json()) as {
      stateName: string
      articles: NewsArticle[]
    }

    if (!stateName || !articles || articles.length === 0) {
      return NextResponse.json(
        { error: "stateName and articles required" },
        { status: 400 }
      )
    }

    if (!ANTHROPIC_KEY) {
      return NextResponse.json(
        { error: "Anthropic API key not configured" },
        { status: 500 }
      )
    }

    // Concatenate news for the prompt
    const newsContent = articles
      .slice(0, 15) // Limit to prevent token overflow
      .map((a, i) => `${i + 1}. ${a.title}\n   ${a.snippet}`)
      .join("\n\n")

    const userMessage = `State: ${stateName}\n\nRecent Solar Policy News:\n\n${newsContent}`

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 500,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: userMessage,
          },
        ],
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("Anthropic API error:", errorText)
      return NextResponse.json(
        { error: "Failed to generate brief" },
        { status: 500 }
      )
    }

    const data = await response.json()
    const content = data.content?.[0]?.text

    if (!content) {
      return NextResponse.json(
        { error: "No content in response" },
        { status: 500 }
      )
    }

    // Parse JSON from Claude's response
    const jsonMatch = content.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      console.error("Could not parse JSON from response:", content)
      return NextResponse.json(
        { error: "Invalid response format" },
        { status: 500 }
      )
    }

    const brief: MarketBrief = JSON.parse(jsonMatch[0])
    return NextResponse.json({ brief })
  } catch (error) {
    console.error("Brief API error:", error)
    return NextResponse.json(
      { error: "Failed to generate brief" },
      { status: 500 }
    )
  }
}
