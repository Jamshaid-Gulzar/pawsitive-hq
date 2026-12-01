"use client";

import { useState, useTransition } from "react";
import { assignUnit } from "@/app/actions";
import { Select } from "@/components/pickers/Select";

/** Check an arriving pet straight into a free spot from the arrivals list. */
export function QuickCheckIn({ bookingId, petName, units }: { bookingId: string; petName: string; units: { id: string; label: string }[] }) {
  const [unitId, setUnitId] = useState(units[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (units.length === 0) return <p className="text-[13px] font-semibold text-rose-ink">No free spot right now</p>;

  return (
    <div className="flex w-full flex-wrap gap-2">
      <div className="min-w-0 flex-1">
        <Select value={unitId} onChange={setUnitId} ariaLabel={`Spot for ${petName}`} size="sm" options={units.map((u) => ({ value: u.id, label: u.label }))} />
      </div>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setError(null);
            const r = await assignUnit(bookingId, unitId);
            if (!r.ok) setError(r.error);
          })
        }
        className="min-h-10 rounded-full bg-ink px-4 text-sm font-extrabold text-white transition hover:bg-grape disabled:opacity-60"
      >
        {pending ? "Checking in…" : "Check in"}
      </button>
      {error && (
        <p role="alert" className="w-full text-sm font-bold text-rose-ink">
          {error}
        </p>
      )}
    </div>
  );
}
