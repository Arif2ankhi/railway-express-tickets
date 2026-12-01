import { cn } from "@/lib/utils"

type LogoProps = {
  className?: string
  markClassName?: string
  textClassName?: string
  tagline?: string
}

/**
 * RailConnect identity: an amber signal plate carrying a pair of rails
 * converging into the distance, next to a two-tone wordmark.
 */
export function Logo({
  className,
  markClassName = "size-8",
  textClassName = "text-xl",
  tagline,
}: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "grid shrink-0 place-items-center rounded-xl bg-signal-500 shadow-[0_8px_20px_-8px_rgba(255,138,13,0.9)]",
          markClassName
        )}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="#0a1b33"
          strokeLinecap="round"
          className="h-[64%] w-[64%]"
        >
          <path d="M9.8 3.5 6.6 20.5" strokeWidth="2.1" />
          <path d="M14.2 3.5 17.4 20.5" strokeWidth="2.1" />
          <path
            d="M9.14 7h5.72M8.21 12h7.58M7.36 16.5h9.28"
            strokeWidth="1.7"
          />
        </svg>
      </span>
      <span className="flex flex-col">
        <span
          className={cn(
            "font-semibold tracking-tight text-current",
            textClassName
          )}
        >
          Rail<span className="text-signal-500">Connect</span>
        </span>
        {tagline ? (
          <span className="mt-0.5 text-[10px] font-medium tracking-[0.16em] text-navy-400 uppercase">
            {tagline}
          </span>
        ) : null}
      </span>
    </span>
  )
}
