"use client";

import { ChevronDown, Clock, Moon, Sun, Sunrise } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { formatTime } from "@/lib/dates";
import { PopoverPanel, triggerClass, usePopover } from "./Popover";

const COLS = 3;

const GROUPS = [
  { title: "Morning", icon: Sunrise, test: (t: string) => t < "12:00" },
  { title: "Afternoon", icon: Sun, test: (t: string) => t >= "12:00" && t < "17:00" },
  { title: "Evening", icon: Moon, test: (t: string) => t >= "17:00" },
];

const pad = (n: number) => String(n).padStart(2, "0");

/** The app's time field: tap a time instead of typing one. Values are "HH:MM" or "". */
export function TimePicker({
  value,
  onChange,
  ariaLabel,
  step = 15,
  min = "00:00",
  max = "23:59",
  placeholder = "Pick a time",
  clearable = false,
  size = "md",
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  /** Minutes between choices. */
  step?: number;
  min?: string;
  max?: string;
  placeholder?: string;
  clearable?: boolean;
  size?: "md" | "sm";
  className?: string;
}) {
  const { open, setOpen, close, triggerRef, panelRef, style } = usePopover();
  const listId = useId();
  const times: string[] = [];
  for (let m = 0; m < 24 * 60; m += step) {
    const t = `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
    if (t >= min && t <= max) times.push(t);
  }
  // A saved time that isn't on the grid (e.g. 7:20) still shows as chosen.
  if (value && !times.includes(value)) {
    times.push(value);
    times.sort();
  }
  const [active, setActive] = useState(0);

  const focusIndex = (i: number) => {
    const next = Math.max(0, Math.min(times.length - 1, i));
    setActive(next);
    requestAnimationFrame(() => {
      const el = panelRef.current?.querySelector<HTMLElement>(`[data-index="${next}"]`);
      el?.focus();
      el?.scrollIntoView({ block: "nearest" });
    });
  };
  const show = () => {
    setOpen(true);
    const start = value ? times.indexOf(value) : Math.max(0, times.findIndex((t) => t >= "09:00"));
    focusIndex(start);
    requestAnimationFrame(() => panelRef.current?.querySelector(`[data-index="${start}"]`)?.scrollIntoView({ block: "center" }));
  };
  const pick = (t: string) => {
    onChange(t);
    close();
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLS, ArrowDown: COLS };
    if (e.key in moves) {
      e.preventDefault();
      focusIndex(i + moves[e.key]);
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      focusIndex(e.key === "Home" ? 0 : times.length - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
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
        aria-label={`${ariaLabel}: ${value ? formatTime(value) : "not set"}`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            show();
          }
        }}
        className={`${triggerClass(open, size)} ${className}`}
      >
        <span className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-sky-soft text-sky-ink ${size === "sm" ? "size-7" : "size-8"}`}>
          <Clock className="size-4.5" aria-hidden="true" />
        </span>
        <span className={`min-w-0 flex-1 truncate tabular-nums ${value ? "font-bold" : "text-faint"}`}>{value ? formatTime(value) : placeholder}</span>
        <ChevronDown className={`size-4.5 shrink-0 text-muted transition ${open ? "rotate-180 text-grape" : ""}`} aria-hidden="true" />
      </button>

      <PopoverPanel open={open} panelRef={panelRef} style={style} id={listId} role="listbox" aria-label={ariaLabel} className="w-[18.5rem] p-3">
        {GROUPS.map(({ title, icon: Icon, test }) => {
          const group = times.map((t, i) => ({ t, i })).filter(({ t }) => test(t));
          if (group.length === 0) return null;
          return (
            <div key={title} role="group" aria-label={title} className="mb-3 last:mb-0">
              <p className="sticky -top-3 z-10 -mx-3 mb-1.5 flex items-center gap-1.5 bg-white px-3 py-1 text-[11px] font-extrabold tracking-[0.08em] text-muted uppercase">
                <Icon className="size-3.5" aria-hidden="true" /> {title}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {group.map(({ t, i }) => {
                  const isSel = t === value;
                  return (
                    <button
                      key={t}
                      type="button"
                      role="option"
                      aria-selected={isSel}
                      data-index={i}
                      tabIndex={i === active ? 0 : -1}
                      onClick={() => pick(t)}
                      onKeyDown={(e) => onKey(e, i)}
                      className={`min-h-10 rounded-xl border-2 text-[13px] font-extrabold tabular-nums transition ${
                        isSel ? "border-grape bg-grape text-white shadow-card" : "border-line bg-white hover:border-grape hover:bg-grape-soft hover:text-grape"
                      }`}
                    >
                      {formatTime(t)}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
        {clearable && value && (
          <div className="mt-2 border-t border-sand pt-2">
            <button type="button" onClick={() => { onChange(""); close(); }} className="min-h-10 rounded-full px-3 text-sm font-extrabold text-rose-ink hover:bg-rose-soft">
              Clear
            </button>
          </div>
        )}
      </PopoverPanel>
    </>
  );
}
