import os
import json
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse
from serpapi import Client

SERPAPI_KEY = os.environ.get("SERPAPI_KEY") or os.environ.get("NEXT_PUBLIC_SERPAPI_KEY")

# Keywords that indicate an article is relevant to solar/energy
RELEVANCE_KEYWORDS = [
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

# Keywords for signal classification
TAILWIND_KEYWORDS = [
    "incentive", "credit", "rebate", "subsidy", "grant", "expansion",
    "approved", "passes", "enacted", "boost", "growth", "investment",
    "favorable", "support", "mandate", "target", "goal", "increase",
    "pro-solar", "renewable portfolio", "clean energy standard"
]

HEADWIND_KEYWORDS = [
    "tariff", "fee", "cut", "reduce", "eliminate", "oppose", "block",
    "challenge", "lawsuit", "repeal", "rollback", "restrict", "ban",
    "moratorium", "delay", "suspend", "anti-solar", "net metering cut"
]


def is_relevant_article(title: str, snippet: str) -> bool:
    """Check if an article is relevant to solar/energy topics."""
    text = f"{title} {snippet}".lower()
    return any(keyword.lower() in text for keyword in RELEVANCE_KEYWORDS)


def classify_signal(text: str) -> str:
    """Classify article sentiment as tailwind, headwind, or neutral."""
    text_lower = text.lower()
    has_tailwind = any(kw in text_lower for kw in TAILWIND_KEYWORDS)
    has_headwind = any(kw in text_lower for kw in HEADWIND_KEYWORDS)
    
    if has_tailwind and has_headwind:
        return "mixed"
    elif has_tailwind:
        return "tailwind"
    elif has_headwind:
        return "headwind"
    return "neutral"


def get_news_queries(state_name: str) -> list[str]:
    """Generate search queries for a given state."""
    return [
        f"solar energy policy {state_name} 2026",
        f"renewable energy {state_name} 2026",
        f"solar incentives {state_name}",
        f"net metering {state_name} 2026",
        f"community solar {state_name}",
    ]


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        # Parse query parameters
        parsed_url = urlparse(self.path)
        query_params = parse_qs(parsed_url.query)
        state_name = query_params.get("state", [None])[0]

        if not state_name:
            self.send_response(400)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"error": "State parameter required"}).encode())
            return

        if not SERPAPI_KEY:
            self.send_response(500)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"error": "SerpApi key not configured"}).encode())
            return

        try:
            client = Client(api_key=SERPAPI_KEY)
            queries = get_news_queries(state_name)
            
            seen = set()
            articles = []

            for query in queries:
                try:
                    results = client.search({
                        "engine": "google_news",
                        "q": query,
                    })
                    
                    news_results = results.get("news_results", [])
                    
                    for item in news_results:
                        title = item.get("title", "")
                        snippet = item.get("snippet", "")
                        link = item.get("link", "")
                        
                        # Skip irrelevant articles
                        if not is_relevant_article(title, snippet):
                            continue
                        
                        if link and link not in seen:
                            seen.add(link)
                            text = f"{title} {snippet}"
                            articles.append({
                                "title": title or "Untitled",
                                "source": item.get("source", {}).get("name", "Unknown Source"),
                                "date": item.get("date", "Unknown Date"),
                                "snippet": snippet,
                                "link": link,
                                "signal": classify_signal(text),
                            })
                except Exception as e:
                    print(f"Error fetching news for query '{query}': {e}")
                    continue

            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"articles": articles}).encode())

        except Exception as e:
            print(f"News API error: {e}")
            self.send_response(500)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"error": "Failed to fetch news", "articles": []}).encode())
