"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

const GAP = 8;
const EDGE = 8;

/**
 * Open/close state for a picker, plus where its panel goes. The panel is
 * rendered in a portal with fixed positioning, so cards with overflow-hidden
 * never clip it. It opens below the trigger, or above when there's no room,
 * and follows the trigger while the page scrolls.
 */
export function usePopover() {
  const [open, setOpen] = useState(false);
  const [style, setStyle] = useState<CSSProperties>({ position: "fixed", top: -9999, left: -9999 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const t = triggerRef.current?.getBoundingClientRect();
    const panel = panelRef.current;
    if (!t || !panel) return;
    const w = panel.offsetWidth;
    const h = panel.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const below = vh - t.bottom - GAP - EDGE;
    const above = t.top - GAP - EDGE;
    const top = below >= h || below >= above ? t.bottom + GAP : Math.max(EDGE, t.top - GAP - h);
    const left = Math.min(Math.max(EDGE, t.left), Math.max(EDGE, vw - w - EDGE));
    setStyle({ position: "fixed", top, left, minWidth: t.width, maxHeight: Math.max(160, Math.max(below, above)) });
  }, []);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!triggerRef.current?.contains(target) && !panelRef.current?.contains(target)) setOpen(false);
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  /** Close and put keyboard focus back on the trigger. */
  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  return { open, setOpen, close, triggerRef, panelRef, style, place };
}

export function PopoverPanel({
  open,
  panelRef,
  style,
  className = "",
  children,
  ...rest
}: {
  open: boolean;
  panelRef: RefObject<HTMLDivElement | null>;
  style: CSSProperties;
  className?: string;
  children: ReactNode;
} & React.HTMLAttributes<HTMLDivElement>) {
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div
      ref={panelRef}
      style={style}
      className={`animate-pop z-[60] overflow-auto rounded-[22px] border border-line bg-white p-2 text-ink shadow-float ${className}`}
      {...rest}
    >
      {children}
    </div>,
    document.body,
  );
}

/** Shared trigger look: matches the app's other fields. */
export const triggerClass = (open: boolean, size: "md" | "sm" = "md") =>
  `group inline-flex w-full min-w-0 items-center gap-2.5 rounded-2xl border-2 bg-white text-left font-semibold text-ink transition ${
    size === "sm" ? "min-h-10 px-2.5 text-sm" : "min-h-12 px-3 text-base"
  } ${open ? "border-grape ring-4 ring-grape/15" : "border-line hover:border-[#d3c9b9]"} disabled:cursor-not-allowed disabled:opacity-60`;
