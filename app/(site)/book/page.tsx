import { Suspense } from "react";
import BookingForm from "@/app/components/Booking/BookingForm";

export default function Page() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <header className="mb-8 text-center">
          <p className="font-corinthia text-5xl leading-none text-foreground">
            Marta&apos;s Salon
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            Book an appointment
          </h1>
          <p className="mt-2 text-sm text-muted">
            Choose services, pick a time, confirm details.
          </p>
        </header>

        {/* BookingForm reads useSearchParams(), which needs a Suspense
            boundary for the page to prerender. */}
        <Suspense>
          <BookingForm />
        </Suspense>
      </div>
    </div>
  );
}
