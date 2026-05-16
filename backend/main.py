import os
import asyncio
import json
from typing import Optional
from datetime import datetime

import fastapi
import fastapi.middleware.cors
from pydantic import BaseModel
import serpapi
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

# Search terms for trends panel
SEARCH_TERMS = [
    "commercial solar",
    "community solar",
    "solar incentives",
    "virtual power plant",
    "front of the meter battery storage",
]

# Keywords for relevance filtering
RELEVANCE_KEYWORDS = [
    "solar", "renewable", "energy", "utility", "grid", "battery", "storage",
    "power", "electricity", "electric", "megawatt", "kilowatt", "photovoltaic",
    "pv", "net metering", "interconnection", "rate case", "commission", "puc",
    "ferc", "ira", "itc", "tax credit", "incentive", "tariff", "clean energy",
    "carbon", "emissions", "climate", "virtual power plant", "vpp", "distributed",
    "rooftop", "community solar",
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
    watch_for: str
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


def is_relevant_article(title: str, snippet: str, state_name: str = None) -> bool:
    """Check if an article is relevant to solar/energy topics and the given state."""
    text = f"{title} {snippet}".lower()
    
    # Must contain solar/energy keywords
    has_energy_keyword = any(keyword.lower() in text for keyword in RELEVANCE_KEYWORDS)
    if not has_energy_keyword:
        return False
    
    # If state is provided, check for state relevance
    if state_name:
        state_lower = state_name.lower()
        # List of other states to filter out (if article mentions these but not our state)
        other_states = [
            "california", "texas", "new york", "florida", "massachusetts",
            "colorado", "new jersey", "arizona", "illinois", "washington",
            "oregon", "delaware", "nevada", "georgia", "north carolina",
            "south carolina", "pennsylvania", "ohio", "michigan", "virginia",
            "maryland", "connecticut", "minnesota", "wisconsin", "indiana"
        ]
        
        # Check if article mentions our target state
        mentions_target_state = state_lower in text
        
        # Check if article mentions other states
        other_state_mentions = [s for s in other_states if s != state_lower and s in text]
        
        # If article mentions other states but not our target state, filter it out
        if other_state_mentions and not mentions_target_state:
            return False
    
    return True


def classify_signal(text: str) -> str:
    """Classify a news story as tailwind, headwind, or neutral based on keywords."""
    text_lower = text.lower()
    
    # Check for specific phrases first (higher priority)
    headwind_phrases = [
        "tax credit expir", "itc expir", "credit expir", "incentive expir",
        "tax credit phaseout", "credit phaseout", "subsidy cut", "program end",
        "net metering cut", "net metering reduc", "tariff increas"
    ]
    tailwind_phrases = [
        "tax credit extension", "itc extension", "credit extension",
        "new incentive", "incentive program", "capacity approv",
        "megawatt approv", "solar expansion", "community solar"
    ]
    
    # Check headwind phrases first
    for phrase in headwind_phrases:
        if phrase in text_lower:
            return "headwind"
    
    # Check tailwind phrases
    for phrase in tailwind_phrases:
        if phrase in text_lower:
            return "tailwind"
    
    # Fall back to keyword counting
    tailwind_keywords = [
        "extension", "approve", "pass", "growth", 
        "support", "expand", "boost", "increase", "benefit", "launch",
        "new program", "megawatt", "capacity", "investment", "funding"
    ]
    headwind_keywords = [
        "expir", "cut", "repeal", "reduce", "oppose", "block", "delay", 
        "ruling against", "eliminate", "restrict", "end", "halt",
        "tariff", "fee", "penalty", "ban", "phaseout", "phase out"
    ]
    
    tailwind_count = sum(1 for kw in tailwind_keywords if kw in text_lower)
    headwind_count = sum(1 for kw in headwind_keywords if kw in text_lower)
    
    if tailwind_count > headwind_count:
        return "tailwind"
    elif headwind_count > tailwind_count:
        return "headwind"
    return "neutral"


def fetch_news_for_query(client: serpapi.Client, query: str) -> list[dict]:
    """Fetch news results from SerpAPI for a given query."""
    try:
        results = client.search({
            "engine": "google_news",
            "q": query,
        })
        
        news_items = []
        news_results = results.get("news_results", [])
        
        for item in news_results[:5]:  # Limit to 5 per query
            source_info = item.get("source", {})
            news_items.append({
                "title": item.get("title", ""),
                "source": source_info.get("name", "Unknown") if isinstance(source_info, dict) else str(source_info),
                "date": item.get("date", ""),
                "snippet": item.get("snippet", ""),
                "link": item.get("link", ""),
            })
        
        return news_items
    except Exception as e:
        print(f"Error fetching news for query '{query}': {e}")
        return []


def fetch_trends_for_term(client: serpapi.Client, term: str, state_code: str) -> Optional[TrendData]:
    """Fetch Google Trends data from SerpAPI for a given term and state."""
    try:
        results = client.search({
            "engine": "google_trends",
            "q": term,
            "date": "today 3-m",
            "geo": state_code,
        })
        
        timeline_data = results.get("interest_over_time", {}).get("timeline_data", [])
        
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


def generate_market_brief(news_items: list[dict], state_name: str) -> Optional[MarketBrief]:
    """Generate an AI market brief using Claude."""
    if not ANTHROPIC_API_KEY or not news_items:
        return None
    
    try:
        client = anthropic.Anthropic(api_key=ANTHROPIC_API_KEY)
        
        news_text = "\n\n".join([
            f"Title: {item['title']}\nSnippet: {item['snippet']}"
            for item in news_items
        ])
        
        system_prompt = """You are a solar policy analyst providing market intelligence on US state solar policy developments.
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
- THE SCORE AND SIGNAL MUST BE ALIGNED:
  - urgency_score 1-3 = "headwind" (bad news for solar)
  - urgency_score 4-6 = "neutral" or "mixed" (no clear direction)
  - urgency_score 7-10 = "tailwind" (good news for solar)

SIGNAL CLASSIFICATION (this is critical - get it right):
- "tailwind" (score 7-10) = GOOD for solar industry, encourages solar development. Examples: new solar capacity approved, incentive programs launched, net metering expanded, renewable energy mandates, pro-solar legislation passed, utility solar investments, community solar expansion, ITC tax credit EXTENSION or EXPANSION, new tax credits, increased funding
- "headwind" (score 1-3) = BAD for solar industry, discourages solar development. Examples: solar tariffs/fees introduced, net metering reduced, incentive programs cut, anti-solar legislation, permitting restrictions, utility opposition to rooftop solar, ITC tax credit EXPIRATION or REDUCTION, tax credit phaseout, subsidy cuts, regulatory uncertainty
- "mixed" (score 4-6) = both positive AND negative factors present in the news
- "neutral" (score 4-6) = no significant policy changes, routine updates only

IMPORTANT DISTINCTIONS:
- ITC/tax credit EXTENSION, EXPANSION, or RENEWAL = TAILWIND (score 7-10)
- ITC/tax credit EXPIRATION, REDUCTION, or PHASEOUT = HEADWIND (score 1-3)
- New capacity, new programs, new investments = TAILWIND (score 7-10)
- Program cuts, project cancellations, regulatory barriers = HEADWIND (score 1-3)

- For watch_for: Focus on upcoming commission hearings, pending legislation, rate case decisions, interconnection rule changes, or emerging policy trends
- Be concise and informative"""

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
            watch_for=brief_data.get("watch_for", ""),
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
    
    if not SERPAPI_KEY:
        return StateDataResponse(
            state=state,
            news=[],
            brief=None,
            trends=[],
            error="SERPAPI_KEY not configured",
        )
    
    # Initialize SerpAPI client
    client = serpapi.Client(api_key=SERPAPI_KEY)
    
    # Build queries for news
    queries = [
        f"net metering {state_name} 2026",
        f"commercial solar incentive {state_name}",
        f"{state_name} utility commission solar ruling",
        "ITC solar tax credit",
    ]
    
    # Build terms for trends (with state-specific context)
    trend_terms = []
    for term in SEARCH_TERMS:
        if term == "community solar":
            trend_terms.append(f"community solar {state_name}")
        elif term == "virtual power plant":
            trend_terms.append(f"virtual power plant {state_name}")
        else:
            trend_terms.append(term)
    
    # Fetch news for all queries
    all_news = []
    seen_urls = set()
    
    for query in queries:
        news_items = fetch_news_for_query(client, query)
        for item in news_items:
            title = item.get("title", "")
            snippet = item.get("snippet", "")
            link = item.get("link", "")
            
            # Skip irrelevant articles or articles about other states
            if not is_relevant_article(title, snippet, state_name):
                continue
            
            if link and link not in seen_urls:
                seen_urls.add(link)
                signal = classify_signal(title + " " + snippet)
                all_news.append(NewsResult(
                    title=title,
                    source=item.get("source", "Unknown"),
                    date=item.get("date", ""),
                    snippet=snippet,
                    link=link,
                    signal=signal,
                ))
    
    # Fetch trends for all terms
    trends = []
    for term in trend_terms:
        trend_data = fetch_trends_for_term(client, term, state_code)
        if trend_data:
            trends.append(trend_data)
    
    # Generate AI brief
    brief = generate_market_brief([n.model_dump() for n in all_news], state_name)
    
    error_msg = None
    if not all_news and not brief:
        error_msg = "No data available"
    
    return StateDataResponse(
        state=state,
        news=all_news,
        brief=brief,
        trends=trends,
        error=error_msg,
    )
