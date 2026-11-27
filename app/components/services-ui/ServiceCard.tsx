// components/ServiceCard.tsx
import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  fmtDuration,
  fmtPrice,
  fmtPriceRange,
  type ServiceRow,
} from "../../lib/servicesData";
import Book from "@/common/Book";

type ServiceCardProps = {
  service: ServiceRow;
  index: number; // zigzag layout
};

export default function ServiceCard({ service, index }: ServiceCardProps) {
  const imageOnRight = 0;

  return (
    <li
      className={[
        "group relative overflow-hidden bg-background",
        "transition duration-300 ease-out",
        "hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-lg",
        "focus-within:ring-2 focus-within:ring-accent/30",
      ].join(" ")}
    >
      {/* hover sheen (fades in) */}
      <span
        className={[
          "pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500",
          "bg-linear-to-r from-transparent via-slate-900/10 to-transparent",
          "group-hover:opacity-100",
        ].join(" ")}
      />

      {/* optional: top highlight */}
      <span
        className={[
          "pointer-events-none absolute -inset-x-10 -top-20 h-40 rotate-6 opacity-0 blur-2xl",
          "bg-linear-to-r from-transparent via-white/25 to-transparent",
          "transition-opacity duration-500 group-hover:opacity-100",
        ].join(" ")}
      />

      <div
        className={[
          "relative grid gap-0 md:grid-cols-12",
          imageOnRight
            ? "md:[&_.svc-body]:order-1 md:[&_.svc-image]:order-2"
            : "md:[&_.svc-image]:order-1 md:[&_.svc-body]:order-2",
        ].join(" ")}
      >
        {/* Details */}
        <div className="svc-body md:col-span-7 p-4 md:p-6">
          <div className="flex gap-4 flex-row items-start justify-between">
            <div className="min-w-0">
              {/* 1) Primary: name */}
              <p className="text-lg font-medium text-foreground">
                {service.name}
              </p>

              {/* 2) Secondary: what’s included (1–2 lines) */}
              {service.description ? (
                <p className="mt-1 text-sm text-muted">{service.description}</p>
              ) : null}

              {/* 3) Meta row is on the right (duration + price) */}

              {/* Prep notes */}
              {service.prepNotes ? (
                <p className="mt-3 text-xs uppercase tracking-widest text-muted">
                  Prep:{" "}
                  <span className="normal-case tracking-normal">
                    {service.prepNotes}
                  </span>
                </p>
              ) : null}

              {/* Level pricing */}
              {service.levelPricing?.length ? (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-xs uppercase tracking-widest text-muted">
                    Level pricing
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                    {service.levelPricing.map((lp) => (
                      <div
                        key={lp.level}
                        className="flex items-center justify-between gap-3"
                      >
                        <span className="text-muted">{lp.level}</span>
                        <span className="font-medium text-foreground">
                          {fmtPrice(lp.price)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              {/* Add-ons */}
              {service.addOns?.length ? (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-xs uppercase tracking-widest text-muted">
                    Add-ons
                  </p>
                  <ul className="mt-2 space-y-1">
                    {service.addOns.map((a) => (
                      <li key={a.name} className="text-sm text-foreground/90">
                        <span>{a.name}</span>
                        <span className="mx-2 text-border">•</span>
                        <span className="text-muted">{fmtPrice(a.price)}</span>
                        {a.duration ? (
                          <>
                            <span className="mx-2 text-border">•</span>
                            <span className="text-muted">
                              {fmtDuration(a.duration)}
                            </span>
                          </>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            {/* Right column: meta + action */}
            <div className="shrink-0 md:text-right flex flex-col items-end">
              <div className="text-base font-semibold text-foreground">
                {service.requiresConsult
                  ? "Consultation"
                  : fmtPriceRange(service.priceFrom, service.priceTo)}
              </div>
              <div className="mt-0.5 text-sm text-muted">
                {fmtDuration(service.duration)}
              </div>

              {service.requiresConsult ? (
                <span className="mt-2 inline-flex items-center rounded-md border border-accent bg-accent px-2 py-0.5 text-xs font-medium text-foreground">
                  Consultation required
                </span>
              ) : null}

              {/* Book action (stable deep link via internal id) */}
              {/* <Link
                href={`/book?service=${encodeURIComponent(service.id)}`}
                className={[
                  "mt-4 inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-bold",
                  "bg-accent text-white shadow-sm",
                  "transition-transform duration-200 active:scale-[0.98]",
                  "group-hover:translate-y-0",
                ].join(" ")}
              >
                Book
              </Link> */}
              <Book serviceId={service.id} />
            </div>
          </div>
        </div>

        {/* Image */}
        <div className="svc-image hidden md:block md:col-span-5">
          <div className="relative h-56 md:h-full min-h-90 bg-surface-muted overflow-hidden">
            {service.imageSrc ? (
              <Image
                src={service.imageSrc}
                alt={service.imageAlt || service.name}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
            ) : (
              <>
                <div className="absolute inset-0 bg-black/0 transition-colors duration-500 group-hover:bg-black/10" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-xs uppercase tracking-widest text-muted">
                    Image coming soon
                  </div>
                </div>
              </>
            )}
            <div className="absolute inset-0 bg-white/10" />
          </div>
        </div>
      </div>
    </li>
  );
}

/*
Use the URL as the transport. Your `Link` already does it. The booking form page must read `service` (single) or `services` (multi) from the query string, initialize the parent `booking.services`, and keep it controlled.

### 1) Change the link to support multiple services (future-proof)

Keep single-service support too.

```tsx
<Link
  href={{ pathname: "/form", query: { service: service.id } }}
  className="mt-4 inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-bold bg-accent text-white shadow-sm transition-transform duration-200 active:scale-[0.98]"
>
  Book
</Link>
```

If you want multi-select from another page later, use `services=svc_a,svc_b`.

---

### 2) In the booking form page, read query params and seed state once

In Next.js App Router, use `useSearchParams`.

```tsx
// app/form/page.tsx
"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StepSegments } from "./SetpSegements";
import Services from "./Services";
import DateTime from "./DateAndTime";
import Review from "./Review";
import { findServiceById } from "../../lib/servicesData"; // adjust path

const STEPS = ["1. Services", "2. Date & time", "3. Confirm & Book"];

export type BookingDraft = {
  services: string[];
  date: string;
  time: string;
};

const initialBooking: BookingDraft = { services: [], date: "", time: "" };

function parseServiceParams(sp: URLSearchParams) {
  // supports:
  // ?service=svc_id
  // ?services=svc_a,svc_b
  const single = sp.get("service");
  const multi = sp.get("services");

  const ids = [
    ...(single ? [single] : []),
    ...(multi ? multi.split(",") : []),
  ]
    .map((s) => s.trim())
    .filter(Boolean);

  // dedupe + validate against canonical services list
  const seen = new Set<string>();
  const valid: string[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    if (!findServiceById(id)) continue;
    seen.add(id);
    valid.push(id);
  }
  return valid;
}

function canGoNext(step: number, b: BookingDraft) {
  if (step === 1) return b.services.length > 0;
  if (step === 2) return Boolean(b.date && b.time);
  return true;
}

export default function MultiStepForm() {
  const searchParams = useSearchParams();

  const [step, setStep] = useState(1);
  const [booking, setBooking] = useState<BookingDraft>(initialBooking);

  // Seed selected service(s) from query once per query-string change
  useEffect(() => {
    const ids = parseServiceParams(searchParams);
    if (ids.length === 0) return;

    setBooking((b) => {
      // only prefill if user hasn't already selected services
      if (b.services.length > 0) return b;
      return { ...b, services: ids };
    });
  }, [searchParams]);

  const total = STEPS.length;

  const nextEnabled = useMemo(() => canGoNext(step, booking), [step, booking]);

  const maxReachableStep = useMemo(() => {
    if (booking.services.length === 0) return 1;
    if (!booking.date || !booking.time) return 2;
    return 3;
  }, [booking]);

  function next() {
    if (!nextEnabled) return;
    setStep((s) => Math.min(s + 1, total));
  }
  function prev() {
    setStep((s) => Math.max(s - 1, 1));
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 space-y-6">
      <StepSegments
        step={step}
        steps={STEPS}
        maxReachableStep={maxReachableStep}
        onStepChange={(n) => {
          if (n <= maxReachableStep) setStep(n);
        }}
      />

      <div className="rounded-lg border-gray-200 pt-6 pb-10">
        {step === 1 && (
          <Services
            selected={booking.services}
            onToggle={(serviceId) => {
              setBooking((b) => {
                const has = b.services.includes(serviceId);
                return {
                  ...b,
                  services: has
                    ? b.services.filter((id) => id !== serviceId)
                    : [...b.services, serviceId],
                };
              });
            }}
          />
        )}

        {step === 2 && (
          <DateTime
            date={booking.date}
            time={booking.time}
            onChange={(patch) => setBooking((b) => ({ ...b, ...patch }))}
          />
        )}

        {step === 3 && (
          <Review
            booking={booking}
            onEditServices={() => setStep(1)}
            onEditDateTime={() => setStep(2)}
          />
        )}
      </div>

      // footer nav only for steps 1-2
      {step < total ? (
        <div className="flex gap-3 justify-end">
          {step > 1 ? (
            <button
              type="button"
              onClick={prev}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-500 hover:text-black"
            >
              Back
            </button>
          ) : null}

          <button
            type="button"
            onClick={next}
            disabled={!nextEnabled}
            className="rounded-md px-4 py-2 text-sm border border-border text-accent disabled:opacity-40"
          >
            Next
          </button>
        </div>
      ) : null}
    </div>
  );
}
```

### 3) Update `Services.tsx` to use your real catalog (optional but correct)

Right now it uses `DEMO_SERVICES`. Replace with your canonical list and filter `active`.

```tsx
import { SERVICES } from "../../lib/servicesData";

const LIST = SERVICES.filter((s) => s.active);
```

Render `LIST` instead of hardcoded items.

---

### 4) Review already works with `booking.services`

Because Review now maps `booking.services` → `SelectedService[]`.

---

Outcome: clicking “Book” on a service card opens the booking flow with that service preselected, still editable, still validated, still consistent.

*/
