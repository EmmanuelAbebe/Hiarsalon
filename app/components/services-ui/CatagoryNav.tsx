// components/services-ui/CategoryNav.tsx
"use client";

import React from "react";
import { Category } from "../../lib/servicesData";

type CategoryNavProps<TId extends string> = {
  categories: { id: TId; label: string; count?: number }[];
  activeId: TId;
  onChange: (id: TId) => void;

  // Optional
  stickyOffsetClassName?: string; // e.g. "top-20"
};

export default function CategoryNav({
  categories,
  activeId,
  onChange,
  stickyOffsetClassName = "top-40",
}: CategoryNavProps<Category["id"]>) {
  return (
    <div className="space-y-3">
      {/* Mobile tabs */}
      <div className="md:hidden overflow-x-auto">
        <div className="flex gap-2">
          {categories.map((c) => {
            const active = c.id === activeId;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onChange(c.id)}
                className={[
                  "shrink-0 rounded-full border px-4 py-2 text-sm transition",
                  active
                    ? "border-accent text-foreground"
                    : "border-border text-muted hover:border-accent",
                ].join(" ")}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop sidebar */}
      <div
        className={["hidden md:block", "sticky", stickyOffsetClassName].join(
          " "
        )}
      >
        <div className="border-r border-border p-4">
          <p className="text-xs uppercase tracking-widest font-semibold">
            Categories
          </p>

          <ul className="mt-3 space-y-1">
            {categories.map((c) => {
              const active = c.id === activeId;
              return (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => onChange(c.id)}
                    className={[
                      "w-full rounded-md px-3 py-2 text-left text-sm transition-all duration-500 active:scale-2 hover:bg-accent/60 cursor-pointer",
                      active
                        ? "bg-accent/60 text-foreground"
                        : "text-muted hover:text-foreground",
                    ].join(" ")}
                  >
                    <span className="flex items-center justify-between">
                      <span>{c.label}</span>
                      {typeof c.count === "number" ? (
                        <span className="text-xs text-muted">{c.count}</span>
                      ) : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
