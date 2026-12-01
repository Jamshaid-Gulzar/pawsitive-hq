"use client";

import { Check, ChevronDown } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { PopoverPanel, triggerClass, usePopover } from "./Popover";

export type SelectOption = { value: string; label: string; description?: string; leading?: ReactNode };

/** The app's dropdown: a branded list in place of the browser's plain one. */
export function Select({
  value,
  onChange,
  options,
  ariaLabel,
  placeholder = "Choose…",
  size = "md",
  id,
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel: string;
  placeholder?: string;
  size?: "md" | "sm";
  id?: string;
  className?: string;
}) {
  const { open, setOpen, close, triggerRef, panelRef, style } = usePopover();
  const listId = useId();
  const selectedIndex = options.findIndex((o) => o.value === value);
  const [active, setActive] = useState(0);
  const typed = useRef({ text: "", at: 0 });
  const selected = options[selectedIndex];

  const show = (index = selectedIndex >= 0 ? selectedIndex : 0) => {
    setActive(index);
    setOpen(true);
    requestAnimationFrame(() => {
      panelRef.current?.focus();
      panelRef.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
    });
  };
  const choose = (index: number) => {
    const o = options[index];
    if (o) onChange(o.value);
    close();
  };
  const move = (index: number) => {
    const next = Math.max(0, Math.min(options.length - 1, index));
    setActive(next);
    panelRef.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: "nearest" });
  };

  const onTriggerKey = (e: KeyboardEvent) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      show();
    }
  };
  const onListKey = (e: KeyboardEvent) => {
    const keys: Record<string, () => void> = {
      ArrowDown: () => move(active + 1),
      ArrowUp: () => move(active - 1),
      Home: () => move(0),
      End: () => move(options.length - 1),
      PageDown: () => move(active + 5),
      PageUp: () => move(active - 5),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: () => close(),
      Tab: () => setOpen(false),
    };
    if (keys[e.key]) {
      if (e.key !== "Tab") e.preventDefault();
      keys[e.key]();
      return;
    }
    // Type the first letters of an option to jump to it.
    if (e.key.length === 1 && /\S/.test(e.key)) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
      const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.text));
      if (hit >= 0) move(hit);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${ariaLabel}: ${selected?.label ?? placeholder}`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onTriggerKey}
        className={`${triggerClass(open, size)} ${className}`}
      >
        {selected?.leading && <span className="shrink-0">{selected.leading}</span>}
        <span className={`min-w-0 flex-1 truncate ${selected ? "font-bold" : "text-faint"}`}>{selected?.label ?? placeholder}</span>
        <ChevronDown className={`size-4.5 shrink-0 text-muted transition ${open ? "rotate-180 text-grape" : ""}`} aria-hidden="true" />
      </button>
      <PopoverPanel
        open={open}
        panelRef={panelRef}
        style={style}
        id={listId}
        role="listbox"
        tabIndex={-1}
        aria-label={ariaLabel}
        aria-activedescendant={`${listId}-${active}`}
        onKeyDown={onListKey}
        className="max-w-[min(26rem,calc(100vw-16px))] outline-none"
      >
        {options.map((o, i) => {
          const isSelected = i === selectedIndex;
          return (
            <div
              key={o.value}
              id={`${listId}-${i}`}
              data-index={i}
              role="option"
              aria-selected={isSelected}
              onPointerMove={() => setActive(i)}
              onClick={() => choose(i)}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 transition ${
                i === active ? "bg-cream" : ""
              } ${isSelected ? "text-grape" : ""}`}
            >
              {o.leading && <span className="shrink-0">{o.leading}</span>}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-bold">{o.label}</span>
                {o.description && <span className="block truncate text-xs font-semibold text-muted">{o.description}</span>}
              </span>
              <Check className={`size-4.5 shrink-0 ${isSelected ? "text-grape" : "invisible"}`} strokeWidth={3} aria-hidden="true" />
            </div>
          );
        })}
      </PopoverPanel>
    </>
  );
}
