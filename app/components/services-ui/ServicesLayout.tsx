// components/services-ui/ServicesLayout.tsx
"use client";

import React from "react";

type ServicesLayoutProps = {
  sidebar: React.ReactNode; // CategoryNav
  toolbar: React.ReactNode; // ServicesToolbar
  filters: React.ReactNode; // FiltersPanel (desktop inline / mobile drawer trigger lives in toolbar)
  children: React.ReactNode; // ServiceGrid
  filtersOpen: boolean;
};

export default function ServicesLayout({
  sidebar,
  toolbar,
  filters,
  children,
  filtersOpen,
}: ServicesLayoutProps) {
  return (
    <section className="bg-background">
      <div className="container mx-auto px-2 md:px-6 py-10 md:py-14">
        {/* Page header stays in page, not here */}

        <div className="mt-8 md:grid gap-8 md:grid-cols-12">
          {/* Sidebar (desktop) / top (mobile) */}
          <aside className="md:col-span-3 md:self-start md:sticky md:top-20">
            {sidebar}
          </aside>

          {/* Main */}
          <div className="md:col-span-9">
            <div className="space-y-5">
              <div>{toolbar}</div>
              {filtersOpen ? (
                <div className="hidden md:block">{filters}</div>
              ) : null}
              <div>{children}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
