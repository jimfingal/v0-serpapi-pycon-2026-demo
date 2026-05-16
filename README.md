# Solar Policy Intelligence Dashboard

A real-time market intelligence tool that monitors solar policy news, regulatory activity, and search trends across US states.

## What it does

- **News Aggregation**: Fetches and filters solar/energy news using SerpAPI, with relevance filtering to remove unrelated content
- **AI-Powered Briefs**: Generates market summaries with signal classification (tailwind/headwind/mixed/neutral) and highlights trends to watch
- **Google Trends**: Tracks search interest for key terms like community solar, virtual power plants, and battery storage by state

## Tech Stack

- **Frontend**: Next.js + React + Tailwind CSS
- **Backend**: Python FastAPI with SerpAPI SDK
- **AI**: Claude (via Anthropic API) for market brief generation
- **Deployment**: Vercel with experimentalServices for Python backend

## Environment Variables

- `SERPAPI_KEY` - SerpAPI key for news and trends data
- `ANTHROPIC_API_KEY` - Anthropic API key for AI brief generation
