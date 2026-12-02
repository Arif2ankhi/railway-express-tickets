export function DashboardPlaceholder({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          {title}
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-navy-300">
          {description}
        </p>
      </div>

      <p className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-navy-300">
        Coming soon
      </p>
    </div>
  )
}
