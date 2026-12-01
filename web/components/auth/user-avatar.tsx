import Image from "next/image"
import { cn } from "@/lib/utils"

const sizes = {
  sm: { px: 32, className: "size-8" },
  md: { px: 40, className: "size-10" },
  lg: { px: 56, className: "size-14" },
} as const

type UserAvatarProps = {
  name: string
  image?: string | null
  size?: keyof typeof sizes
  className?: string
}

export function UserAvatar({
  name,
  image,
  size = "md",
  className,
}: UserAvatarProps) {
  const { px, className: sizeClass } = sizes[size]

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 overflow-hidden rounded-full bg-navy-800",
        sizeClass,
        className
      )}
    >
      <Image
        src={image || "/avatar-placeholder.svg"}
        alt={image ? name : "Default profile picture"}
        width={px}
        height={px}
        unoptimized
        className="size-full object-cover"
      />
    </span>
  )
}
