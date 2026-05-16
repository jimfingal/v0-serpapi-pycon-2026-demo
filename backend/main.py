import os
import asyncio
import json
from typing import Optional
from datetime import datetime

import fastapi
import fastapi.middleware.cors
from pydantic import BaseModel
import httpx
import anthropic

app = fastapi.FastAPI()

app.add_middleware(
    fastapi.middleware.cors.CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Environment variables
SERPAPI_KEY = os.environ.get("SERPAPI_KEY", "")
ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")

# State configurations
STATES = [
    {"name": "California", "abbreviation": "CA", "code": "US-CA"},
    {"name": "Texas", "abbreviation": "TX", "code": "US-TX"},
    {"name": "New York", "abbreviation": "NY", "code": "US-NY"},
    {"name": "Florida", "abbreviation": "FL", "code": "US-FL"},
    {"name": "Massachusetts", "abbreviation": "MA", "code": "US-MA"},
    {"name": "Colorado", "abbreviation": "CO", "code": "US-CO"},
    {"name": "New Jersey", "abbreviation": "NJ", "code": "US-NJ"},
    {"name": "Arizona", "abbreviation": "AZ", "code": "US-AZ"},
    {"name": "Illinois", "abbreviation": "IL", "code": "US-IL"},
    {"name": "Washington", "abbreviation": "WA", "code": "US-WA"},
]


class NewsResult(BaseModel):
    title: str
    source: str
    date: str
    snippet: str
    link: str
    signal: str  # tailwind, headwind, neutral


class MarketBrief(BaseModel):
    brief: str
    urgency_score: int
    signal: str
    top_story: str
    action: str
    timestamp: str


class TrendDataPoint(BaseModel):
    date: str
    value: int


class TrendData(BaseModel):
    term: str
    data: list[TrendDataPoint]


class StateDataResponse(BaseModel):
    state: dict
    news: list[NewsResult]
    brief: Optional[MarketBrief]
    trends: list[TrendData]
    error: Optional[str] = None


def classify_signal(text: str) -> str:
    """Classify a news story as tailwind, headwind, or neutral based on keywords."""
    text_lower = text.lower()
    tailwind_keywords = ["incentive", "credit", "extension", "approve", "pass", "growth", "support", "expand", "boost", "increase", "benefit"]
    headwind_keywords = ["cut", "repeal", "reduce", "oppose", "block", "delay", "ruling against", "eliminate", "restrict", "end", "halt"]
    
    tailwind_count = sum(1 for kw in tailwind_keywords if kw in text_lower)
    headwind_count = sum(1 for kw in headwind_keywords if kw in text_lower)
    
    if tailwind_count > headwind_count:
        return "tailwind"
    elif headwind_count > tailwind_count:
        return "headwind"
    return "neutral"


async def fetch_news_for_query(client: httpx.AsyncClient, query: str) -> list[dict]:
    """Fetch news results from SerpAPI for a given query."""
    if not SERPAPI_KEY:
        return []
    
    try:
        response = await client.get(
            "https://serpapi.com/search.json",
            params={
                "engine": "google_news",
                "q": query,
                "api_key": SERPAPI_KEY,
            },
            timeout=30.0,
        )
        response.raise_for_status()
        data = response.json()
        
        results = []
        news_results = data.get("news_results", [])
        
        for item in news_results[:5]:  # Limit to 5 per query
            source_info = item.get("source", {})
            results.append({
                "title": item.get("title", ""),
                "source": source_info.get("name", "Unknown") if isinstance(source_info, dict) else str(source_info),
                "date": item.get("date", ""),
                "snippet": item.get("snippet", ""),
                "link": item.get("link", ""),
            })
        
        return results
    except Exception as e:
        print(f"Error fetching news for query '{query}': {e}")
        return []


async def fetch_trends_for_term(client: httpx.AsyncClient, term: str, state_code: str) -> Optional[TrendData]:
    """Fetch Google Trends data from SerpAPI for a given term and state."""
    if not SERPAPI_KEY:
        return None
    
    try:
        response = await client.get(
            "https://serpapi.com/search.json",
            params={
                "engine": "google_trends",
                "q": term,
                "date": "today 3-m",
                "geo": state_code,
                "api_key": SERPAPI_KEY,
            },
            timeout=30.0,
        )
        response.raise_for_status()
        data = response.json()
        
        timeline_data = data.get("interest_over_time", {}).get("timeline_data", [])
        
        trend_points = []
        for point in timeline_data:
            date_str = point.get("date", "")
            values = point.get("values", [])
            value = values[0].get("extracted_value", 0) if values else 0
            trend_points.append(TrendDataPoint(date=date_str, value=value))
        
        return TrendData(term=term, data=trend_points)
    except Exception as e:
        print(f"Error fetching trends for term '{term}': {e}")
        return None


async def generate_market_brief(news_items: list[dict], state_name: str) -> Optional[MarketBrief]:
    """Generate an AI market brief using Claude."""
    if not ANTHROPIC_API_KEY or not news_items:
        return None
    
    try:
        client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)
        
        news_text = "\n\n".join([
            f"Title: {item['title']}\nSnippet: {item['snippet']}"
            for item in news_items
        ])
        
        system_prompt = """You are a solar market intelligence analyst for Lumen Energy, a commercial rooftop solar company. 
You will receive a batch of recent news snippets about solar policy in a given US state. 
Respond only in JSON with this shape:
{
  "brief": "2-3 sentence market summary",
  "urgency_score": <number 1-10>,
  "signal": "tailwind" | "headwind" | "mixed" | "neutral",
  "top_story": "one sentence about the single most important development",
  "action": "one sentence sales recommendation for Lumen's team"
}"""

        user_message = f"State: {state_name}\n\nRecent News:\n{news_text}"
        
        message = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=1024,
            system=system_prompt,
            messages=[
                {"role": "user", "content": user_message}
            ]
        )
        
        response_text = message.content[0].text.strip()
        
        # Parse JSON from response, handling potential markdown code blocks
        if response_text.startswith("```"):
            lines = response_text.split("\n")
            response_text = "\n".join(lines[1:-1])
        
        brief_data = json.loads(response_text)
        
        return MarketBrief(
            brief=brief_data.get("brief", ""),
            urgency_score=brief_data.get("urgency_score", 5),
            signal=brief_data.get("signal", "neutral"),
            top_story=brief_data.get("top_story", ""),
            action=brief_data.get("action", ""),
            timestamp=datetime.now().isoformat(),
        )
    except Exception as e:
        print(f"Error generating market brief: {e}")
        return None


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/states")
async def get_states() -> list[dict]:
    """Return list of monitored states."""
    return STATES


