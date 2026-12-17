"use client";

import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { PopoverPanel, triggerClass, usePopover } from "./Popover";

export type InfoItem = { key: string; leading?: ReactNode; title: string; subtitle?: string };

/** A dropdown that only shows a list (nothing to pick), e.g. who is on duty today. */
export function InfoMenu({ ariaLabel, summary, leading, items, size = "md", className = "" }: { ariaLabel: string; summary: string; leading?: ReactNode; items: InfoItem[]; size?: "md" | "sm"; className?: string }) {
  const { open, setOpen, close, triggerRef, panelRef, style } = usePopover();
  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-label={`${ariaLabel}: ${summary}`}
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.preventDefault();
            close();
          }
        }}
        className={`${triggerClass(open, size)} ${className}`}
      >
        {leading}
        <span className="min-w-0 flex-1 truncate font-bold">{summary}</span>
        <ChevronDown className={`size-4.5 shrink-0 text-muted transition ${open ? "rotate-180 text-grape" : ""}`} aria-hidden="true" />
      </button>
      <PopoverPanel
        open={open}
        panelRef={panelRef}
        style={style}
        aria-label={ariaLabel}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            close();
          }
        }}
        className="max-w-[min(26rem,calc(100vw-16px))]"
      >
        <ul className="flex flex-col">
          {items.map((i) => (
            <li key={i.key} className="flex min-h-12 items-center gap-3 rounded-2xl px-3 py-2">
              {i.leading && <span className="shrink-0">{i.leading}</span>}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-bold">{i.title}</span>
                {i.subtitle && <span className="block truncate text-xs font-semibold text-muted">{i.subtitle}</span>}
              </span>
            </li>
          ))}
        </ul>
      </PopoverPanel>
    </>
  );
}
