import type { Metadata } from "next";
import { guideCover, guides } from "./guides/content";
import { MarketingLanding } from "@/components/landing/MarketingLanding";

const title = "Free Logistics Automation for Freight Brokers | Logistic Copilot";
const description =
  "Automate Outlook quote intake, carrier bids, and shipment updates. Run Logistic Copilot on your own infrastructure with no software license fee.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", title, description, url: "/" },
};

const featuredGuideSlugs = [
  "what-is-logistic-copilot-for-freight-brokers",
  "logistics-automation-for-freight-brokers",
];

export default function Home() {
  const featuredGuides = featuredGuideSlugs.flatMap((slug) => {
    const guide = guides.find((entry) => entry.slug === slug);
    return guide ? [{
      slug,
      title: guide.title,
      description: guide.description,
      cover: { src: guideCover.path(slug), width: guideCover.width, height: guideCover.height },
    }] : [];
  });

  return <MarketingLanding guides={featuredGuides} />;
}
