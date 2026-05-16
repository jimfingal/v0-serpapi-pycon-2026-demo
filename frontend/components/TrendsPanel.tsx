'use client'

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import type { TrendData } from '@/lib/types'

interface TrendsPanelProps {
  trends: TrendData[]
  isLoading: boolean
  stateName: string
}

const CHART_COLORS = ['#00C48C', '#3b82f6', '#f59e0b', '#ec4899']

export function TrendsPanel({ trends, isLoading, stateName }: TrendsPanelProps) {
  if (isLoading) {
    return (
      <aside className="w-80 border-l border-[#2a2d3a] h-full overflow-y-auto flex-shrink-0 hidden lg:block">
        <div className="p-4 border-b border-[#2a2d3a]">
          <h2 className="text-sm font-semibold text-[#9ca3af] uppercase tracking-wider">Search Trends</h2>
          <p className="text-xs text-[#6b7280] mt-1">90-day interest</p>
        </div>
        <div className="p-4 space-y-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i}>
              <div className="h-4 bg-[#2a2d3a] rounded w-2/3 mb-2 animate-pulse" />
              <div className="h-20 bg-[#2a2d3a] rounded animate-pulse" />
            </div>
          ))}
        </div>
      </aside>
    )
  }

  if (trends.length === 0) {
    return (
      <aside className="w-80 border-l border-[#2a2d3a] h-full overflow-y-auto flex-shrink-0 hidden lg:block">
        <div className="p-4 border-b border-[#2a2d3a]">
          <h2 className="text-sm font-semibold text-[#9ca3af] uppercase tracking-wider">Search Trends</h2>
          <p className="text-xs text-[#6b7280] mt-1">90-day interest</p>
        </div>
        <div className="p-4">
          <p className="text-sm text-[#6b7280]">No trend data available.</p>
        </div>
      </aside>
    )
  }

  return (
    <aside className="w-80 border-l border-[#2a2d3a] h-full overflow-y-auto flex-shrink-0 hidden lg:block">
      <div className="p-4 border-b border-[#2a2d3a]">
        <h2 className="text-sm font-semibold text-[#9ca3af] uppercase tracking-wider">Search Trends</h2>
        <p className="text-xs text-[#6b7280] mt-1">90-day interest for {stateName}</p>
      </div>
      <div className="p-4 space-y-6">
        {trends.map((trend, index) => (
          <div key={trend.term}>
            <h3 className="text-sm font-medium text-[#e5e7eb] mb-2 truncate" title={trend.term}>
              {trend.term}
            </h3>
            <div className="h-20 bg-[#1a1d27] rounded border border-[#2a2d3a] p-2">
              {trend.data.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend.data}>
                    <XAxis dataKey="date" hide />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1a1d27',
                        border: '1px solid #2a2d3a',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      labelStyle={{ color: '#9ca3af' }}
                      itemStyle={{ color: CHART_COLORS[index % CHART_COLORS.length] }}
                    />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke={CHART_COLORS[index % CHART_COLORS.length]}
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-[#6b7280]">
                  No data
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </aside>
  )
}
