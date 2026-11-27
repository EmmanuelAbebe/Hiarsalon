// components/services-ui/ServicesToolbar.tsx
"use client";

import React from "react";
import { FaFilter, FaSearch } from "react-icons/fa";
import { IoMdArrowDropdown } from "react-icons/io";
import { IoClose, IoSearch } from "react-icons/io5";

type ServicesToolbarProps = {
  query: string;
  onQueryChange: (q: string) => void;

  // Summary chips (computed by parent)
  summaryChips?: { label: string; value: string }[];

  // Actions
  onReset: () => void;

  // Mobile filters
  onOpenFilters?: () => void;
};

export default function ServicesToolbar({
  query,
  onQueryChange,
  summaryChips = [],
  onReset,
  onOpenFilters,
}: ServicesToolbarProps) {
  return (
    <div className="px-2 md:p-0">
      <div className="flex flex-row gap-3 md:items-center md:justify-between">
        {/* Search */}
        <div className="flex-1 relative">
          <label className="sr-only" htmlFor="services-search">
            Search services
          </label>
          <IoSearch className="text-accent absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            id="services-search"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search services…"
            className={[
              "w-full border rounded-full border-border px-3 ps-10 py-2 text-sm",
              "text-foreground placeholder:text-muted",
              "focus:outline-none focus:ring-0 focus:border-accent",
            ].join(" ")}
          />
          <button className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer">
            <IoClose
              className="text-accent hover:text-black focus:text-black"
              onClick={() => onQueryChange("")}
            />
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenFilters}
            className="rounded-full px-3 py-2.5 border border-border text-muted cursor-pointer hover:text-foreground hover:border-accent transition"
          >
            <FaFilter className="text-accent" />
            <span className="sr-only">Filter services</span>
          </button>
        </div>
      </div>

      {/* Filter summary */}
      {summaryChips.length ? (
        <div className="flex flex-row flex-wrap justify-between">
          <div className="mt-3 flex flex-wrap gap-2 cursor-pointer">
            {summaryChips.map((c) => (
              <span
                key={`${c.label}:${c.value}`}
                className="inline-flex items-center rounded-full border-2 border-border px-3 py-1 text-xs text-muted"
              >
                <IoMdArrowDropdown
                  className="text-black block md:hidden"
                  size={18}
                />
                <span className="text-foreground font-bold">{c.label}</span>
                <span className="mx-2 text-border">•</span>
                <span>{c.value}</span>
              </span>
            ))}
          </div>
          {summaryChips.length > 1 && (
            <button
              onClick={onReset}
              className="rounded-full my-auto px-3 py-1 mt-3 border border-border text-sm text-muted cursor-pointer hover:text-foreground hover:border-accent transition"
            >
              Reset All
              <span className="sr-only">Reset all filters</span>
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
