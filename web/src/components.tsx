import type { AnchorHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'
import { navigate, useDocumentTitle } from '@proappstore/sdk'

/** A real link, so it can be copied or opened in a new tab; an ordinary click does not load the page again. */
export function Link({ href, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return (
    <a href={href} {...rest} onClick={(e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      navigate(href)
    }} />
  )
}

/** A screen: its heading, and its name in the browser tab. */
export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  useDocumentTitle(`${title} — APPNAME`)
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h1 className="display-font text-2xl font-semibold text-ink">{title}</h1>
        {action}
      </div>
      {children}
    </section>
  )
}

export function TextArea({ 'aria-label': label, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { 'aria-label': string }) {
  return (
    <textarea
      aria-label={label}
      {...rest}
      className="w-full rounded-pas-sm border border-line-strong bg-panel-strong px-3 py-2 text-sm text-ink outline-none focus:border-accent"
    />
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted">{label}</span>
      {children}
    </label>
  )
}

export const selectClass = 'w-full rounded-pas-sm border border-line-strong bg-panel-strong px-3 py-2 text-sm text-ink'

export function Status({ value }: { value: string }) {
  const tone: Record<string, string> = {
    draft: 'var(--muted)', submitted: 'var(--warning)', approved: 'var(--success)', closed: 'var(--sky)', rejected: 'var(--danger)',
    admin: 'var(--accent)', manager: 'var(--sky)', member: 'var(--muted)', pending: 'var(--warning)',
  }
  return (
    <span className="rounded-full border px-2 py-0.5 text-xs font-semibold" style={{ color: tone[value] ?? 'var(--muted)', borderColor: 'var(--line)' }}>
      {value}
    </span>
  )
}

export function Empty({ title, description }: { title: string; description?: string }) {
  return (
    <div className="rounded-pas border border-dashed border-line-strong p-8 text-center">
      <p className="font-semibold text-ink">{title}</p>
      {description ? <p className="mt-1 text-sm text-muted">{description}</p> : null}
    </div>
  )
}

export function Row({ children }: { children: ReactNode }) {
  return <li className="flex flex-wrap items-center justify-between gap-3 rounded-pas-sm border border-line p-3">{children}</li>
}