@app.get("/state/{state_abbr}")
async def get_state_data(state_abbr: str) -> StateDataResponse:
    """Fetch all data for a specific state."""
    # Find state
    state = next((s for s in STATES if s["abbreviation"] == state_abbr.upper()), None)
    if not state:
        raise fastapi.HTTPException(status_code=404, detail="State not found")
    
    state_name = state["name"]
    state_code = state["code"]
    
    # Build queries for news
    queries = [
        f"net metering {state_name} 2025",
        f"commercial solar incentive {state_name}",
        f"{state_name} utility commission solar ruling",
        "ITC solar tax credit",
    ]
    
    # Build terms for trends
    trend_terms = [
        "commercial solar",
        f"net metering {state_name}",
        "ITC extension",
        "solar incentives",
    ]
    
    async with httpx.AsyncClient() as client:
        # Fetch news and trends in parallel
        news_tasks = [fetch_news_for_query(client, q) for q in queries]
        trends_tasks = [fetch_trends_for_term(client, term, state_code) for term in trend_terms]
        
        all_results = await asyncio.gather(*news_tasks, *trends_tasks, return_exceptions=True)
        
        # Process news results
        news_results_raw = all_results[:len(queries)]
        all_news = []
        seen_urls = set()
        
        for result in news_results_raw:
            if isinstance(result, Exception):
                continue
            for item in result:
                if item["link"] not in seen_urls:
                    seen_urls.add(item["link"])
                    signal = classify_signal(item["title"] + " " + item["snippet"])
                    all_news.append(NewsResult(
                        title=item["title"],
                        source=item["source"],
                        date=item["date"],
                        snippet=item["snippet"],
                        link=item["link"],
                        signal=signal,
                    ))
        
        # Process trends results
        trends_results_raw = all_results[len(queries):]
        trends = []
        for result in trends_results_raw:
            if isinstance(result, TrendData):
                trends.append(result)
        
        # Generate AI brief
        brief = await generate_market_brief([n.model_dump() for n in all_news], state_name)
        
        error_msg = None
        if not SERPAPI_KEY:
            error_msg = "SERPAPI_KEY not configured"
        elif not all_news and not brief:
            error_msg = "No data available"
        
        return StateDataResponse(
            state=state,
            news=all_news,
            brief=brief,
            trends=trends,
            error=error_msg,
        )
