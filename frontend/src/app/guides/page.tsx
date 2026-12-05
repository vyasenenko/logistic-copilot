import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { guideCover, guides } from "./content";

const title = "Freight Guides | Logistic Copilot";
const description = "Practical answers on freight documents, shipment tracking, and daily dispatch operations.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/guides" },
  openGraph: { type: "website", title, description, url: "/guides" },
};

export default function GuidesPage() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-20 pt-14 sm:px-8 sm:pt-24">
      <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-7xl">Freight guides</h1>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
        {description}
      </p>
      <ul className="mt-12 grid gap-5 md:grid-cols-3">
        {guides.map((guide) => (
          <li key={guide.slug}>
            <Link href={`/guides/${guide.slug}`} className="block h-full overflow-hidden rounded-2xl bg-[#112033] hover:bg-[#172940]">
              <Image
                src={guideCover.path(guide.slug)}
                alt=""
                width={guideCover.width}
                height={guideCover.height}
                unoptimized
                className="h-auto w-full"
              />
              <div className="p-6">
                <h2 className="text-xl font-semibold text-white">{guide.title}</h2>
                <p className="mt-3 leading-relaxed text-slate-300">{guide.description}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
