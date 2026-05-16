export interface StateConfig {
  name: string
  abbreviation: string
  code: string // Google Trends geo code
}

export const MONITORED_STATES: StateConfig[] = [
  { name: "California", abbreviation: "CA", code: "US-CA" },
  { name: "Texas", abbreviation: "TX", code: "US-TX" },
  { name: "New York", abbreviation: "NY", code: "US-NY" },
  { name: "Florida", abbreviation: "FL", code: "US-FL" },
  { name: "Massachusetts", abbreviation: "MA", code: "US-MA" },
  { name: "Colorado", abbreviation: "CO", code: "US-CO" },
  { name: "New Jersey", abbreviation: "NJ", code: "US-NJ" },
  { name: "Arizona", abbreviation: "AZ", code: "US-AZ" },
  { name: "Illinois", abbreviation: "IL", code: "US-IL" },
  { name: "Washington", abbreviation: "WA", code: "US-WA" },
]

export const SEARCH_TERMS = [
  "commercial solar",
  "community solar",
  "utility commission solar",
  "solar incentives",
  "virtual power plant",
  "front of the meter battery storage",
]

export function getNewsQueries(stateName: string): string[] {
  return [
    `net metering ${stateName} 2026`,
    `commercial solar incentive ${stateName}`,
    `${stateName} utility commission solar ruling`,
    `ITC solar tax credit`,
  ]
}
