import Markdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"

// Only allow normal web/mail links and in-page anchors from model output.
function safeUrlTransform(url: string) {
  const value = url.trim()

  if (/^(https?:|mailto:)/i.test(value)) return value
  if (value.startsWith("/") || value.startsWith("#")) return value

  return ""
}

const components: Components = {
  p: ({ children }) => <p className="leading-relaxed">{children}</p>,
  ul: ({ children }) => (
    <ul className="list-disc space-y-1 pl-5">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal space-y-1 pl-5">{children}</ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="underline underline-offset-2"
    >
      {children}
    </a>
  ),
  h1: ({ children }) => <p className="text-base font-semibold">{children}</p>,
  h2: ({ children }) => <p className="font-semibold">{children}</p>,
  h3: ({ children }) => <p className="font-semibold">{children}</p>,
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-navy-900/20 pl-3 text-navy-600">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="border-navy-900/10" />,
  pre: ({ children }) => (
    <pre className="overflow-x-auto rounded-lg bg-navy-900/5 p-3 text-xs">
      {children}
    </pre>
  ),
  code: ({ className, children }) => (
    <code
      className={
        className
          ? "font-mono text-[0.85em]"
          : "rounded bg-navy-900/10 px-1 py-0.5 font-mono text-[0.85em]"
      }
    >
      {children}
    </code>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-xs">
        {children}
      </table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b border-navy-900/15 px-2 py-1.5 font-semibold">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-navy-900/10 px-2 py-1.5">{children}</td>
  ),
}

export function ChatMarkdown({ content }: { content: string }) {
  return (
    <div className="space-y-2 break-words">
      <Markdown
        remarkPlugins={[remarkGfm]}
        urlTransform={safeUrlTransform}
        components={components}
      >
        {content}
      </Markdown>
    </div>
  )
}
