import Link from "next/link";
import type { ReactNode } from "react";
import { DashboardLogo } from "@/components/DashboardLogo";
import { PRODUCT_DISPLAY_NAME } from "@/constants/brand";

export default function GuidesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#07111f] text-slate-100 [&_a:focus-visible]:outline [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-cyan-200">
      <a href="#main-content" className="sr-only z-50 bg-cyan-100 p-3 text-slate-950 focus:not-sr-only focus:absolute">
        Skip to content
      </a>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-5 px-5 py-5 sm:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <DashboardLogo className="size-8" />
          {PRODUCT_DISPLAY_NAME}
        </Link>
        <Link href="/guides" className="text-sm text-cyan-200">Guides</Link>
      </header>
      <main id="main-content" tabIndex={-1}>{children}</main>
      <footer className="mx-auto flex max-w-6xl flex-wrap gap-6 px-5 py-10 text-sm text-slate-300 sm:px-8">
        <Link href="/">Product</Link>
        <Link href="/privacy-policy">Privacy</Link>
      </footer>
    </div>
  );
}
