export type Signal = "tailwind" | "headwind" | "neutral"

const TAILWIND_KEYWORDS = [
  "incentive",
  "credit",
  "extension",
  "approve",
  "approved",
  "pass",
  "passed",
  "growth",
  "support",
  "supports",
  "expand",
  "expanded",
  "boost",
  "increase",
  "increases",
  "benefit",
  "benefits",
  "savings",
  "rebate",
  "grant",
  "funding",
]

const HEADWIND_KEYWORDS = [
  "cut",
  "cuts",
  "repeal",
  "repealed",
  "reduce",
  "reduced",
  "oppose",
  "opposed",
  "block",
  "blocked",
  "delay",
  "delayed",
  "ruling against",
  "reject",
  "rejected",
  "eliminate",
  "eliminated",
  "slash",
  "slashed",
  "halt",
  "halted",
  "suspend",
  "suspended",
  "end",
  "ends",
  "ending",
  "threat",
  "threatens",
]

export function classifySignal(text: string): Signal {
  const lowerText = text.toLowerCase()
  
  let tailwindScore = 0
  let headwindScore = 0
  
  for (const keyword of TAILWIND_KEYWORDS) {
    if (lowerText.includes(keyword)) {
      tailwindScore++
    }
  }
  
  for (const keyword of HEADWIND_KEYWORDS) {
    if (lowerText.includes(keyword)) {
      headwindScore++
    }
  }
  
  if (tailwindScore > headwindScore) {
    return "tailwind"
  } else if (headwindScore > tailwindScore) {
    return "headwind"
  }
  
  return "neutral"
}

export function getSignalColor(signal: Signal | "mixed"): string {
  switch (signal) {
    case "tailwind":
      return "#00C48C" // Lumen green
    case "headwind":
      return "#ef4444" // Red
    case "mixed":
      return "#eab308" // Yellow
    case "neutral":
    default:
      return "#6b7280" // Gray
  }
}

export function getSignalBgClass(signal: Signal | "mixed" | string): string {
  switch (signal) {
    case "tailwind":
      return "bg-emerald-500/20 text-emerald-400"
    case "headwind":
      return "bg-red-500/20 text-red-400"
    case "mixed":
      return "bg-yellow-500/20 text-yellow-400"
    case "neutral":
    default:
      return "bg-gray-500/20 text-gray-400"
  }
}

export function getScoreColor(score: number): string {
  if (score >= 7) return "#00C48C" // Green
  if (score >= 4) return "#eab308" // Yellow
  return "#ef4444" // Red
}
