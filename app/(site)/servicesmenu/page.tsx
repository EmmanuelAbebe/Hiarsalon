"use client";

import React from "react";
import {
  CATEGORIES,
  SECTIONS,
  type CategoryId,
  type ServiceRow,
} from "@/app/lib/servicesData";

import ServicesLayout from "@/app/components/services-ui/ServicesLayout";
import CategoryNav from "@/app/components/services-ui/CatagoryNav";
import FiltersPanel from "@/app/components/services-ui/FiltersPanel";
import ServiceGrid from "@/app/components/services-ui/ServiceGrid";
import ServicesToolbar from "@/app/components/services-ui/ServicesToolbar";

export default function ServicesPageTemplate() {
  const [activeCat, setActiveCat] = React.useState<CategoryId>(
    CATEGORIES[0].id
  );
  const [query, setQuery] = React.useState("");
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  const services: ServiceRow[] =
    SECTIONS.find((s) => s.id === activeCat)?.services.filter(
      (x) => x.active
    ) ?? [];

  return (
    <>
      {/* Page header */}
      <section className="bg-background">
        <div className="container mx-auto px-6 pt-10 md:pt-14">
          <div className="mb-6 flex flex-col gap-3 border-b border-border pb-6">
            <p className="font-corinthia text-5xl md:text-6xl leading-none text-foreground">
              Services <span className="text-accent tracking-wide">Menu</span>
            </p>
            <p className="max-w-2xl text-muted">
              Transparent pricing, clean timing, no surprises. Color and
              corrective work may require an in-person consultation.
            </p>
          </div>
        </div>
      </section>

      <ServicesLayout
        sidebar={
          <CategoryNav
            categories={CATEGORIES.map((c) => ({
              id: c.id, // CategoryId
              label: c.label,
              count:
                SECTIONS.find((s) => s.id === c.id)?.services.filter(
                  (x) => x.active
                ).length ?? 0,
            }))}
            activeId={activeCat}
            onChange={setActiveCat} // must be (id: CategoryId) => void in CategoryNav props
          />
        }
        filtersOpen={filtersOpen}
        toolbar={
          <ServicesToolbar
            query={query}
            onQueryChange={setQuery}
            summaryChips={[
              {
                label: "Category",
                value:
                  CATEGORIES.find((c) => c.id === activeCat)?.label ??
                  activeCat,
              },
            ]}
            onReset={() => {
              setQuery("");
              // reset other filter state here
            }}
            onOpenFilters={() => setFiltersOpen((v) => !v)}
          />
        }
        filters={
          <FiltersPanel
            variant="desktop"
            onClose={() => setFiltersOpen(false)}
            onChange={() => {}}
          />
        }
      >
        <ServiceGrid services={services} />
      </ServicesLayout>

      {/* Mobile drawer */}
      {filtersOpen ? (
        <FiltersPanel
          variant="mobile-drawer"
          onClose={() => setFiltersOpen(false)}
          onChange={() => {
            // update filter state here
          }}
        />
      ) : null}
    </>
  );
}
