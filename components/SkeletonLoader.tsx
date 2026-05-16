"use client"

import { cn } from "@/lib/utils"

interface SkeletonLoaderProps {
  className?: string
}

export function SkeletonCard({ className }: SkeletonLoaderProps) {
  return (
    <div
      className={cn(
        "rounded-lg bg-[#1a1d27] border border-[#2a2d3a] p-4 animate-pulse",
        className
      )}
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="h-4 w-24 bg-[#2a2d3a] rounded" />
        <div className="h-4 w-16 bg-[#2a2d3a] rounded" />
      </div>
      <div className="space-y-2">
        <div className="h-3 w-full bg-[#2a2d3a] rounded" />
        <div className="h-3 w-3/4 bg-[#2a2d3a] rounded" />
      </div>
    </div>
  )
}

export function SkeletonBrief() {
  return (
    <div className="rounded-lg bg-[#1a1d27] border border-[#2a2d3a] p-6 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="h-5 w-5 bg-[#2a2d3a] rounded" />
          <div className="h-5 w-32 bg-[#2a2d3a] rounded" />
        </div>
        <div className="h-4 w-24 bg-[#2a2d3a] rounded" />
      </div>
      <div className="flex items-center gap-4 mb-4">
        <div className="h-8 w-20 bg-[#2a2d3a] rounded-full" />
        <div className="h-12 w-16 bg-[#2a2d3a] rounded" />
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-4 w-full bg-[#2a2d3a] rounded" />
        <div className="h-4 w-5/6 bg-[#2a2d3a] rounded" />
      </div>
      <div className="space-y-3">
        <div className="h-4 w-full bg-[#2a2d3a] rounded" />
        <div className="h-16 w-full bg-[#2a2d3a]/50 rounded" />
      </div>
    </div>
  )
}

export function SkeletonTrends() {
  return (
    <div className="space-y-4">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="rounded-lg bg-[#1a1d27] border border-[#2a2d3a] p-4 animate-pulse"
        >
          <div className="h-4 w-24 bg-[#2a2d3a] rounded mb-3" />
          <div className="h-16 w-full bg-[#2a2d3a] rounded" />
        </div>
      ))}
    </div>
  )
}

export function SkeletonNewsList() {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}
