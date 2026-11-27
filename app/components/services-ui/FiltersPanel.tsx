// components/services-ui/FiltersPanel.tsx
"use client";

import React from "react";

type FiltersPanelProps = {
  // Controlled values (parent owns state)
  durationMin?: number;
  durationMax?: number;
  priceMin?: number; // dollars
  priceMax?: number; // dollars

  // Options
  hairLengths?: string[];
  selectedHairLength?: string;

  // Handlers
  onChange: (next: {
    durationMin?: number;
    durationMax?: number;
    priceMin?: number;
    priceMax?: number;
    hairLength?: string;
  }) => void;

  // Rendering mode
  variant?: "desktop" | "mobile-drawer";
  onClose?: () => void; // used for drawer AND desktop hide
};

export default function FiltersPanel({
  durationMin,
  durationMax,
  priceMin,
  priceMax,
  hairLengths,
  selectedHairLength,
  onChange,
  variant = "desktop",
  onClose,
}: FiltersPanelProps) {
  const panel = (
    <div className="border border-border p-4 md:shadow-sm md:bg-transparent rounded-2xl backdrop-blur-md bg-white/50">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-[0.2em] text-muted">Filters</p>

        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-border px-3 py-1 text-xs text-muted cursor-pointer hover:text-foreground hover:border-accent transition"
          >
            {variant === "mobile-drawer" ? "Close" : "Hide"}
          </button>
        ) : null}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {/* Duration */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Duration (min)</p>
          <div className="grid grid-cols-2 gap-2">
            <input
              inputMode="numeric"
              placeholder="Min"
              value={durationMin ?? ""}
              onChange={(e) =>
                onChange({
                  durationMin: e.target.value
                    ? Number(e.target.value)
                    : undefined,
                })
              }
              className="w-full rounded-md border border-border/60 bg-surface-muted px-3 py-2 text-sm text-foreground placeholder:text-muted/70 focus:border-accent focus:outline-none"
            />
            <input
              inputMode="numeric"
              placeholder="Max"
              value={durationMax ?? ""}
              onChange={(e) =>
                onChange({
                  durationMax: e.target.value
                    ? Number(e.target.value)
                    : undefined,
                })
              }
              className="w-full rounded-md border border-border/60 bg-surface-muted px-3 py-2 text-sm text-foreground placeholder:text-muted/70 focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        {/* Price */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">Price ($)</p>
          <div className="grid grid-cols-2 gap-2">
            <input
              inputMode="numeric"
              placeholder="Min"
              value={priceMin ?? ""}
              onChange={(e) =>
                onChange({
                  priceMin: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              className="w-full rounded-md border border-border/60 bg-surface-muted px-3 py-2 text-sm text-foreground placeholder:text-muted/70 focus:border-accent focus:outline-none"
            />
            <input
              inputMode="numeric"
              placeholder="Max"
              value={priceMax ?? ""}
              onChange={(e) =>
                onChange({
                  priceMax: e.target.value ? Number(e.target.value) : undefined,
                })
              }
              className="w-full rounded-md border border-border/60 bg-surface-muted px-3 py-2 text-sm text-foreground placeholder:text-muted/70 focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        {/* Hair length (optional) */}
        {hairLengths?.length ? (
          <div className="space-y-2 md:col-span-2">
            <p className="text-sm font-medium text-foreground">Hair length</p>
            <div className="flex flex-wrap gap-2">
              {hairLengths.map((len) => {
                const active = len === selectedHairLength;
                return (
                  <button
                    key={len}
                    type="button"
                    onClick={() =>
                      onChange({ hairLength: active ? undefined : len })
                    }
                    className={[
                      "rounded-full border px-4 py-2 text-sm transition",
                      active
                        ? "border-accent bg-surface-muted text-foreground"
                        : "border-border/60 bg-surface-muted text-muted hover:border-accent hover:text-foreground",
                    ].join(" ")}
                  >
                    {len}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );

  if (variant === "mobile-drawer") {
    return (
      <div className="fixed inset-0 z-50 md:hidden">
        <div className="absolute inset-0 bg-black/20" onClick={onClose} />
        <div className="absolute top-[10%] h-full w-full p-4">{panel}</div>
      </div>
    );
  }

  return panel;
}
