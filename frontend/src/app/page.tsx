import type { Metadata } from "next";
import { guides } from "./guides/content";
import { MarketingLanding } from "@/components/landing/MarketingLanding";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: "Logistic Copilot | AI Logistics Workflow",
  description:
    "Outlook-first AI workflow for brokers and dispatch — quote intake, bids, documents, TMS handoff, and operator control.",
};

export default function Home() {
  const featuredGuides = guides.slice(0, 3).map(({ slug, title, description }) => ({ slug, title, description }));
  return <MarketingLanding guides={featuredGuides} />;
}
