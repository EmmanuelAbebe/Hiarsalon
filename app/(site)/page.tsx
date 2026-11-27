// "use client";

import Logo from "../../common/Logo";

export default function Home() {
  const baseSectionClass = "w-full h-96 relative overflow-auto";

  return (
    <div className="font-sans flex-1 flex flex-col">
      {/* Hero Section */}
      <section className="relative min-h-screen overflow-hidden bg-background">
        {/* Background logo */}
        <div className="absolute inset-0 z-0">
          <div className="absolute right-0 top-0 h-full w-full md:w-1/2">
            <Logo
              fill
              priority
              className="object-contain object-right opacity-60 pointer-events-none"
            />
          </div>

          {/* Readability overlay */}
          <div className="absolute inset-0 bg-white/50" />
        </div>

        {/* Content */}
        <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl items-center px-6">
          <div className="w-full md:w-1/2">
            {/* Brand name */}
            <p className="font-corinthia text-6xl md:text-8xl leading-none text-foreground">
              Marta&apos;s <span className="text-accent tracking-wide">Salon</span>
            </p>

            {/* Tagline */}
            <p className="mt-4 ps-3 max-w-md text-lg text-muted">
              Lasting quality. Consistent results. Client-first care.
            </p>

            {/* Trust indicators */}
            <div className="mt-6 flex flex-wrap gap-3 text-sm">
              <span className="rounded-md border border-border bg-white px-3 py-1 text-foreground">
                4.8★ client satisfaction
              </span>
              <span className="rounded-md border border-border bg-white px-3 py-1 text-foreground">
                100+ loyal clients
              </span>
              <span className="rounded-md border border-border bg-white px-3 py-1 text-foreground">
                5+ years experience
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Top Services */}
      <section className={baseSectionClass + " "}>
        <div className="pb-16 mb-5">Top Services</div>
      </section>

      {/* Gallery preview */}
      <section className={baseSectionClass} id="#gallery">
        <div className="pb-16 mb-5">Gallery preview</div>
      </section>

      {/* Avilability preview */}
      <section className={baseSectionClass}>
        <div className="pb-16 mb-5">Avilability preview</div>
      </section>

      {/* Location + Hours */}
      <section className={baseSectionClass}>
        <div className="pb-16 mb-5">Location + Hours</div>
      </section>

      {/* Testimonials */}
      <section className={baseSectionClass}>
        <div className="pb-16 mb-5">Testimonials</div>
      </section>

      {/* Policies */}
      <section className={baseSectionClass}>
        <div className="pb-16 mb-5">Policies</div>
      </section>
    </div>
  );
}
