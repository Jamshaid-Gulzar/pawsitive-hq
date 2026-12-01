"use client";

import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { addDays, todayISO } from "@/lib/dates";
import { PopoverPanel, triggerClass, usePopover } from "./Popover";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

const ym = (iso: string) => iso.slice(0, 7);
const pad = (n: number) => String(n).padStart(2, "0");
const firstOf = (year: number, month: number) => `${year}-${pad(month + 1)}-01`;
const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
const clampDay = (year: number, month: number, day: number) => `${year}-${pad(month + 1)}-${pad(Math.min(day, daysIn(year, month)))}`;

/** "Tue, Oct 6, 2026" */
function display(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** The app's date field: a branded calendar in place of the browser's. Values are "YYYY-MM-DD" or "". */
export function DatePicker({
  value,
  onChange,
  ariaLabel,
  min,
  max,
  placeholder = "Pick a date",
  clearable = true,
  size = "md",
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
  min?: string;
  max?: string;
  placeholder?: string;
  clearable?: boolean;
  size?: "md" | "sm";
  className?: string;
}) {
  const { open, setOpen, close, triggerRef, panelRef, style } = usePopover();
  const titleId = useId();
  const today = todayISO();
  const [view, setView] = useState<"days" | "months" | "years">("days");
  const [focus, setFocus] = useState(value || today);
  const [year, month] = focus.split("-").map(Number);
  const m = month - 1;
  const allowed = (iso: string) => (!min || iso >= min) && (!max || iso <= max);
  const todayAllowed = allowed(today);

  const show = () => {
    const start = value || (todayAllowed ? today : (min ?? max ?? today));
    setFocus(start);
    setView("days");
    setOpen(true);
    requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>(`[data-day="${start}"]`)?.focus());
  };
  const pick = (iso: string) => {
    if (!allowed(iso)) return;
    onChange(iso);
    close();
  };
  const goFocus = (iso: string) => {
    setFocus(iso);
    requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>(`[data-day="${iso}"]`)?.focus());
  };
  const shiftMonth = (delta: number) => {
    const d = new Date(Date.UTC(year, m + delta, 1));
    setFocus(clampDay(d.getUTCFullYear(), d.getUTCMonth(), Number(focus.slice(8, 10))));
  };

  const onDayKey = (e: KeyboardEvent, iso: string) => {
    const dow = new Date(`${iso}T12:00:00Z`).getUTCDay();
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(iso, -1),
      ArrowRight: () => addDays(iso, 1),
      ArrowUp: () => addDays(iso, -7),
      ArrowDown: () => addDays(iso, 7),
      Home: () => addDays(iso, -dow),
      End: () => addDays(iso, 6 - dow),
      PageUp: () => {
        const d = new Date(Date.UTC(year, m - (e.shiftKey ? 12 : 1), 1));
        return clampDay(d.getUTCFullYear(), d.getUTCMonth(), Number(iso.slice(8, 10)));
      },
      PageDown: () => {
        const d = new Date(Date.UTC(year, m + (e.shiftKey ? 12 : 1), 1));
        return clampDay(d.getUTCFullYear(), d.getUTCMonth(), Number(iso.slice(8, 10)));
      },
    };
    if (moves[e.key]) {
      e.preventDefault();
      goFocus(moves[e.key]());
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  // Six weeks starting on the Sunday on or before the 1st.
  const first = firstOf(year, m);
  const gridStart = addDays(first, -new Date(`${first}T12:00:00Z`).getUTCDay());
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));
  const decade = Math.floor(year / 12) * 12;
  const prevOk = view === "days" ? !min || ym(addDays(first, -1)) >= ym(min) : true;
  const nextFirst = addDays(first, daysIn(year, m));
  const nextOk = view === "days" ? !max || nextFirst <= max : true;
  const nav = "inline-flex size-10 items-center justify-center rounded-full text-ink transition hover:bg-cream disabled:opacity-30 disabled:hover:bg-transparent";
  const cell = "inline-flex items-center justify-center rounded-full font-bold transition";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${ariaLabel}: ${value ? display(value) : "not set"}`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            show();
          }
        }}
        className={`${triggerClass(open, size)} ${className}`}
      >
        <span className={`inline-flex shrink-0 items-center justify-center rounded-xl bg-grape-soft text-grape ${size === "sm" ? "size-7" : "size-8"}`}>
          <CalendarDays className="size-4.5" aria-hidden="true" />
        </span>
        <span className={`min-w-0 flex-1 truncate ${value ? "font-bold" : "text-faint"}`}>{value ? display(value) : placeholder}</span>
        <ChevronDown className={`size-4.5 shrink-0 text-muted transition ${open ? "rotate-180 text-grape" : ""}`} aria-hidden="true" />
      </button>

      <PopoverPanel open={open} panelRef={panelRef} style={style} role="dialog" aria-modal="false" aria-labelledby={titleId} className="w-[19.5rem] p-3">
        <div className="mb-2 flex items-center justify-between gap-1">
          <button
            type="button"
            aria-label={view === "days" ? "Previous month" : view === "years" ? "Previous years" : "Previous year"}
            disabled={!prevOk}
            onClick={() => (view === "days" ? shiftMonth(-1) : setFocus(clampDay(year - (view === "years" ? 12 : 1), m, 1)))}
            className={nav}
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            id={titleId}
            type="button"
            onClick={() => setView(view === "days" ? "months" : view === "months" ? "years" : "days")}
            aria-label={`${view === "days" ? `${MONTHS[m]} ${year}` : view === "months" ? year : `${decade}–${decade + 11}`}. Change view`}
            className="inline-flex min-h-10 items-center gap-1 rounded-full px-3 font-display text-lg font-semibold transition hover:bg-cream"
          >
            {view === "days" ? `${MONTHS[m]} ${year}` : view === "months" ? year : `${decade} – ${decade + 11}`}
            <ChevronDown className={`size-4 text-muted transition ${view !== "days" ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={view === "days" ? "Next month" : view === "years" ? "Next years" : "Next year"}
            disabled={!nextOk}
            onClick={() => (view === "days" ? shiftMonth(1) : setFocus(clampDay(year + (view === "years" ? 12 : 1), m, 1)))}
            className={nav}
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>

        {view === "days" && (
          <div role="grid" aria-labelledby={titleId}>
            <div role="row" className="mb-1 grid grid-cols-7">
              {WEEKDAYS.map((w) => (
                <span key={w} role="columnheader" className="text-center text-[11px] font-extrabold tracking-[0.06em] text-faint uppercase">
                  {w}
                </span>
              ))}
            </div>
            {Array.from({ length: 6 }, (_, r) => (
              <div key={r} role="row" className="grid grid-cols-7 gap-y-0.5">
                {cells.slice(r * 7, r * 7 + 7).map((iso) => {
                  const inMonth = ym(iso) === ym(first);
                  const isSel = iso === value;
                  const isToday = iso === today;
                  const ok = allowed(iso);
                  return (
                    <span key={iso} role="gridcell" aria-selected={isSel} className="flex justify-center">
                      <button
                        type="button"
                        data-day={iso}
                        tabIndex={iso === focus ? 0 : -1}
                        disabled={!ok}
                        aria-label={`${display(iso)}${isToday ? ", today" : ""}`}
                        aria-current={isToday ? "date" : undefined}
                        onClick={() => pick(iso)}
                        onKeyDown={(e) => onDayKey(e, iso)}
                        className={`${cell} size-10 text-sm ${
                          isSel
                            ? "bg-grape text-white shadow-card"
                            : ok
                              ? `${inMonth ? "text-ink" : "text-faint"} hover:bg-grape-soft hover:text-grape`
                              : "cursor-not-allowed text-[#cfc8bc] line-through"
                        } ${isToday && !isSel ? "ring-2 ring-coral ring-inset" : ""}`}
                      >
                        {Number(iso.slice(8, 10))}
                      </button>
                    </span>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {view === "months" && (
          <div className="grid grid-cols-3 gap-1.5">
            {MONTHS.map((name, i) => {
              const ok = (!min || ym(firstOf(year, i)) >= ym(min)) && (!max || ym(firstOf(year, i)) <= ym(max));
              const isSel = value && ym(value) === ym(firstOf(year, i));
              return (
                <button
                  key={name}
                  type="button"
                  disabled={!ok}
                  onClick={() => {
                    setFocus(clampDay(year, i, Number(focus.slice(8, 10))));
                    setView("days");
                  }}
                  className={`${cell} min-h-12 text-sm ${isSel ? "bg-grape text-white" : "hover:bg-grape-soft hover:text-grape"} disabled:cursor-not-allowed disabled:opacity-30`}
                >
                  {name.slice(0, 3)}
                </button>
              );
            })}
          </div>
        )}

        {view === "years" && (
          <div className="grid grid-cols-3 gap-1.5">
            {Array.from({ length: 12 }, (_, i) => decade + i).map((y) => {
              const ok = (!min || y >= Number(min.slice(0, 4))) && (!max || y <= Number(max.slice(0, 4)));
              const isSel = value && Number(value.slice(0, 4)) === y;
              return (
                <button
                  key={y}
                  type="button"
                  disabled={!ok}
                  onClick={() => {
                    setFocus(clampDay(y, m, Number(focus.slice(8, 10))));
                    setView("months");
                  }}
                  className={`${cell} min-h-12 text-sm ${isSel ? "bg-grape text-white" : y === Number(today.slice(0, 4)) ? "ring-2 ring-coral ring-inset hover:bg-grape-soft" : "hover:bg-grape-soft hover:text-grape"} disabled:cursor-not-allowed disabled:opacity-30`}
                >
                  {y}
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-2 flex items-center justify-between gap-2 border-t border-sand pt-2">
          {clearable && value ? (
            <button type="button" onClick={() => { onChange(""); close(); }} className="min-h-10 rounded-full px-3 text-sm font-extrabold text-rose-ink hover:bg-rose-soft">
              Clear
            </button>
          ) : (
            <span />
          )}
          {todayAllowed && (
            <button type="button" onClick={() => pick(today)} className="min-h-10 rounded-full bg-coral-soft px-4 text-sm font-extrabold text-coral-ink hover:bg-coral hover:text-ink">
              Today
            </button>
          )}
        </div>
      </PopoverPanel>
    </>
  );
}
