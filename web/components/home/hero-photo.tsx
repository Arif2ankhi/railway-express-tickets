"use client"

/*
 * Hero photo: "3029 with down 702 Subarna Express" by Mahir 2502
 * — https://commons.wikimedia.org/wiki/File:3029_with_down_702_Subarna_Express.jpg
 * License: CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/)
 */
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

/**
 * The hero photograph with a composed loading skeleton underneath:
 * a navy frame with a platform band, fading out once the image decodes.
 */
export function HeroPhoto() {
  const [loaded, setLoaded] = useState(false)
  const imageRef = useRef<HTMLImageElement>(null)

  // A cached image can finish before hydration, so onLoad alone is not enough.
  useEffect(() => {
    if (imageRef.current?.complete) setLoaded(true)
  }, [])

  return (
    <>
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0 overflow-hidden bg-navy-800 motion-safe:transition-opacity motion-safe:duration-500",
          loaded && "opacity-0"
        )}
      >
        <Skeleton
          tone="dark"
          className="h-full w-full rounded-none bg-white/[0.06]"
        />
        <div className="absolute inset-x-0 bottom-0 h-[38%] border-t border-white/10 bg-white/[0.04]" />
        <div className="absolute top-1/3 left-1/4 h-10 w-24 -translate-x-1/2 rounded-full bg-white/[0.05] blur-xl" />
      </div>

      <Image
        ref={imageRef}
        src="/hero-bd-railway.jpg"
        alt="Bangladesh Railway locomotive 3029 waiting at a station platform next to an intercity train"
        fill
        priority
        sizes="(min-width: 1024px) 46vw, 100vw"
        onLoad={() => setLoaded(true)}
        className={cn(
          "object-cover motion-safe:transition-opacity motion-safe:duration-700",
          loaded ? "opacity-100" : "opacity-0"
        )}
      />
    </>
  )
}
