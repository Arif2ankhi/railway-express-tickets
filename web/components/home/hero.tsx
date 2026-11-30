"use client"

import { motion, useReducedMotion, type Variants } from "motion/react"
import { useState } from "react"
import { HeroPhoto } from "./hero-photo"
import { TrainSearch } from "./train-search"

export function Hero() {
  const reduce = useReducedMotion()
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
  }

  const rise: Variants = reduce
    ? { hidden: { opacity: 1 }, show: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: 26 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
        },
      }

  const chip: Variants = reduce
    ? { hidden: { opacity: 1 }, show: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: 12 },
        show: {
          opacity: 1,
          y: 0,
          transition: { delay: 0.55, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
        },
      }

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (reduce) return
    const rect = event.currentTarget.getBoundingClientRect()
    setOffset({
      x: ((event.clientX - rect.left) / rect.width - 0.5) * 14,
      y: ((event.clientY - rect.top) / rect.height - 0.5) * 10,
    })
  }

  return (
    <main className="min-h-svh bg-navy-900">
      <motion.section
        variants={container}
        initial="hidden"
        animate="show"
        className="relative isolate overflow-hidden bg-navy-900"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(120%_85%_at_12%_0%,rgba(36,69,110,0.6),transparent_62%)]"
        />
        <div
          aria-hidden="true"
          className="hero-track absolute inset-x-0 bottom-0 -z-10 h-24"
        />

        <div className="mx-auto w-full max-w-6xl px-6 pt-16 pb-24 sm:pt-20 lg:pt-24 lg:pb-32">
          <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
            <div>
              <motion.h1
                variants={rise}
                className="text-[clamp(2.6rem,6vw,4.25rem)] leading-[1.03] font-semibold tracking-[-0.04em] text-balance text-white"
              >
                Your Journey Starts Here.
              </motion.h1>

              <motion.p
                variants={rise}
                className="mt-5 max-w-[44ch] text-lg leading-relaxed text-navy-300 sm:text-xl"
              >
                Discover routes, compare train schedules and book your next
                journey with ease.
              </motion.p>

              <motion.div variants={rise} className="mt-8 sm:mt-10">
                <TrainSearch />
              </motion.div>
            </div>

            <motion.figure
              variants={rise}
              onPointerMove={handlePointerMove}
              onPointerLeave={() => setOffset({ x: 0, y: 0 })}
              className="relative"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-4 translate-y-5 rounded-[30px] border border-signal-500/40"
              />
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-[0_40px_90px_-45px_rgba(2,8,18,0.95)] ring-1 ring-white/10">
                <motion.div
                  initial={false}
                  animate={{ x: offset.x, y: offset.y, scale: 1.06 }}
                  transition={{ type: "spring", stiffness: 90, damping: 18 }}
                  className="absolute inset-0"
                >
                  <HeroPhoto />
                </motion.div>

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-navy-950/75 via-navy-950/5 to-transparent"
                />

                <motion.div
                  variants={chip}
                  aria-hidden="true"
                  className="absolute bottom-4 left-4 flex items-center gap-2.5 rounded-full bg-white/95 py-2 pr-2.5 pl-3 shadow-lg"
                >
                  <span className="relative flex size-2">
                    <span className="absolute size-full rounded-full bg-signal-500 motion-safe:animate-ping" />
                    <span className="relative size-2 rounded-full bg-signal-600" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-navy-900">
                    Dhaka → Chattogram
                  </span>
                  <span className="rounded-full bg-signal-500 px-2.5 py-1 text-[11px] font-semibold text-navy-950">
                    ৳ 460
                  </span>
                </motion.div>
              </div>
            </motion.figure>
          </div>
        </div>
      </motion.section>
    </main>
  )
}
