"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * The staff and doctor frame. On a computer the menu is a fixed sidebar. On a
 * phone or tablet it becomes a top bar (menu button and logo) and
 * the menu slides in from the left, the same pattern as our other systems. It
 * closes when a page is chosen, on Escape, or when the dimmed page is tapped.
 */
export function AppShell({
  brand,
  waiting = 0,
  waitingLabel = "waiting",
  sidebar,
  children,
}: {
  /** The logo for the phone top bar. */
  brand: ReactNode;
  /** Work waiting across the menu, shown on the menu button. */
  waiting?: number;
  waitingLabel?: string;
  /** The sidebar contents: logo, menu and account. */
  sidebar: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  // Remember which page the menu was opened on, so choosing a page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  const close = (restoreFocus = true) => {
    setOpenOn(null);
    if (restoreFocus) menuButton.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => closeButton.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenOn(null);
        menuButton.current?.focus();
      }
    };
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <header className="sticky top-0 z-30 flex h-[calc(60px+env(safe-area-inset-top))] flex-none items-center gap-2 bg-ink pt-[env(safe-area-inset-top)] pr-4 pl-1.5 text-white shadow-[0_1px_0_rgb(255_255_255/0.06)] lg:hidden">
        <button
          ref={menuButton}
          type="button"
          aria-expanded={open}
          aria-controls="primary-nav"
          onClick={() => setOpenOn(pathname)}
          className="relative inline-flex size-12 flex-none items-center justify-center rounded-2xl text-[#d5d7ea] transition hover:bg-ink-2 hover:text-white"
        >
          <Menu className="size-6" aria-hidden="true" />
          <span className="sr-only">Open menu{waiting > 0 ? `, ${waiting} ${waitingLabel}` : ""}</span>
          {waiting > 0 && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-coral px-1 text-[11px] font-extrabold text-ink ring-2 ring-ink"
            >
              {waiting > 99 ? "99+" : waiting}
            </span>
          )}
        </button>
        <div className="min-w-0 flex-1">{brand}</div>
      </header>

      {open && <div aria-hidden="true" onClick={() => close()} className="fixed inset-0 z-40 bg-ink/60 backdrop-blur-[2px] lg:hidden" />}

      <aside
        id="primary-nav"
        aria-label="Menu"
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-[min(86vw,310px)] flex-col overflow-y-auto bg-ink pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-white lg:pt-0 lg:pb-0 duration-200 ease-out motion-reduce:transition-none lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-[272px] lg:flex-none lg:translate-x-0 lg:visible lg:transition-none ${
          // Visible at once when opening (so focus can move in); hidden only after sliding out.
          open ? "visible translate-x-0 shadow-2xl transition-[translate]" : "invisible -translate-x-full transition-[translate,visibility]"
        }`}
      >
        <button
          ref={closeButton}
          type="button"
          onClick={() => close()}
          aria-label="Close menu"
          className="absolute top-[calc(1.25rem+env(safe-area-inset-top))] right-3 inline-flex size-11 items-center justify-center rounded-2xl text-[#d5d7ea] hover:bg-ink-2 hover:text-white lg:hidden"
        >
          <X className="size-5.5" aria-hidden="true" />
        </button>
        {sidebar}
      </aside>

      <main className="min-w-0 flex-1 px-4 pt-6 pb-14 sm:px-8 lg:px-9 lg:pt-8">{children}</main>
    </div>
  );
}
