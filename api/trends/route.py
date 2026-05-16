import os
import json
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, urlparse
from serpapi import Client

SERPAPI_KEY = os.environ.get("SERPAPI_KEY") or os.environ.get("NEXT_PUBLIC_SERPAPI_KEY")

SEARCH_TERMS = [
    "commercial solar",
    "community solar",
    "solar incentives",
    "virtual power plant",
    "front of the meter battery storage",
]


def get_terms_with_state(state_name: str) -> list[tuple[str, str]]:
    """Return list of (display_term, search_term) tuples with state context."""
    terms = []
    for term in SEARCH_TERMS:
        if term == "community solar":
            terms.append((term, f"community solar {state_name}"))
        elif term == "virtual power plant":
            terms.append((term, f"virtual power plant {state_name}"))
        else:
            terms.append((term, term))
    return terms


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        # Parse query parameters
        parsed_url = urlparse(self.path)
        query_params = parse_qs(parsed_url.query)
        state_code = query_params.get("stateCode", [None])[0]
        state_name = query_params.get("stateName", [None])[0]

        if not state_code or not state_name:
            self.send_response(400)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"error": "stateCode and stateName parameters required"}).encode())
            return

        if not SERPAPI_KEY:
            self.send_response(500)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"error": "SerpApi key not configured"}).encode())
            return

        try:
            client = Client(api_key=SERPAPI_KEY)
            terms_with_state = get_terms_with_state(state_name)
            trends = []

            for display_term, search_term in terms_with_state:
                try:
                    results = client.search({
                        "engine": "google_trends",
                        "q": search_term,
                        "date": "today 3-m",
                        "geo": state_code,
                    })
                    
                    timeline_data = results.get("interest_over_time", {}).get("timeline_data", [])
                    
                    data_points = []
                    for point in timeline_data:
                        values = point.get("values", [])
                        value = 0
                        if values and len(values) > 0:
                            raw_value = values[0].get("value", 0)
                            try:
                                value = int(raw_value) if raw_value else 0
                            except (ValueError, TypeError):
                                value = 0
                        
                        data_points.append({
                            "date": point.get("date", ""),
                            "value": value,
                        })
                    
                    trends.append({
                        "term": display_term,
                        "data": data_points,
                    })
                    
                except Exception as e:
                    print(f"Error fetching trends for '{search_term}': {e}")
                    # Add empty trend data on error
                    trends.append({
                        "term": display_term,
                        "data": [],
                    })

            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"trends": trends}).encode())

        except Exception as e:
            print(f"Trends API error: {e}")
            self.send_response(500)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"error": "Failed to fetch trends", "trends": []}).encode())
