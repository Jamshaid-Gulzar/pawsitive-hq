"use client";

// Phone helpers, the same patterns as our other systems: a dropdown instead of
// a row of filter chips, lists shown a page at a time, and a list/detail screen
// that brings the detail into view when an item is picked.

import { ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { Children, useEffect, useId, useRef, useState, type ElementType, type ReactNode } from "react";
import { Select } from "./pickers/Select";

const PHONE = "(max-width: 767px)";

export type FilterOption = { value: string; label: string; count?: number; href: string; leading?: ReactNode };

/** Phone-only dropdown that stands in for a row of filter chips (hide the chips below md). */
export function MobileFilter({
  label,
  options,
  value,
  className = "",
  always = false,
}: {
  label: string;
  options: FilterOption[];
  value: string;
  className?: string;
  /** Show at every width (the customer app is phone-only anyway). */
  always?: boolean;
}) {
  const router = useRouter();
  return (
    <div className={`flex flex-col gap-1.5 ${always ? "" : "md:hidden"} ${className}`}>
      <span className="text-xs font-extrabold tracking-[0.06em] text-muted uppercase">{label}</span>
      <Select
        ariaLabel={label}
        value={value}
        onChange={(v) => {
          const href = options.find((o) => o.value === v)?.href;
          if (href) router.push(href, { scroll: false });
        }}
        options={options.map((o) => ({ value: o.value, label: o.count == null ? o.label : `${o.label} (${o.count})`, leading: o.leading }))}
      />
    </div>
  );
}

/**
 * A list that shows `pageSize` items at a time on phones, with Previous/Next;
 * from md up every item shows. Rows are hidden by a CSS rule scoped to this
 * list, so the server-rendered list is already right before the page loads.
 */
export function MobilePager({
  children,
  noun,
  pageSize = 10,
  as = "ul",
  className,
  footerClassName = "",
}: {
  children: ReactNode;
  noun: string;
  pageSize?: number;
  as?: "ul" | "ol" | "div";
  className?: string;
  footerClassName?: string;
}) {
  const count = Children.toArray(children).length;
  const pages = Math.max(1, Math.ceil(count / pageSize));
  const [page, setPage] = useState(0);
  const current = Math.min(page, pages - 1);
  const start = current * pageSize;
  const end = Math.min(start + pageSize, count);
  const id = `pager-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const list = useRef<HTMLElement>(null);
  const Tag = as as ElementType;

  const go = (next: number) => {
    setPage(next);
    // Keep the top of the list in view below the phone top bar.
    const top = list.current?.getBoundingClientRect().top ?? 0;
    if (top < 72) window.scrollBy({ top: top - 80 });
  };

  const btn =
    "inline-flex min-h-11 items-center gap-1 rounded-full border-2 border-line bg-white px-3.5 text-sm font-extrabold transition hover:border-ink disabled:opacity-40 disabled:hover:border-line";
  return (
    <>
      {pages > 1 && <style>{`@media ${PHONE} { #${id} > :not(:nth-child(n + ${start + 1}):nth-child(-n + ${end})) { display: none; } }`}</style>}
      <Tag ref={list} id={id} className={className}>
        {children}
      </Tag>
      {pages > 1 && (
        <div className={`flex items-center justify-between gap-2 py-3 md:hidden ${footerClassName}`}>
          <button type="button" onClick={() => go(current - 1)} disabled={current === 0} className={btn}>
            <ChevronLeft className="size-4" aria-hidden="true" /> Previous
          </button>
          <span aria-live="polite" className="text-center text-[13px] font-bold text-muted">
            {start + 1}–{end} of {count} {noun}
          </span>
          <button type="button" onClick={() => go(current + 1)} disabled={current >= pages - 1} className={btn}>
            Next <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}

/**
 * On phones a list and its detail stack, so picking an item updates a panel far
 * below. When `active` (the item was picked, not defaulted), bring the detail
 * panel with id `target` into view.
 */
export function ShowDetailOnPhone({ target, watch, active }: { target: string; watch: string | undefined; active: boolean }) {
  useEffect(() => {
    if (!active || !window.matchMedia(PHONE).matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(target)?.scrollIntoView({ block: "start", behavior: reduce ? "auto" : "smooth" });
  }, [target, watch, active]);
  return null;
}

/** Phone-only link from a detail panel back up to its list. */
export function BackToList({ list, label }: { list: string; label: string }) {
  return (
    <a href={`#${list}`} className="inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-extrabold text-grape md:hidden">
      <ChevronUp className="size-4" aria-hidden="true" />
      {label}
    </a>
  );
}
