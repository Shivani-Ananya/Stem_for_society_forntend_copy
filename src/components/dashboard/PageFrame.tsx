import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

/**
 * The frame every admin and partner screen sits in: a title that says what
 * the screen is, one plain sentence on what to do here, and the screen's own
 * actions (Export, Create) on the right.
 */
export function PageFrame({
  title,
  description,
  actions,
  children,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8",
        className,
      )}
    >
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-ink sm:text-[1.75rem] [overflow-wrap:break-word]">
            {title}
          </h1>
          {description && (
            <p className="mt-1 max-w-2xl text-sm text-gray-600">
              {description}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex flex-shrink-0 flex-wrap items-center gap-2">
            {actions}
          </div>
        )}
      </header>
      {children}
    </div>
  );
}

/** A white panel for one block of a screen: a table, a form, a set of figures. */
export function Panel({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-card border border-gray-200 bg-white shadow-[0_1px_2px_rgba(17,24,39,0.04)]",
        className,
      )}
    >
      {(title || actions) && (
        <div className="flex flex-col gap-3 border-b border-gray-100 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0">
            {title && (
              <h2 className="text-base font-semibold text-ink">{title}</h2>
            )}
            {description && (
              <p className="mt-0.5 text-sm text-gray-600">{description}</p>
            )}
          </div>
          {actions && (
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          )}
        </div>
      )}
      <div className={bodyClassName ?? "p-4 sm:p-5"}>{children}</div>
    </section>
  );
}

/** Search and filters above a list, laid out the same on every screen. */
export function Toolbar({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-gray-100 px-4 py-3.5 sm:flex-row sm:flex-wrap sm:items-end sm:px-5">
      {children}
    </div>
  );
}

/** "12 of 40 students": tells the reader the filter is on and what it hides. */
export function ListCount({
  shown,
  total,
  noun,
}: {
  shown: number;
  total: number;
  /** Plural, as in "students"; one row reads "1 student". */
  noun: string;
}) {
  const word = total === 1 ? noun.replace(/s$/, "") : noun;
  return (
    <p
      className="text-sm text-gray-600 sm:ml-auto sm:self-center"
      aria-live="polite"
    >
      {shown === total ? (
        <>
          <span className="font-semibold text-ink">{total}</span> {word}
        </>
      ) : (
        <>
          <span className="font-semibold text-ink">{shown}</span> of {total}{" "}
          {word}
        </>
      )}
    </p>
  );
}
