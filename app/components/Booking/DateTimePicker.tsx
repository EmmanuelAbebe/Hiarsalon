// app/components/DateTimePicker.tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";

type Slot = {
  id: string;
  startISO: string; // ISO string in salon timezone already resolved server-side
  endISO: string;
  available: boolean;
};

type AvailabilityByDate = Record<string, Slot[]>; // key: YYYY-MM-DD

type Props = {
  timezone: string; // e.g. "America/New_York"
  daysToShow?: number; // default 10
  minNoticeMinutes?: number; // default 120
  fetchAvailability: (params: {
    startDateISO: string; // YYYY-MM-DD
    days: number;
  }) => Promise<AvailabilityByDate>;
  onChange?: (selection: {
    dateISO: string | null; // YYYY-MM-DD
    slot: Slot | null;
  }) => void;
};

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

function toISODateInTZ(date: Date, timeZone: string): string {
  // Converts "now" to a YYYY-MM-DD in the given timeZone using Intl parts.
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const y = parts.find((p) => p.type === "year")?.value ?? "1970";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

function addDaysISODate(isoDate: string, days: number): string {
  // isoDate is YYYY-MM-DD. Add days in UTC to avoid local DST drift.
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
  dt.setUTCDate(dt.getUTCDate() + days);
  return `${dt.getUTCFullYear()}-${pad2(dt.getUTCMonth() + 1)}-${pad2(
    dt.getUTCDate()
  )}`;
}

function formatDayLabel(isoDate: string, timeZone: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, (m ?? 1) - 1, d ?? 1));
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(dt);
}

function formatTime(iso: string, timeZone: string): string {
  const dt = new Date(iso);
  return new Intl.DateTimeFormat(undefined, {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
  }).format(dt);
}

function isWithinMinNotice(
  slotStartISO: string,
  timeZone: string,
  minNoticeMinutes: number
): boolean {
  // Compare "now" (real time) vs slot start in absolute time.
  // NOTE: Slot ISO should already represent the correct instant (server-side).
  const now = new Date();
  const slotStart = new Date(slotStartISO);
  const deltaMs = slotStart.getTime() - now.getTime();
  const minMs = minNoticeMinutes * 60_000;
  // If user is in a different TZ, this still works because both are instants.
  // timeZone is unused here, kept for symmetry/clarity.
  void timeZone;
  return deltaMs >= minMs;
}

