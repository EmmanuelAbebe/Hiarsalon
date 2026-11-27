"use client";
import { useMemo, useState } from "react";
import { FaCalendar, FaClock, FaMapMarker } from "react-icons/fa";
import { PaymentSectionDemo } from "./PaymentForm";
import { ServiceDetailsSection, SelectedService } from "./ServiceDetialReview";
import { BookingDraft } from "./BookingForm";

type ReviewSection = {
  key: string;
  title: string;
  render: () => React.ReactNode;
};

import { findServiceById, Money } from "@/app/lib/servicesData"; // adjust path

type PriceBreakdown = {
  subtotal: Money;
  tax?: Money;
  fees?: Money;
  dueNow: Money;
  dueLater: Money;
};

function computeSubtotal(selected: SelectedService[]): Money {
  let sum = 0;

  for (const sel of selected) {
    const svc = findServiceById(sel.serviceId);
    if (!svc) continue;

    // base price choice
    let base = 0;
    if (sel.level && svc.levelPricing?.length) {
      base = svc.levelPricing.find((p) => p.level === sel.level)?.price ?? 0;
    } else {
      base = svc.priceFrom ?? 0; // for ranges, use "from" as estimate
    }

    // add-ons chosen on this selection
    const addOns = (sel.addOns ?? []).reduce((a, x) => a + (x.price ?? 0), 0);

    const qty = sel.quantity ?? 1;
    sum += (base + addOns) * qty;
  }

  return sum;
}

function computeDeposit(subtotal: Money): Money {
  // pick one rule and keep it consistent:
  // example: 30% deposit, min $20, max $100
  const pct = Math.round(subtotal * 0.3);
  const min = 2000;
  const max = 10000;
  return Math.min(max, Math.max(min, pct));
}

function computeBreakdown(selected: SelectedService[]): PriceBreakdown {
  const subtotal = computeSubtotal(selected);
  const dueNow = subtotal > 0 ? computeDeposit(subtotal) : 0;
  const dueLater = Math.max(0, subtotal - dueNow);

  return {
    subtotal,
    tax: undefined,
    fees: 0,
    dueNow,
    dueLater,
  };
}

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

function InfoRow({
  icon,
  label,
  value,
  secondary,
}: {
  icon?: React.ReactNode;
  label: string;
  value: React.ReactNode;
  secondary?: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-accent">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted">{label}</p>
        <div className="text-sm text-foreground">{value}</div>
        {secondary ? (
          <div className="mt-1 text-xs text-muted">{secondary}</div>
        ) : null}
      </div>
    </div>
  );
}

function ReviewItemCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="py-2">
      <p className="text-accent font-semibold border-b border-border">
        {title}
      </p>
      <div className="flex flex-col gap-4 p-2 py-5">{children}</div>
    </div>
  );
}

function isValidPhone(v: string) {
  const digits = v.replace(/\D/g, "");
  return digits.length == 10;
}

