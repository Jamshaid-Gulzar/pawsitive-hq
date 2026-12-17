"use client";

import { Check, ChevronDown } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { PopoverPanel, triggerClass, usePopover } from "./Popover";
import type { SelectOption } from "./Select";

/** The app's dropdown for picking several options. Stays open while ticking. */
export function MultiSelect({
  value,
  onChange,
  options,
  ariaLabel,
  placeholder = "Choose…",
  noun = "selected",
  size = "md",
  className = "",
}: {
  value: string[];
  onChange: (value: string[]) => void;
  options: SelectOption[];
  ariaLabel: string;
  placeholder?: string;
  /** How a count reads in the button when several are picked, e.g. "notes". */
  noun?: string;
  size?: "md" | "sm";
  className?: string;
}) {
  const { open, setOpen, close, triggerRef, panelRef, style } = usePopover();
  const listId = useId();
  const [active, setActive] = useState(0);
  const chosen = options.filter((o) => value.includes(o.value));
  const summary = chosen.length === 0 ? placeholder : chosen.length <= 2 ? chosen.map((o) => o.label).join(", ") : `${chosen.length} ${noun}`;

  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : options.filter((o) => o.value === v || value.includes(o.value)).map((o) => o.value));
  const show = () => {
    setActive(0);
    setOpen(true);
    requestAnimationFrame(() => panelRef.current?.focus());
  };
  const move = (i: number) => {
    const next = Math.max(0, Math.min(options.length - 1, i));
    setActive(next);
    panelRef.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: "nearest" });
  };
  const onListKey = (e: KeyboardEvent) => {
    const keys: Record<string, () => void> = {
      ArrowDown: () => move(active + 1),
      ArrowUp: () => move(active - 1),
      Home: () => move(0),
      End: () => move(options.length - 1),
      " ": () => toggle(options[active].value),
      Enter: () => toggle(options[active].value),
      Escape: () => close(),
      Tab: () => setOpen(false),
    };
    if (keys[e.key]) {
      if (e.key !== "Tab") e.preventDefault();
      keys[e.key]();
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${ariaLabel}: ${chosen.length ? chosen.map((o) => o.label).join(", ") : "none"}`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
            e.preventDefault();
            show();
          }
        }}
        className={`${triggerClass(open, size)} ${className}`}
      >
        {chosen.length > 0 && (
          <span className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-mint px-1.5 text-xs font-extrabold text-white">{chosen.length}</span>
        )}
        <span className={`min-w-0 flex-1 truncate ${chosen.length ? "font-bold" : "text-faint"}`}>{summary}</span>
        <ChevronDown className={`size-4.5 shrink-0 text-muted transition ${open ? "rotate-180 text-grape" : ""}`} aria-hidden="true" />
      </button>
      <PopoverPanel
        open={open}
        panelRef={panelRef}
        style={style}
        id={listId}
        role="listbox"
        aria-multiselectable="true"
        tabIndex={-1}
        aria-label={ariaLabel}
        aria-activedescendant={`${listId}-${active}`}
        onKeyDown={onListKey}
        className="max-w-[min(26rem,calc(100vw-16px))] outline-none"
      >
        {options.map((o, i) => {
          const on = value.includes(o.value);
          return (
            <div
              key={o.value}
              id={`${listId}-${i}`}
              data-index={i}
              role="option"
              aria-selected={on}
              onPointerMove={() => setActive(i)}
              onClick={() => toggle(o.value)}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 transition ${i === active ? "bg-cream" : ""}`}
            >
              <span
                className={`inline-flex size-6 shrink-0 items-center justify-center rounded-lg border-2 transition ${on ? "border-mint bg-mint text-white" : "border-[#b8b1a6] bg-white text-transparent"}`}
              >
                <Check className="size-3.5" strokeWidth={3.4} aria-hidden="true" />
              </span>
              {o.leading && <span className="shrink-0">{o.leading}</span>}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-bold">{o.label}</span>
                {o.description && <span className="block truncate text-xs font-semibold text-muted">{o.description}</span>}
              </span>
            </div>
          );
        })}
        <div className="mt-1 flex items-center justify-between gap-2 border-t border-sand px-1 pt-2">
          <button
            type="button"
            onClick={() => onChange(chosen.length === options.length ? [] : options.map((o) => o.value))}
            className="min-h-10 rounded-full px-3 text-sm font-extrabold text-grape hover:bg-grape-soft"
          >
            {chosen.length === options.length ? "Clear all" : "Select all"}
          </button>
          <button type="button" onClick={() => close()} className="min-h-10 rounded-full bg-ink px-5 text-sm font-extrabold text-white">
            Done
          </button>
        </div>
      </PopoverPanel>
    </>
  );
}
