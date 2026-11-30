import type { HTMLAttributes } from "react"
import { cn } from "@/lib/utils"

type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  /** Use "dark" on the navy hero and footer surfaces */
  tone?: "light" | "dark"
}

/**
 * Loading placeholder. Pulse is skipped for people who prefer reduced motion,
 * in which case it reads as a static placeholder block.
 */
function Skeleton({ className, tone = "light", ...props }: SkeletonProps) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "rounded-lg motion-safe:animate-pulse",
        tone === "dark" ? "bg-white/10" : "bg-muted",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton }
