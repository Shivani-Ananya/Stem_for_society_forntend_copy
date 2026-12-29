import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { Reveal } from '../ui/Reveal'

/**
 * Shared body for the legal pages (Terms, Privacy, Refund). It only arranges the text each page passes in:
 * a switcher between the three policies, a contents list that follows the reader (a sticky column on wide
 * screens, a fold-out list on phones) and the numbered sections in one reading card. The wording lives in the
 * page files; nothing here adds to or changes it.
 */

export interface PolicySection {
  title: string
  content: ReactNode
}

type PolicyKey = 'terms' | 'privacy' | 'refund'

const policies: { key: PolicyKey; to: string; name: string }[] = [
  { key: 'terms', to: '/terms-condition', name: 'Terms & Conditions' },
  { key: 'privacy', to: '/privacy-policy', name: 'Privacy Policy' },
  { key: 'refund', to: '/refund-policy', name: 'Refund & Cancellation Policy' },
]

/** "3. Non-Refundable Conditions" -> "non-refundable-conditions", so a section can be linked to directly. */
function slugOf(title: string, index: number) {
  const slug = title
    .replace(/^\s*\d+\.\s*/, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || `section-${index + 1}`
}

/** Splits the leading "1." off a title so the number can be coloured; the text itself is unchanged. */
function splitNumber(title: string) {
  const match = /^(\s*\d+\.)\s+(.*)$/.exec(title)
  return match ? { number: match[1], rest: match[2] } : { number: null, rest: title }
}

/** The section currently under the top of the screen, for highlighting it in the contents list. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState<string | null>(ids[0] ?? null)
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const visible = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        }
        const first = ids.find((id) => visible.has(id))
        if (first) setActive(first)
      },
      // A band just below the fixed navigation bar: the section crossing it is the one being read.
      { rootMargin: '-96px 0px -65% 0px' },
    )
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [ids])
  return active
}

interface PolicyLayoutProps {
  /** Accessible name of the policy body, normally the page title. */
  label: string
  current: PolicyKey
  sections: PolicySection[]
  intro?: ReactNode
  outro?: ReactNode
}

export function PolicyLayout({ label, current, sections, intro, outro }: PolicyLayoutProps) {
  const items = useMemo(
    () => sections.map((section, index) => ({ ...section, id: slugOf(section.title, index) })),
    [sections],
  )
  const ids = useMemo(() => items.map((item) => item.id), [items])
  const active = useActiveSection(ids)

  const contentsList = (onPick?: () => void) => (
    <ol className="space-y-0.5">
      {items.map((item) => {
        const isActive = item.id === active
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={onPick}
              aria-current={isActive ? 'location' : undefined}
              className={`block rounded-r-lg border-l-2 py-1.5 pl-3 pr-2 t-small transition-colors duration-150 ${
                isActive
                  ? 'border-gold bg-surface font-medium text-deep'
                  : 'border-tint text-ink/65 hover:border-deep/40 hover:text-deep'
              }`}
            >
              {item.title}
            </a>
          </li>
        )
      })}
    </ol>
  )

  const [contentsOpen, setContentsOpen] = useState(false)

  return (
    <section className="policy-layout section bg-surface" aria-label={label}>
      <div className="container-x">
        {/* Switch between the three policies. */}
        <nav aria-label="Policies" className="mb-8 lg:mb-10 print:hidden">
          <ul className="flex flex-wrap gap-2">
            {policies.map((policy) => {
              const isCurrent = policy.key === current
              return (
                <li key={policy.key}>
                  <Link
                    to={policy.to}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`inline-flex min-h-10 items-center rounded-full border px-4 t-small font-medium transition-colors duration-150 ${
                      isCurrent
                        ? 'border-deep bg-deep text-white'
                        : 'border-tint bg-white text-ink/75 hover:border-deep/50 hover:text-deep'
                    }`}
                  >
                    {policy.name}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]">
          {/* Contents: sticky column on wide screens. */}
          <aside className="hidden lg:block print:hidden">
            <nav aria-label="On this page" className="sticky top-28">
              <p className="t-small mb-3 font-semibold text-ink">On this page</p>
              {contentsList()}
            </nav>
          </aside>

          <div className="min-w-0">
            {/* Contents: fold-out list on phones and tablets. */}
            <div className="card mb-6 lg:hidden print:hidden">
              <button
                type="button"
                aria-expanded={contentsOpen}
                aria-controls="policy-contents"
                onClick={() => setContentsOpen((open) => !open)}
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left t-body font-semibold text-ink"
              >
                On this page
                <ChevronDown
                  aria-hidden="true"
                  className={`size-5 shrink-0 text-deep transition-transform duration-200 motion-reduce:transition-none ${contentsOpen ? 'rotate-180' : ''}`}
                />
              </button>
              <div id="policy-contents" hidden={!contentsOpen} className="border-t border-tint px-3 pb-4 pt-3">
                {contentsList(() => setContentsOpen(false))}
              </div>
            </div>

            <article className="card px-5 py-8 sm:px-8 lg:px-12 lg:py-12 print:border-0 print:p-0">
              <div className="mx-auto max-w-3xl leading-relaxed">
                {intro && <div className="[&_.t-lead]:mb-8">{intro}</div>}

                {items.map((item, index) => {
                  const { number, rest } = splitNumber(item.title)
                  return (
                    <Reveal
                      as="section"
                      key={item.id}
                      className={`py-8 ${index === 0 && !intro ? 'pt-0' : 'border-t border-tint'}`}
                    >
                      <div id={item.id} className="!scroll-mt-32">
                        <h2 className="t-heading mb-3 text-ink">
                          {number && <span className="text-deep">{number}</span>}
                          {number ? ' ' : ''}
                          {rest}
                        </h2>
                        <div className="t-body text-ink/75 [&_b]:font-semibold [&_b]:text-ink [&_li+li]:mt-2 [&_li::marker]:text-gold-deep [&_ul]:list-disc [&_ul]:pl-6">
                          {item.content}
                        </div>
                      </div>
                    </Reveal>
                  )
                })}

                {outro && (
                  <div className="mt-2 rounded-card border border-tint bg-surface px-5 py-5 text-center sm:px-8">{outro}</div>
                )}
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}