function formatDateLabel(yyyyMmDd: string) {
  if (!yyyyMmDd) return "";
  // yyyy-mm-dd -> local date label
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  if (!y || !m || !d) return yyyyMmDd;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatTimeLabel(hhMm: string) {
  if (!hhMm) return "";
  const [h, m] = hhMm.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhMm;
  const dt = new Date();
  dt.setHours(h, m, 0, 0);
  return dt.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function Review({
  booking,
  onEditServices,
  onEditDateTime,
}: {
  booking: BookingDraft;
  onEditServices?: () => void;
  onEditDateTime?: () => void;
}) {
  // Map ids -> SelectedService entries expected by ServiceDetailsSection
  // (Add-ons/levels live in step 1 later; for now just ids.)
  const selectedServices: SelectedService[] = useMemo(
    () => booking.services.map((serviceId: any) => ({ serviceId })),
    [booking.services]
  );

  const dateLabel = formatDateLabel(booking.date);
  const timeLabel = formatTimeLabel(booking.time);

  // Personal info state (still local to Review)
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  // Terms + payment token gating
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [paymentToken, setPaymentToken] = useState<string | null>(null);

  const personalInfoValid = useMemo(() => {
    return fullName.trim().length >= 2 && isValidPhone(phone);
  }, [fullName, phone]);

  const canConfirm = Boolean(
    personalInfoValid && termsAccepted && paymentToken
  );

  const sections: ReviewSection[] = [
    {
      key: "appointment",
      title: "Appointment Details",
      render: () => (
        <div className="space-y-4">
          <div className="flex items-center justify-end">
            {onEditDateTime ? (
              <button
                type="button"
                onClick={onEditDateTime}
                className="text-sm text-blue-500"
              >
                Edit
              </button>
            ) : null}
          </div>

          <InfoRow
            icon={<FaClock />}
            label="Time"
            value={timeLabel || "—"}
            secondary="America/New_York"
          />
          <InfoRow
            icon={<FaCalendar />}
            label="Date"
            value={dateLabel || "—"}
          />

          <InfoRow
            label="Location"
            value={
              <div className="space-y-1">
                <p>Salon Name</p>
                <p className="text-xs text-muted">
                  123 Main St, City, ST 00000
                </p>
                <a
                  className="text-blue-500 text-xs inline-flex gap-1 items-center"
                  href="https://maps.google.com"
                  target="_blank"
                  rel="noreferrer"
                >
                  <FaMapMarker className="text-foreground" />
                  Open in Maps
                </a>
              </div>
            }
            secondary="Parking: rear lot, enter via side door"
          />
        </div>
      ),
    },
    {
      key: "service",
      title: "Service Details",
      render: () => (
        <div className="space-y-3">
          <div className="flex items-center justify-end">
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

          <ServiceDetailsSection selected={selectedServices} />
        </div>
      ),
    },
    {
      key: "personal",
      title: "Personal Information",
      render: () => (
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">
              Full name
            </label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full border-b border-border bg-transparent p-2.5 text-sm text-foreground transition focus:outline-none focus:ring-2 focus:ring-accent/30 focus:rounded-2xl"
              placeholder=" "
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-foreground">
              Phone
            </label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              inputMode="tel"
              className="w-full border-b border-border bg-transparent p-2.5 text-sm text-foreground transition focus:outline-none focus:ring-2 focus:ring-accent/30 focus:rounded-2xl"
              placeholder=" "
            />
            {!isValidPhone(phone) && phone.length > 0 ? (
              <p className="mt-1 text-xs text-red-500">
                Enter a valid phone number.
              </p>
            ) : null}
          </div>
        </div>
      ),
    },
    {
      key: "payment",
      title: "Payment",
      render: () => (
        <PaymentSectionDemo
          breakdown={breakdown}
          receiptEmail="user@email.com"
          onPaymentAuthorized={(token) => setPaymentToken(token)}
        />
      ),
    },
  ];

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canConfirm) return;

    console.log("BOOKING_SUBMIT", {
      booking, // <-- includes services/date/time selected in earlier steps
      customer: { fullName, phone },
      paymentToken,
    });
  }

  const breakdown = useMemo(
    () => computeBreakdown(selectedServices),
    [selectedServices]
  );

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-10 justify-start pb-40"
    >
      <p className="text-xs text-muted text-center">
        Please review your appointment details before confirming.
      </p>

      {sections.map((s) => (
        <ReviewItemCard key={s.key} title={s.title}>
          {s.render()}
        </ReviewItemCard>
      ))}

      <label className="p-2 flex flex-row gap-2 items-start text-sm cursor-pointer select-none">
        <input
          type="checkbox"
          className="mt-1"
          checked={termsAccepted}
          onChange={(e) => setTermsAccepted(e.target.checked)}
        />
        <span>
          I agree to the{" "}
          <a className="text-blue-500" href="/terms">
            terms and service
          </a>{" "}
          and cancellation policy.
        </span>
      </label>

      <div className="sticky bottom-0 border-t border-border bg-background/90 backdrop-blur p-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-muted">Due today</p>
            <p className="text-sm font-semibold text-foreground">
              {money(breakdown.dueNow)}
            </p>
          </div>

          <button
            type="submit"
            disabled={!canConfirm}
            onClick={() => alert("Submittion successfull")}
            className="rounded-xl bg-accent/20 px-4 py-3 text-sm text-foreground disabled:opacity-40"
          >
            Confirm booking
          </button>
        </div>

        {!paymentToken ? (
          <p className="mt-2 text-xs text-muted">
            Authorize payment to enable confirmation.
          </p>
        ) : null}
      </div>
    </form>
  );
}
