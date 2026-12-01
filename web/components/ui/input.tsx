import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-xl border border-navy-600/25 bg-white px-3.5 py-2 text-sm font-medium text-navy-900 shadow-sm transition outline-none placeholder:font-normal placeholder:text-navy-400 hover:border-navy-600/45 focus:border-signal-500 focus:ring-4 focus:ring-signal-500/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-500 aria-invalid:ring-red-500/20",
        className
      )}
      {...props}
    />
  )
}

export { Input }
