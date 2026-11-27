import type { ReactNode } from "react";
import Header from "../components/Layout/Header"; // adjust path if needed

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col container mx-auto">
      <Header />
      <main className="flex-1">{children}</main>
      {/* <Footer /> */}
    </div>
  );
}
