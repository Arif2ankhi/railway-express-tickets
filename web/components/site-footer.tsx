"use client"

import Link from "next/link"
import { motion, useReducedMotion, type Variants } from "motion/react"
import type { SVGProps } from "react"
import { ArrowRight, ArrowUpRight, Mail, MapPin } from "lucide-react"
import { Logo } from "@/components/brand/logo"

function FacebookGlyph(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.49-3.91 3.77-3.91 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.45 2.9h-2.33V22c4.78-.76 8.44-4.92 8.44-9.94Z" />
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

// Replace these with the real RailConnect profiles when they exist. Platform
// roots are used so the icons never lead to a dead / 404 link.
const socials = [
  { name: "Facebook", href: "https://www.facebook.com/", Glyph: FacebookGlyph },
  { name: "X", href: "https://x.com/", Glyph: XGlyph },
  {
    name: "Instagram",
    href: "https://www.instagram.com/",
    Glyph: InstagramGlyph,
  },
  { name: "YouTube", href: "https://www.youtube.com/", Glyph: YouTubeGlyph },
]

const columns = [
  {
    title: "Explore",
    links: [
      { label: "Find trains", href: "/trains" },
      { label: "Home", href: "/" },
      { label: "Dashboard", href: "/dashboard" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "My bookings", href: "/dashboard/my-bookings" },
      { label: "Sign in", href: "/sign-in" },
      { label: "Create account", href: "/sign-up" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Email support", href: "mailto:support@railconnect.bd" },
      { label: "Payment security", href: "https://www.sslcommerz.com/" },
      { label: "Back to top", href: "#top" },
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
    <footer className="relative overflow-hidden bg-navy-950 text-white">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-signal-500 via-signal-500/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 size-[36rem] -translate-x-1/2 rounded-full bg-signal-500/10 blur-3xl"
      />

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-80px" }}
        className="relative mx-auto w-full max-w-6xl px-6 pt-14 pb-10 sm:pt-16"
      >
        {/* Call to action */}
        <motion.div
          variants={rise}
          className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.08] via-white/[0.03] to-transparent p-6 sm:p-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-signal-500/20 blur-3xl"
          />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.18em] text-signal-500 uppercase">
                Your journey starts here
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Ready to ride across Bangladesh?
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-navy-300">
                Compare schedules, choose your seats and pay securely — all in
                one place.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/trains"
                className="inline-flex items-center gap-2 rounded-xl bg-signal-500 px-4 py-2.5 text-sm font-semibold text-navy-950 transition hover:bg-signal-600 focus-visible:ring-2 focus-visible:ring-signal-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950 focus-visible:outline-none"
              >
                Find trains
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-white/30 hover:bg-white/5 focus-visible:ring-2 focus-visible:ring-signal-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950 focus-visible:outline-none"
              >
                View dashboard
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Brand + link columns */}
        <div className="mt-14 grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] lg:gap-10">
          <motion.div variants={rise} className="sm:col-span-2 lg:col-span-1">
            <Logo
              markClassName="size-10"
              textClassName="text-2xl"
              tagline="Tickets · Routes · Journeys"
            />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-navy-300">
              Search routes, compare schedules and book train tickets across
              Bangladesh — fares shown in Bangladeshi Taka.
            </p>

            <ul className="mt-6 flex gap-3">
              {socials.map(({ name, href, Glyph }) => (
                <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`RailConnect on ${name}`}
                    className="group flex size-10 items-center justify-center rounded-full border border-white/15 text-navy-300 transition hover:-translate-y-0.5 hover:border-signal-500 hover:bg-signal-500 hover:text-navy-950 focus-visible:ring-2 focus-visible:ring-signal-500/60 focus-visible:outline-none"
                  >
                    <Glyph className="size-4" />
                  </a>
                </li>
              ))}
            </ul>

            <div className="mt-6 space-y-2 text-sm text-navy-400">
              <a
                href="mailto:support@railconnect.bd"
                className="flex items-center gap-2 transition hover:text-white"
              >
                <Mail aria-hidden="true" className="size-4" />
                support@railconnect.bd
              </a>
              <p className="flex items-center gap-2">
                <MapPin aria-hidden="true" className="size-4" />
                Dhaka, Bangladesh
              </p>
            </div>
          </motion.div>

          {columns.map((column) => (
            <motion.div key={column.title} variants={rise}>
              <h2 className="text-xs font-semibold tracking-[0.16em] text-navy-400 uppercase">
                {column.title}
              </h2>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => {
                  const isInternal = link.href.startsWith("/")
                  const linkClass =
                    "inline-flex items-center gap-1 text-sm text-navy-300 transition duration-200 hover:translate-x-1 hover:text-white"

                  return (
                    <li key={link.label}>
                      {isInternal ? (
                        <Link href={link.href} className={linkClass}>
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          href={link.href}
                          className={linkClass}
                          {...(link.href.startsWith("http")
                            ? { target: "_blank", rel: "noopener noreferrer" }
                            : {})}
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  )
                })}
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
            Fares in BDT · Payments secured by SSLCommerz
          </p>
          <a
            href="https://commons.wikimedia.org/wiki/File:3029_with_down_702_Subarna_Express.jpg"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition hover:text-navy-300 sm:justify-end"
          >
            Hero photo: Mahir 2502 · CC BY-SA 4.0
            <ArrowUpRight aria-hidden="true" className="size-3" />
          </a>
        </motion.div>
      </motion.div>
    </footer>
  )
}
