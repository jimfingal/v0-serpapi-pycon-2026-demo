"use client"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import type { TrendData } from "@/lib/types"

interface TrendsPanelProps {
  trends: TrendData[]
  stateName: string
}

const CHART_COLORS = ["#00C48C", "#3b82f6", "#f59e0b", "#ec4899"]

export function TrendsPanel({ trends, stateName }: TrendsPanelProps) {
  if (trends.length === 0) {
    return (
      <aside className="w-80 bg-[#1a1d27] border-l border-[#2a2d3a] p-4 overflow-y-auto">
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
          Google Trends (90 days)
        </h3>
        <p className="text-sm text-gray-500">Loading trends data...</p>
      </aside>
    )
  }

  return (
    <aside className="w-80 bg-[#1a1d27] border-l border-[#2a2d3a] p-4 overflow-y-auto">
      <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
        Google Trends - {stateName}
      </h3>
      <p className="text-xs text-gray-500 mb-4">90-day interest over time</p>

      <div className="space-y-4">
        {trends.map((trend, index) => (
          <TrendChart
            key={trend.term}
            trend={trend}
            color={CHART_COLORS[index % CHART_COLORS.length]}
          />
        ))}
      </div>
    </aside>
  )
}

interface TrendChartProps {
  trend: TrendData
  color: string
}

function TrendChart({ trend, color }: TrendChartProps) {
  // If no data, show placeholder
  if (!trend.data || trend.data.length === 0) {
    return (
      <div className="bg-[#0f1117] rounded-lg p-3 border border-[#2a2d3a]">
        <h4 className="text-sm font-medium text-gray-300 mb-2 capitalize">
          {trend.term}
        </h4>
        <div className="h-16 flex items-center justify-center">
          <span className="text-xs text-gray-500">No data available</span>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-[#0f1117] rounded-lg p-3 border border-[#2a2d3a]">
      <h4 className="text-sm font-medium text-gray-300 mb-2 capitalize">
        {trend.term}
      </h4>
      <div className="h-16">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trend.data}>
            <XAxis dataKey="date" hide />
            <YAxis hide domain={[0, 100]} />
            <Tooltip
              contentStyle={{
                backgroundColor: "#1a1d27",
                border: "1px solid #2a2d3a",
                borderRadius: "8px",
                fontSize: "12px",
              }}
              labelStyle={{ color: "#9ca3af" }}
              itemStyle={{ color: color }}
              formatter={(value: number) => [`${value}`, "Interest"]}
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 3, fill: color }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