export function DateTimePicker({
  timezone,
  daysToShow = 10,
  minNoticeMinutes = 120,
  fetchAvailability,
  onChange,
}: Props) {
  const [loading, setLoading] = useState(true);
  const [availability, setAvailability] = useState<AvailabilityByDate>({});
  const [startISODate, setStartISODate] = useState<string>(() =>
    toISODateInTZ(new Date(), timezone)
  );

  const dates = useMemo(() => {
    return Array.from({ length: daysToShow }, (_, i) =>
      addDaysISODate(startISODate, i)
    );
  }, [startISODate, daysToShow]);

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);

  const slotsForSelectedDate = useMemo(() => {
    if (!selectedDate) return [];
    const slots = availability[selectedDate] ?? [];
    return slots.filter(
      (s) =>
        s.available && isWithinMinNotice(s.startISO, timezone, minNoticeMinutes)
    );
  }, [availability, selectedDate, timezone, minNoticeMinutes]);

  const selectedSlot = useMemo(() => {
    if (!selectedDate || !selectedSlotId) return null;
    const slots = availability[selectedDate] ?? [];
    return slots.find((s) => s.id === selectedSlotId) ?? null;
  }, [availability, selectedDate, selectedSlotId]);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      setLoading(true);
      try {
        const data = await fetchAvailability({
          startDateISO: startISODate,
          days: daysToShow,
        });
        if (cancelled) return;
        setAvailability(data);

        // Default select first date with any available slot.
        const firstDateWithSlots =
          dates.find((d) => {
            const slots = data[d] ?? [];
            return slots.some(
              (s) =>
                s.available &&
                isWithinMinNotice(s.startISO, timezone, minNoticeMinutes)
            );
          }) ?? null;

        setSelectedDate((prev) => prev ?? firstDateWithSlots);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startISODate, daysToShow, timezone, minNoticeMinutes]);

  // Invalidate time selection if date changes or slot disappears
  useEffect(() => {
    if (!selectedDate) {
      setSelectedSlotId(null);
      onChange?.({ dateISO: null, slot: null });
      return;
    }

    if (selectedSlotId) {
      const stillExists = (availability[selectedDate] ?? []).some(
        (s) => s.id === selectedSlotId && s.available
      );
      if (!stillExists) setSelectedSlotId(null);
    }

    onChange?.({ dateISO: selectedDate, slot: selectedSlot });
  }, [selectedDate, selectedSlotId, availability, selectedSlot, onChange]);

  function selectDate(dateISO: string) {
    setSelectedDate(dateISO);
    setSelectedSlotId(null);
  }

  function selectSlot(slotId: string) {
    setSelectedSlotId(slotId);
  }

  const timezoneLabel = useMemo(() => `All times in ${timezone}`, [timezone]);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div
        aria-label="Date selection"
        style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}
      >
        {dates.map((d) => {
          const anyAvailable = (availability[d] ?? []).some(
            (s) =>
              s.available &&
              isWithinMinNotice(s.startISO, timezone, minNoticeMinutes)
          );
          const isSelected = selectedDate === d;
          return (
            <button
              key={d}
              type="button"
              onClick={() => selectDate(d)}
              disabled={loading || !anyAvailable}
              aria-pressed={isSelected}
              style={{
                minWidth: 96,
                height: 48,
                borderRadius: 10,
                border: "1px solid #ccc",
                background: isSelected ? "#111" : "#fff",
                color: isSelected ? "#fff" : "#111",
                opacity: !anyAvailable ? 0.5 : 1,
                padding: "8px 10px",
                textAlign: "left",
              }}
            >
              <div style={{ fontSize: 12, opacity: 0.9 }}>
                {formatDayLabel(d, timezone)}
              </div>
              <div style={{ fontSize: 12, opacity: 0.8 }}>
                {loading ? "…" : anyAvailable ? "Available" : "Full"}
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ fontSize: 12, opacity: 0.8 }}>{timezoneLabel}</div>

      <div aria-label="Time selection">
        {loading && <div style={{ fontSize: 14 }}>Loading times…</div>}

        {!loading && !selectedDate && (
          <div style={{ fontSize: 14 }}>No dates available.</div>
        )}

        {!loading && selectedDate && slotsForSelectedDate.length === 0 && (
          <div style={{ fontSize: 14 }}>No times available for this date.</div>
        )}

        {!loading && selectedDate && slotsForSelectedDate.length > 0 && (
          <div
            role="list"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
              gap: 8,
            }}
          >
            {slotsForSelectedDate.map((s) => {
              const isSelected = selectedSlotId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => selectSlot(s.id)}
                  aria-pressed={isSelected}
                  style={{
                    height: 44,
                    borderRadius: 10,
                    border: "1px solid #ccc",
                    background: isSelected ? "#111" : "#fff",
                    color: isSelected ? "#fff" : "#111",
                  }}
                >
                  {formatTime(s.startISO, timezone)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {selectedDate && selectedSlot && (
        <div
          aria-label="Selection summary"
          style={{
            border: "1px solid #ddd",
            borderRadius: 12,
            padding: 12,
            display: "grid",
            gap: 6,
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 600 }}>Selected</div>
          <div style={{ fontSize: 14 }}>
            {formatDayLabel(selectedDate, timezone)} ·{" "}
            {formatTime(selectedSlot.startISO, timezone)} –{" "}
            {formatTime(selectedSlot.endISO, timezone)}
          </div>
        </div>
      )}
    </div>
  );
}
