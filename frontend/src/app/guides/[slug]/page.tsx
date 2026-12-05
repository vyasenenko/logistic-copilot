import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { absoluteUrl } from "@/constants/site";
import { guideCover, guides } from "../content";

type GuidePageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}

async function getGuide({ params }: GuidePageProps) {
  const { slug } = await params;
  const guide = guides.find((entry) => entry.slug === slug);
  if (!guide) notFound();
  return guide;
}

export async function generateMetadata(props: GuidePageProps): Promise<Metadata> {
  const guide = await getGuide(props);
  const title = `${guide.title} | Logistic Copilot`;
  const url = `/guides/${guide.slug}`;

  return {
    title,
    description: guide.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description: guide.description,
      url,
      images: [{
        url: guideCover.path(guide.slug),
        width: guideCover.width,
        height: guideCover.height,
        alt: guide.coverAlt,
      }],
    },
  };
}

export default async function GuidePage(props: GuidePageProps) {
  const guide = await getGuide(props);
  const relatedGuides = guides.filter((entry) => entry.slug !== guide.slug);
  const url = absoluteUrl(`/guides/${guide.slug}`);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.description,
        mainEntityOfPage: url,
        inLanguage: "en-US",
        image: absoluteUrl(guideCover.path(guide.slug)),
        publisher: { "@type": "Organization", name: "Logistic Copilot", url: absoluteUrl("/") },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Freight guides", item: absoluteUrl("/guides") },
          { "@type": "ListItem", position: 2, name: guide.title, item: url },
        ],
      },
    ],
  };

  return (
    <article className="mx-auto max-w-3xl px-5 pb-20 pt-12 sm:px-8 sm:pt-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <nav aria-label="Breadcrumb" className="mb-6 text-sm">
        <Link href="/guides" className="text-cyan-200 underline underline-offset-4">Freight guides</Link>
      </nav>
      <h1 className="text-pretty text-4xl font-semibold leading-tight tracking-tight text-white sm:text-6xl">{guide.title}</h1>
      <p className="mt-7 rounded-2xl bg-[#112033] p-5 text-lg leading-relaxed text-slate-100 sm:p-7">{guide.answer}</p>
      <Image
        src={guideCover.path(guide.slug)}
        alt={guide.coverAlt}
        width={guideCover.width}
        height={guideCover.height}
        unoptimized
        className="mt-8 h-auto w-full rounded-2xl"
      />
      {guide.sections.map((section) => (
        <section key={section.heading} className="mt-10">
          <h2 className="text-2xl font-semibold tracking-tight text-white">{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-4 leading-relaxed text-slate-300">{paragraph}</p>
          ))}
        </section>
      ))}
      <section className="mt-10">
        <h2 className="text-xl font-semibold text-white">Sources</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-cyan-200">
          {guide.sources.map((source) => (
            <li key={source.href}><a className="underline underline-offset-4" href={source.href}>{source.label}</a></li>
          ))}
        </ul>
      </section>
      {relatedGuides.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold text-white">Related guides</h2>
          <ul className="mt-3 space-y-3">
            {relatedGuides.map((entry) => (
              <li key={entry.slug}>
                <Link href={`/guides/${entry.slug}`} className="text-cyan-200 underline underline-offset-4">{entry.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <Link href="/#preview" className="mt-10 inline-flex rounded-full bg-cyan-200 px-5 py-3 font-semibold text-slate-950">
        Explore Logistic Copilot
      </Link>
    </article>
  );
}
