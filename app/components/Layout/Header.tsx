"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Logo from "../../../common/Logo";

const desktopLink =
  "px-3 py-2 text-sm font-medium text-[var(--foreground)] hover:underline hover:underline-offset-4 transition";

const mobileLink =
  "block rounded-md px-3 py-3 text-base text-[var(--foreground)] hover:bg-[var(--color-light-gray)] transition";

export default function Header() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  const [open, setOpen] = React.useState(false);

  const navItems = [
    { href: "/servicesmenu", label: "SERVICES" },
    { href: "/#gallery", label: "GALLERY" },
    { href: "/contact", label: "CONTACT US" },
  ];

  return (
    <header
      className={[
        "sticky top-0 z-50 h-16 border-border bg-transparent",
        "backdrop-blur-md",
      ].join(" ")}
    >
      <nav className="flex min-w-full h-full max-w-6xl items-center justify-between px-3">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2 text-foreground"
          onClick={() => setOpen(false)}
        >
          <Logo width={40} height={40} />
          {isHomePage && (
            <p className="font-corinthia text-3xl leading-none tracking-wide text-foreground">
              Marta&apos;s&nbsp;Salon
            </p>
          )}
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={desktopLink}>
              {item.label}
            </Link>
          ))}

          <Link
            href="/book"
            className="ml-2 rounded-md bg-(--button-accent-bg) px-4 py-2 text-sm font-bold text-(--button-accent-fg)"
          >
            BOOK NOW
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center rounded-md p-2 text-foreground"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="relative block h-5 w-6">
            <span
              className={`absolute left-0 top-0 h-0.5 w-6 bg-foreground transition ${
                open ? "translate-y-2 rotate-45" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-2 h-0.5 w-6 bg-foreground transition ${
                open ? "opacity-0" : ""
              }`}
            />
            <span
              className={`absolute left-0 top-4 h-0.5 w-6 bg-foreground transition ${
                open ? "-translate-y-2 -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </nav>

      {/* Mobile dropdown */}
      <div
        className={`${
          open ? "block" : "hidden"
        } md:hidden border-t border-border bg-white/95`}
      >
        <div className="mx-auto max-w-6xl px-3 py-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={mobileLink}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}

          <Link
            href="/book"
            className="mt-2 block rounded-md bg-(--button-accent-bg) px-3 py-3 text-center text-base font-bold text-[var(--button-accent-fg)]"
            onClick={() => setOpen(false)}
          >
            BOOK NOW
          </Link>
        </div>
      </div>
    </header>
  );
}
