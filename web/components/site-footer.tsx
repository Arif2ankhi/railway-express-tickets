"use client"

import { motion, useReducedMotion, type Variants } from "motion/react"
import type { SVGProps } from "react"
import { MapPin } from "lucide-react"
import { Logo } from "@/components/brand/logo"

function FacebookGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path
        fillRule="evenodd"
        d="M16 8.05c0-4.45-3.58-8.05-8-8.05C3.58 0-.002 3.6-.002 8.05c0 4.02 2.93 7.35 6.75 7.95v-5.63H4.72V8.05h2.03V6.28c0-2.02 1.2-3.13 3.02-3.13.88 0 1.79.16 1.79.16v1.98h-1.01c-.99 0-1.3.62-1.3 1.26v1.51h2.22l-.35 2.33H9.25V16c3.82-.6 6.75-3.93 6.75-7.95Z"
      />
    </svg>
  )
}

function XGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.58-6.64 7.58H.47l8.6-9.83L0 1.15h7.6l5.24 6.93L18.9 1.15Zm-1.07 19.5h2.04L6.49 3.24H4.3l13.53 17.41Z" />
    </svg>
  )
}

function InstagramGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      aria-hidden="true"
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function YouTubeGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      aria-hidden="true"
      {...props}
    >
      <rect x="2.5" y="6" width="19" height="12" rx="3.5" />
      <path
        d="M10.6 9.7 15.5 12l-4.9 2.3V9.7Z"
        fill="currentColor"
        stroke="none"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const socials = [
  { name: "Facebook", href: "#", Glyph: FacebookGlyph },
  { name: "X", href: "#", Glyph: XGlyph },
  { name: "Instagram", href: "#", Glyph: InstagramGlyph },
  { name: "YouTube", href: "#", Glyph: YouTubeGlyph },
]

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "Find Trains", href: "#" },
      { label: "My Bookings", href: "#" },
    ],
  },
  {
    title: "Popular routes",
    links: [
      { label: "Dhaka → Chattogram", href: "#" },
      { label: "Dhaka → Sylhet", href: "#" },
      { label: "Dhaka → Cox's Bazar", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of service", href: "#" },
      { label: "Privacy policy", href: "#" },
      { label: "Cookie policy", href: "#" },
    ],
  },
]

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
}

export function SiteFooter() {
  const reduce = useReducedMotion()

  const rise: Variants = reduce
    ? { hidden: { opacity: 1 }, show: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: 20 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
        },
      }

  return (
    <footer className="relative bg-navy-950 text-white">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-signal-500 via-signal-500/40 to-transparent"
      />

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className="mx-auto w-full max-w-6xl px-6 pt-16 pb-10"
      >
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:gap-10">
          {/* Brand */}
          <motion.div variants={rise} className="sm:col-span-2 lg:col-span-1">
            <Logo markClassName="size-10" textClassName="text-2xl" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-navy-300">
              Search routes, compare schedules and book train tickets across
              Bangladesh — fares shown in Bangladeshi Taka.
            </p>

            <ul className="mt-6 flex gap-3">
              {socials.map(({ name, href, Glyph }) => (
                <li key={name}>
                  <a
                    href={href}
                    aria-label={`RailConnect on ${name}`}
                    className="flex size-10 items-center justify-center rounded-full border border-white/15 text-navy-300 transition hover:-translate-y-0.5 hover:border-signal-500 hover:bg-signal-500 hover:text-navy-950 focus-visible:ring-2 focus-visible:ring-signal-500/60 focus-visible:outline-none"
                  >
                    <Glyph className="size-4.5" />
                  </a>
                </li>
              ))}
            </ul>

            <p className="mt-6 flex items-center gap-2 text-sm text-navy-400">
              <MapPin aria-hidden="true" className="size-4" />
              Dhaka, Bangladesh
            </p>
          </motion.div>

          {/* Link columns */}
          {columns.map((column) => (
            <motion.div key={column.title} variants={rise}>
              <h2 className="text-sm font-semibold tracking-tight text-white">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="inline-block text-sm text-navy-300 transition duration-200 hover:translate-x-1 hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Bottom bar */}
        <motion.div
          variants={rise}
          className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-navy-400 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>© 2026 RailConnect. All rights reserved.</p>
          <p className="sm:text-center">
            Fares in BDT · Payments via SSLCommerz
          </p>
          <a
            href="https://commons.wikimedia.org/wiki/File:3029_with_down_702_Subarna_Express.jpg"
            target="_blank"
            rel="noopener noreferrer"
            className="transition hover:text-navy-300 sm:text-right"
          >
            Hero photo: Mahir 2502 · CC BY-SA 4.0
          </a>
        </motion.div>
      </motion.div>
    </footer>
  )
}
