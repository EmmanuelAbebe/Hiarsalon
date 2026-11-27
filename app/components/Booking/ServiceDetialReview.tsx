// ServiceDetailsSection.tsx
import {
  Money,
  fmtPrice,
  findServiceById,
  fmtDuration,
  fmtPriceRange,
} from "@/app/lib/servicesData";
import React from "react";

type SelectedAddOn = {
  serviceId: string;
  name: string;
  price: Money;
  duration?: number;
};

export type SelectedService = {
  serviceId: string;
  quantity?: number; // usually 1
  level?: string; // "Junior" | "Senior" | "Master" etc
  addOns?: SelectedAddOn[]; // chosen add-ons for this service
  note?: string;
};

function money(n: Money) {
  return fmtPrice(n);
}

function lineTotalForService(
  svc: ReturnType<typeof findServiceById>,
  sel: SelectedService
) {
  if (!svc) return 0;
  const qty = sel.quantity ?? 1;

  const base =
    typeof sel.level === "string" && svc.levelPricing?.length
      ? svc.levelPricing.find((p) => p.level === sel.level)?.price ??
        svc.priceFrom ??
        0
      : svc.priceFrom ?? 0;

  const addOns = (sel.addOns ?? []).reduce((sum, a) => sum + (a.price ?? 0), 0);

  return (base + addOns) * qty;
}

function durationTotalForService(
  svc: ReturnType<typeof findServiceById>,
  sel: SelectedService
) {
  if (!svc) return 0;
  const qty = sel.quantity ?? 1;
  const addOnMins = (sel.addOns ?? []).reduce(
    (sum, a) => sum + (a.duration ?? 0),
    0
  );
  return (svc.duration + addOnMins) * qty;
}

export function ServiceDetailsSection({
  selected,
  onEditServices,
}: {
  selected: SelectedService[];
  onEditServices?: () => void;
}) {
  const rows = selected
    .map((sel) => ({ sel, svc: findServiceById(sel.serviceId) }))
    .filter((x) => x.svc && x.svc.active);

  const totalMins = rows.reduce(
    (sum, r) => sum + durationTotalForService(r.svc!, r.sel),
    0
  );
  const totalCents = rows.reduce(
    (sum, r) => sum + lineTotalForService(r.svc!, r.sel),
    0
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted">
          {rows.length} item{rows.length === 1 ? "" : "s"} •{" "}
          {fmtDuration(totalMins)}
        </p>

        {onEditServices ? (
          <button
            type="button"
            onClick={onEditServices}
            className="text-sm text-blue-500"
          >
            Edit
          </button>
        ) : null}
      </div>

      <div className="flex flex-col gap-3">
        {rows.map(({ sel, svc }) => {
          if (!svc) return null;

          const qty = sel.quantity ?? 1;

          const basePrice =
            typeof sel.level === "string" && svc.levelPricing?.length
              ? svc.levelPricing.find((p) => p.level === sel.level)?.price
              : undefined;

          const displayPrice =
            typeof basePrice === "number"
              ? money(basePrice)
              : fmtPriceRange(svc.priceFrom, svc.priceTo);

          const addOns = sel.addOns ?? [];
          const lineTotal = lineTotalForService(svc, sel);

          return (
            <div key={svc.id} className="rounded-xl border border-border p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">
                    {svc.name}
                    {qty > 1 ? (
                      <span className="text-muted"> ×{qty}</span>
                    ) : null}
                  </p>

                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                    <span>
                      {fmtDuration(
                        durationTotalForService(svc, { ...sel, addOns: [] }) /
                          qty
                      )}
                    </span>
                    {svc.hairLength && svc.hairLength !== "all" ? (
                      <span className="capitalize">{svc.hairLength} hair</span>
                    ) : null}
                    {sel.level ? <span>Level: {sel.level}</span> : null}
                    {svc.requiresConsult ? (
                      <span className="text-accent">Consult required</span>
                    ) : null}
                  </div>

                  {svc.description ? (
                    <p className="mt-2 text-xs text-muted">{svc.description}</p>
                  ) : null}

                  {addOns.length ? (
                    <div className="mt-3">
                      <p className="text-xs font-medium text-foreground">
                        Add-ons
                      </p>
                      <ul className="mt-1 space-y-1">
                        {addOns.map((a) => (
                          <li
                            key={a.name}
                            className="flex justify-between text-xs text-muted"
                          >
                            <span className="truncate">{a.name}</span>
                            <span>
                              {money(a.price)}
                              {typeof a.duration === "number" && a.duration > 0
                                ? ` • ${fmtDuration(a.duration)}`
                                : ""}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {sel.note ? (
                    <p className="mt-3 text-xs text-muted">
                      Note: <span className="text-foreground">{sel.note}</span>
                    </p>
                  ) : null}
                </div>

                <div className="text-right">
                  <p className="text-sm font-semibold text-foreground">
                    {money(lineTotal)}
                  </p>
                  <p className="text-xs text-muted">{displayPrice}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-1 rounded-xl border border-border p-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted">Estimated total</span>
          <span className="font-semibold text-foreground">
            {money(totalCents)}
          </span>
        </div>
        <p className="mt-1 text-xs text-muted">
          Final price may vary for length/density. Taxes/fees shown at payment.
        </p>
      </div>
    </div>
  );
}
