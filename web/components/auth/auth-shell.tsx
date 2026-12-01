import type { ReactNode } from "react"

type AuthShellProps = {
  title: string
  description: string
  children: ReactNode
  footer?: ReactNode
}

export function AuthShell({
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  return (
    <main className="relative isolate min-h-[calc(100svh-4rem)] overflow-hidden bg-navy-900 px-4 py-12 sm:px-6 sm:py-16">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(120%_85%_at_12%_0%,rgba(36,69,110,0.6),transparent_62%)]"
      />
      <div
        aria-hidden="true"
        className="hero-track absolute inset-x-0 bottom-0 -z-10 h-24"
      />

      <div className="mx-auto w-full max-w-md">
        <div className="rounded-3xl bg-white p-6 shadow-[0_30px_70px_-30px_rgba(3,10,22,0.9)] sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight text-navy-950">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-navy-600">
            {description}
          </p>
          <div className="mt-6">{children}</div>
        </div>

        {footer ? (
          <div className="mt-5 text-center text-sm text-navy-300">{footer}</div>
        ) : null}
      </div>
    </main>
  )
}
