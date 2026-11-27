"use client";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { StepSegments } from "./SetpSegements";
import Services from "./Services";
import DateTime from "./DateAndTime";
import Review from "./Review";
import { findServiceById } from "@/app/lib/servicesData"; // adjust path

const STEPS = ["1. Services", "2. Date & time", "3. Confirm & Book"];

export type BookingDraft = {
  services: string[];
  date: string;
  time: string;
};

const initialBooking: BookingDraft = { services: [], date: "", time: "" };

function parseServiceParams(sp: URLSearchParams) {
  const single = sp.get("service");
  const multi = sp.get("services");

  const ids = [...(single ? [single] : []), ...(multi ? multi.split(",") : [])]
    .map((s) => s.trim())
    .filter(Boolean);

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

export default function BookingForm() {
  const searchParams = useSearchParams();

  const [step, setStep] = useState(1);
  const [booking, setBooking] = useState<BookingDraft>(initialBooking);

  // important: only auto-advance once
  const [autoAdvanced, setAutoAdvanced] = useState(false);

  useEffect(() => {
    const ids = parseServiceParams(searchParams);
    if (ids.length === 0) return;

    setBooking((b) => {
      if (b.services.length > 0) return b;
      return { ...b, services: ids };
    });

    // If arriving from a ServiceCard deep link, skip to Date & time.
    if (!autoAdvanced) {
      setStep(2);
      setAutoAdvanced(true);
    }
  }, [searchParams, autoAdvanced]);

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
                const services = has
                  ? b.services.filter((id) => id !== serviceId)
                  : [...b.services, serviceId];

                return { ...b, services };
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

      {/* Footer nav only for steps 1-2 */}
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
