import React, { useMemo, useState } from "react";

type Money = number;

type PriceBreakdown = {
  subtotal: Money;
  tax?: Money;
  fees?: Money;
  tip?: Money;
  dueNow: Money;
  dueLater: Money;
};

type DemoPaymentStatus = "idle" | "processing" | "success" | "error";

const money = (cents: Money) => `$${(cents / 100).toFixed(2)}`;

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-muted">{label}</span>
      <span className="text-foreground">{value}</span>
    </div>
  );
}

function Pill({
  active,
  children,
  onClick,
}: {
  active?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "rounded-full border px-3 py-1 text-xs transition",
        active
          ? "border-accent text-foreground"
          : "border-border text-foreground",
        "hover:bg-muted/20",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

export function PaymentSectionDemo({
  breakdown,
  receiptEmail,
  onPaymentAuthorized, // call this to unlock "Confirm booking"
}: {
  breakdown: PriceBreakdown;
  receiptEmail: string;
  onPaymentAuthorized: (token: string) => void;
}) {
  const [status, setStatus] = useState<DemoPaymentStatus>("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [tipMode, setTipMode] = useState<
    "none" | "10" | "15" | "20" | "custom"
  >("none");
  const [customTip, setCustomTip] = useState<string>("");

  const computedTip = useMemo(() => {
    if (tipMode === "none") return 0;
    if (tipMode === "custom") {
      const dollars = Number(customTip);
      return Number.isFinite(dollars)
        ? Math.max(0, Math.round(dollars * 100))
        : 0;
    }
    const pct = Number(tipMode) / 100;
    return Math.round(breakdown.subtotal * pct);
  }, [tipMode, customTip, breakdown.subtotal]);

  const total =
    breakdown.subtotal +
    (breakdown.tax ?? 0) +
    (breakdown.fees ?? 0) +
    computedTip;

  async function simulateAuthorize(outcome: "success" | "error") {
    setErrorMsg("");
    setStatus("processing");

    await new Promise((r) => setTimeout(r, 900));

    if (outcome === "error") {
      setStatus("error");
      setErrorMsg("Authorization failed (demo). Try again.");
      return;
    }

    setStatus("success");
    onPaymentAuthorized("demo_tok_" + Math.random().toString(16).slice(2));
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Amount summary */}
      <div className="rounded-xl border border-border p-3 m-0">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">Due today</p>
          <p className="text-sm font-semibold text-foreground">
            {money(breakdown.dueNow)}
          </p>
        </div>

        {breakdown.dueLater > 0 ? (
          <div className="mt-1 flex items-center justify-between">
            <p className="text-xs text-muted">Due at appointment</p>
            <p className="text-xs text-muted">{money(breakdown.dueLater)}</p>
          </div>
        ) : null}

        <div className="mt-3 border-t border-border pt-3 space-y-2">
          <Row label="Services" value={money(breakdown.subtotal)} />
          <Row
            label="Tax"
            value={
              typeof breakdown.tax === "number"
                ? money(breakdown.tax)
                : "Calculated at checkout"
            }
          />
          <Row
            label="Fees"
            value={
              typeof breakdown.fees === "number" ? money(breakdown.fees) : "—"
            }
          />
          <Row label="Tip" value={computedTip ? money(computedTip) : "—"} />

          <div className="pt-2 border-t border-border flex items-center justify-between">
            <p className="text-sm text-muted">Estimated total</p>
            <p className="text-sm font-semibold text-foreground">
              {money(total)}
            </p>
          </div>

          <p className="text-xs text-muted">
            Receipt sent to{" "}
            <span className="text-foreground">{receiptEmail}</span>.
          </p>
        </div>
      </div>

      {/* Tip */}
      <div className="rounded-xl border border-border p-3 m-0">
        <p className="text-sm font-semibold text-foreground">Tip</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <Pill active={tipMode === "none"} onClick={() => setTipMode("none")}>
            No tip
          </Pill>
          <Pill active={tipMode === "10"} onClick={() => setTipMode("10")}>
            10%
          </Pill>
          <Pill active={tipMode === "15"} onClick={() => setTipMode("15")}>
            15%
          </Pill>
          <Pill active={tipMode === "20"} onClick={() => setTipMode("20")}>
            20%
          </Pill>
          <Pill
            active={tipMode === "custom"}
            onClick={() => setTipMode("custom")}
          >
            Custom
          </Pill>
        </div>

        {tipMode === "custom" ? (
          <div className="mt-3">
            <label className="block text-xs text-muted mb-1">
              Custom tip (USD)
            </label>
            <input
              inputMode="decimal"
              value={customTip}
              onChange={(e) => setCustomTip(e.target.value)}
              placeholder="0.00"
              className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent/30"
            />
          </div>
        ) : null}
      </div>

      {/* Payment method (simulated) */}
      <div className="rounded-xl border border-border p-3 m-0">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-foreground">
            Payment method
          </p>
          <span className="text-xs text-muted">Demo</span>
        </div>

        <div className="mt-3 space-y-2">
          <div className="rounded-lg border border-border p-3">
            <p className="text-sm text-foreground">Visa •••• 4242</p>
            <p className="text-xs text-muted">Expires 12/29</p>
          </div>

          {status === "error" ? (
            <p className="text-xs text-red-500">{errorMsg}</p>
          ) : null}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => simulateAuthorize("success")}
              disabled={status === "processing" || status === "success"}
              className="flex-1 rounded-xl bg-accent/20 px-3 py-2 text-sm text-foreground disabled:opacity-50"
            >
              {status === "processing"
                ? "Authorizing…"
                : status === "success"
                ? "Authorized"
                : "Authorize payment"}
            </button>

            <button
              type="button"
              onClick={() => simulateAuthorize("error")}
              disabled={status === "processing" || status === "success"}
              className="rounded-xl border border-border px-3 py-2 text-sm text-foreground disabled:opacity-50"
            >
              Fail (demo)
            </button>
          </div>

          <p className="text-[11px] text-muted">
            Demo checkout. No real charges. No card data collected. Built to
            mirror Square tokenization + server-side charge.
          </p>
        </div>
      </div>

      {/* Policy */}
      <div className="rounded-xl border border-border p-3 m-0">
        <p className="text-sm font-semibold text-foreground">
          Cancellation policy
        </p>
        <p className="mt-2 text-xs text-muted">
          Cancellations within 24 hours may forfeit the deposit. No-shows may be
          charged a fee.
          <a className="text-blue-500 ml-1" href="/policy">
            Read full policy
          </a>
        </p>
      </div>
    </div>
  );
}
