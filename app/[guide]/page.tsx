import type { Metadata } from "next";
import GuidesMenu from "@/app/components/GuidesMenu";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import ScrollAnimations from "../components/ScrollAnimations";
import MobileMenu from "../components/MobileMenu";
import { GUIDES, GUIDE_BY_SLUG, type Guide, type GuideBlock } from "../lib/guides-data";
import { SITE_URL } from "../lib/site";

// Only the slugs from the content blueprint exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ guide: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ guide: string }> }): Promise<Metadata> {
  const { guide } = await params;
  const g = GUIDE_BY_SLUG.get(guide);
  if (!g) return {};
  const url = `${SITE_URL}/${g.slug}`;
  return {
    title: { absolute: g.metaTitle },
    description: g.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: g.metaTitle,
      description: g.metaDescription,
      url,
      type: "article",
      images: [{ url: `${SITE_URL}${g.heroImage}`, width: 1600, height: 900, alt: g.heroAlt }],
    },
  };
}

const PILLAR = "morocco-visa-uk";
const TOPIC_GUIDES = GUIDES.filter((g) => g.kind === "guide");
const CITY_GUIDES = GUIDES.filter((g) => g.kind === "city");

// Phrases in the copy that should link to another guide.
const INLINE_LINKS: { re: RegExp; href: string }[] = [
  { re: /Morocco eVisa UK (?:online hub|service|hub)/, href: "/morocco-evisa-uk" },
  { re: /main Morocco Visa from (?:the )?UK (?:page|hub|guide)/, href: `/${PILLAR}` },
  { re: /Morocco Visa for UK Residents & BRP Holders/, href: "/morocco-visa-uk-residents-brp" },
];

function linkify(text: string, self: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  let rest = text;
  let i = 0;
  while (rest) {
    let best: { idx: number; len: number; href: string } | null = null;
    for (const l of INLINE_LINKS) {
      if (l.href === `/${self}`) continue;
      const m = l.re.exec(rest);
      if (m && (!best || m.index < best.idx)) best = { idx: m.index, len: m[0].length, href: l.href };
    }
    if (!best) {
      out.push(rest);
      break;
    }
    if (best.idx > 0) out.push(rest.slice(0, best.idx));
    out.push(
      <a key={`${keyBase}-${i++}`} href={best.href} className="font-semibold text-brand-red underline decoration-brand-red/30 underline-offset-4 transition hover:decoration-brand-red">
        {rest.slice(best.idx, best.idx + best.len)}
      </a>,
    );
    rest = rest.slice(best.idx + best.len);
  }
  return out;
}

/** "Label: rest of sentence" → bold label + text. */
function RichText({ text, self, k }: { text: string; self: string; k: string }) {
  const m = /^([^:]{2,70}):\s+(.+)$/.exec(text);
  if (m && !/https?$/.test(m[1])) {
    return (
      <>
        <strong className="font-semibold text-gray-900">{m[1]}:</strong> {linkify(m[2], self, k)}
      </>
    );
  }
  return <>{linkify(text, self, k)}</>;
}

const Tick = () => (
  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-red/10 text-brand-red">
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M5 12l5 5L20 7" />
    </svg>
  </span>
);

function Block({ block, heading, self, k }: { block: GuideBlock; heading: string; self: string; k: string }) {
  const isTimes = /processing/i.test(heading);
  switch (block.type) {
    case "p":
      return (
        <p className="text-[15.5px] leading-[1.8] text-gray-600">
          <RichText text={block.text} self={self} k={k} />
        </p>
      );
    case "ul":
      if (isTimes) {
        return (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {block.items.map((it, i) => {
              const m = /^([^:]{2,70}):\s+(.+)$/.exec(it);
              return (
                <li key={i} className="rounded-2xl border border-[#F2E8D5] bg-[#FFFAEF] p-5">
                  <span className="block text-[11px] font-bold uppercase tracking-widest text-brand-red">{m ? m[1] : "Processing"}</span>
                  <span className="mt-2 block text-[15px] leading-relaxed text-gray-700">{m ? m[2] : it}</span>
                </li>
              );
            })}
          </ul>
        );
      }
      return (
        <ul className={`grid gap-x-8 gap-y-4 ${block.items.length > 3 ? "md:grid-cols-2" : ""}`}>
          {block.items.map((it, i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-gray-600">
              <Tick />
              <span>
                <RichText text={it} self={self} k={`${k}-${i}`} />
              </span>
            </li>
          ))}
        </ul>
      );
    case "ol":
      if (block.items.length >= 3) {
        return (
          <ol className="grid gap-4 sm:grid-cols-2">
            {block.items.map((it, i) => (
              <li key={i} className="relative overflow-hidden rounded-2xl border border-gray-100 bg-[#F9F9F7] p-6">
                <span className="font-playfair text-[44px] leading-none text-brand-red/20" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="mt-3 text-[15px] leading-relaxed text-gray-600">
                  <RichText text={it} self={self} k={`${k}-${i}`} />
                </p>
              </li>
            ))}
          </ol>
        );
      }
      return (
        <ol className="space-y-4">
          {block.items.map((it, i) => (
            <li key={i} className="flex gap-4 text-[15px] leading-relaxed text-gray-600">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-red text-[13px] font-bold text-white">{i + 1}</span>
              <span>
                <RichText text={it} self={self} k={`${k}-${i}`} />
              </span>
            </li>
          ))}
        </ol>
      );
    case "links":
      return (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {block.items.map((l) => {
            const target = GUIDE_BY_SLUG.get(l.href.slice(1));
            return (
              <li key={l.href}>
                <a href={l.href} className="group flex items-center gap-3 rounded-2xl border border-gray-100 bg-white p-3 pr-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-red/30 hover:shadow-md">
                  {target && (
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl">
                      <Image src={target.sideImage} alt="" fill sizes="48px" className="object-cover transition duration-500 group-hover:scale-110" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1 text-[14.5px] font-semibold text-gray-800 group-hover:text-brand-red">{target?.shortTitle ?? l.label}</span>
                  <span className="text-brand-red transition group-hover:translate-x-1" aria-hidden>&rarr;</span>
                </a>
              </li>
            );
          })}
        </ul>
      );
  }
}

function relatedFor(g: Guide): Guide[] {
  const pillar = GUIDE_BY_SLUG.get(PILLAR)!;
  if (g.kind === "pillar") return TOPIC_GUIDES;
  if (g.kind === "guide") return [pillar, ...TOPIC_GUIDES.filter((t) => t.slug !== g.slug)];
  return [pillar, GUIDE_BY_SLUG.get("morocco-evisa-uk")!, GUIDE_BY_SLUG.get("morocco-visa-uk-residents-brp")!];
}

export default async function GuidePage({ params }: { params: Promise<{ guide: string }> }) {
  const { guide } = await params;
  const g = GUIDE_BY_SLUG.get(guide);
  if (!g) notFound();

  const eyebrow = g.kind === "pillar" ? "Morocco Visa from the UK" : g.kind === "city" ? `Serving ${g.city} & nearby` : "Morocco Visa Guide";
  const related = relatedFor(g);
  const otherCities = CITY_GUIDES.filter((c) => c.slug !== g.slug);

  const crumbs = [
    { name: "Home", href: "/" },
    ...(g.kind === "pillar" ? [] : [{ name: "Morocco Visa UK", href: `/${PILLAR}` }]),
    { name: g.shortTitle, href: `/${g.slug}` },
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${SITE_URL}${c.href === "/" ? "" : c.href}` })),
    },
    ...(g.faqs.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: g.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ]
      : []),
  ];

  return (
    <div className="relative min-h-screen flex flex-col bg-[#F9F9F7]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* Hero banner */}
      <section className="relative w-full overflow-hidden text-white rounded-b-[3rem] md:rounded-b-[4rem] shadow-2xl">
        <div className="absolute inset-0 z-0">
          <Image src={g.heroImage} alt={g.heroAlt} fill sizes="100vw" priority className="object-cover" />
          <div className="absolute inset-0 bg-[#5E1A1A]/40 mix-blend-multiply"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/25 to-black/65"></div>
        </div>

        <div className="relative z-10 mx-auto max-w-[1400px] px-6 md:px-12 pt-8 pb-36 md:pb-44">
          <header className="flex items-center justify-between">
            <a href="/">
              <Image src="/images/footer-logo.webp" alt="Morocco Visa Service" width={200} height={60} priority />
            </a>
            <div className="hidden lg:flex items-center bg-white/20 backdrop-blur-lg border border-white/30 rounded-full p-1.5 pl-5 xl:pl-8 shadow-sm">
              <nav className="flex items-center space-x-4 xl:space-x-6 font-bold text-[13.5px] xl:text-[14.5px] text-white mr-3 xl:mr-6 whitespace-nowrap">
                <a href="/" className="hover:text-[#E5B3B3] transition">Home</a>
                <a href="/about" className="hover:text-[#E5B3B3] transition">About Us</a>
                <a href="/services" className="hover:text-[#E5B3B3] transition">Services</a>
                <a href="/how-it-works" className="hover:text-[#E5B3B3] transition">How It Works</a>
                <GuidesMenu hoverClass="hover:text-[#E5B3B3]" />
                <a href="/faq" className="hover:text-[#E5B3B3] transition">FAQs</a>
                <a href="/track" className="hover:text-[#E5B3B3] transition">Track</a>
              </nav>
              <div className="flex items-center gap-2">
                <a href="/contact" className="text-white font-bold text-[13px] px-2 hover:text-[#E5B3B3] transition">Contact Us</a>
                <a href="/apply" className="bg-white text-brand-red px-5 py-2.5 rounded-full font-bold text-[13px] hover:bg-gray-50 transition inline-flex items-center gap-2">
                  Apply for Visa <span className="text-lg leading-none">&rarr;</span>
                </a>
              </div>
            </div>
            <div className="lg:hidden"><MobileMenu active={`/${g.slug}`} /></div>
          </header>

          <nav aria-label="Breadcrumb" className="mt-12 md:mt-16">
            <ol className="flex flex-wrap items-center gap-2 text-[12.5px] font-semibold text-white/70">
              {crumbs.map((c, i) => (
                <li key={c.href} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden>/</span>}
                  {i === crumbs.length - 1 ? <span className="text-white" aria-current="page">{c.name}</span> : <a href={c.href} className="hover:text-white transition">{c.name}</a>}
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-6 max-w-4xl">
            <p data-anim="fade-up" className="text-[#FFD7A8] font-bold text-[11px] tracking-[0.3em] uppercase mb-5">{eyebrow}</p>
            <h1 data-anim="fade-up" className="font-playfair text-[38px] sm:text-[48px] md:text-[64px] leading-[1.05] tracking-tight [text-shadow:0_2px_24px_rgba(0,0,0,0.45)]">
              {g.h1}
            </h1>
            <div data-anim="fade-up" className="mt-8 flex flex-wrap gap-3">
              <a href="/apply" className="rounded-full bg-white px-7 py-3.5 text-sm font-bold text-brand-red shadow-lg transition hover:bg-gray-50">Start Your Application &rarr;</a>
              <a href="tel:+442036339033" className="rounded-full border border-white/50 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20">Talk to Us</a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-2 text-[12.5px] font-semibold text-white/90">
              {["100% online for eligible applicants", "Every document checked by a person", "Standard £120 · Urgent £180"].map((t) => (
                <li key={t} className="rounded-full border border-white/25 bg-black/20 px-4 py-1.5 backdrop-blur">{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Intro card overlapping the banner */}
      <section className="relative z-20 w-full px-4 md:px-8 -mt-24 md:-mt-28">
        <div data-anim="fade-up" className="mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] border border-gray-100 bg-white shadow-[0_30px_80px_rgb(0,0,0,0.12)] md:grid-cols-[3fr_2fr]">
          <div className="space-y-5 p-6 sm:p-10">
            {g.intro.map((p, i) => (
              <p key={i} className={i === 0 ? "font-playfair text-[20px] sm:text-[23px] leading-[1.5] text-gray-900" : "text-[15.5px] leading-[1.8] text-gray-600"}>
                <RichText text={p} self={g.slug} k={`intro-${i}`} />
              </p>
            ))}
          </div>
          <div className="relative min-h-[260px] md:min-h-full">
            <Image src={g.sideImage} alt={g.sideAlt} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
            <span className="absolute bottom-4 left-4 rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">{g.sideAlt}</span>
          </div>
        </div>
      </section>

      {/* Main content + sidebar */}
      <section className="w-full px-4 md:px-8 py-16 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6 min-w-0">
            {g.sections.map((s, si) => (
              <article key={si} data-anim="fade-up" className="rounded-[2rem] border border-gray-100 bg-white p-6 sm:p-10 shadow-[0_10px_40px_rgb(0,0,0,0.04)]">
                <div className="mb-6 flex items-start gap-4">
                  <span className="mt-1 hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-red text-[13px] font-bold text-white sm:flex">{String(si + 1).padStart(2, "0")}</span>
                  <h2 className="font-playfair text-[26px] sm:text-[32px] leading-tight text-gray-900">{s.heading}</h2>
                </div>
                <div className="space-y-5">
                  {s.blocks.map((b, bi) => (
                    <Block key={bi} block={b} heading={s.heading} self={g.slug} k={`s${si}-b${bi}`} />
                  ))}
                </div>
              </article>
            ))}

            {g.faqs.length > 0 && (
              <article data-anim="fade-up" className="rounded-[2rem] border border-gray-100 bg-white p-6 sm:p-10 shadow-[0_10px_40px_rgb(0,0,0,0.04)]">
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-brand-red">FAQs</p>
                <h2 className="mt-2 font-playfair text-[26px] sm:text-[32px] leading-tight text-gray-900">Frequently Asked Questions</h2>
                <div className="mt-6 divide-y divide-gray-100 border-y border-gray-100">
                  {g.faqs.map((f, i) => (
                    <details key={i} className="group py-5" open={i === 0}>
                      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[16px] font-semibold text-gray-900 [&::-webkit-details-marker]:hidden">
                        {f.q}
                        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gray-200 text-brand-red transition group-open:rotate-45 group-open:bg-brand-red group-open:text-white" aria-hidden>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                        </span>
                      </summary>
                      <p className="mt-3 pr-10 text-[15px] leading-[1.8] text-gray-600">{linkify(f.a, g.slug, `faq-${i}`)}</p>
                    </details>
                  ))}
                </div>
              </article>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-8 lg:self-start">
            <div className="overflow-hidden rounded-[2rem] bg-[#5E1A1A] text-white shadow-xl">
              <div className="p-7">
                <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#E5B3B3]">Our service fee</p>
                <h3 className="mt-2 font-playfair text-[26px] leading-tight">Apply with expert help</h3>
                <ul className="mt-5 space-y-3">
                  <li className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                    <span>
                      <span className="block text-[14px] font-bold">Standard</span>
                      <span className="block text-[12px] text-white/70">3–5 working days</span>
                    </span>
                    <span className="font-playfair text-[24px]">£120</span>
                  </li>
                  <li className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                    <span>
                      <span className="block text-[14px] font-bold">Urgent</span>
                      <span className="block text-[12px] text-white/70">Next working day</span>
                    </span>
                    <span className="font-playfair text-[24px]">£180</span>
                  </li>
                </ul>
                <p className="mt-3 text-[12px] text-white/60">Per applicant.</p>
                <a href="/apply" className="mt-5 block rounded-full bg-white py-3.5 text-center text-sm font-bold text-brand-red transition hover:bg-gray-100">Start Your Application &rarr;</a>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <a href="https://wa.me/447568487777" target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/30 py-2.5 text-center text-[13px] font-bold transition hover:bg-white/10">WhatsApp</a>
                  <a href="tel:+442036339033" className="rounded-full border border-white/30 py-2.5 text-center text-[13px] font-bold transition hover:bg-white/10">Call us</a>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-gray-100 bg-white p-6 shadow-[0_10px_40px_rgb(0,0,0,0.04)]">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-gray-500">Related guides</h3>
              <ul className="mt-4 space-y-2">
                {related.map((r) => (
                  <li key={r.slug}>
                    <a href={`/${r.slug}`} className="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-[#F9F9F7]">
                      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg">
                        <Image src={r.sideImage} alt="" fill sizes="44px" className="object-cover transition duration-500 group-hover:scale-110" />
                      </span>
                      <span className="text-[14px] font-semibold text-gray-800 group-hover:text-brand-red">{r.shortTitle}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* City links */}
      {g.kind !== "pillar" && (
        <section className="w-full px-4 md:px-8 pb-20">
          <div data-anim="fade-up" className="mx-auto max-w-6xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-brand-red">Across the UK</p>
            <h2 className="mt-2 font-playfair text-[30px] sm:text-[38px] leading-tight text-gray-900">We help travellers in every UK city</h2>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {otherCities.map((c) => (
                <a key={c.slug} href={`/${c.slug}`} className="group relative h-28 overflow-hidden rounded-2xl">
                  <Image src={c.sideImage} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition duration-700 group-hover:scale-110" />
                  <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent transition group-hover:from-[#5E1A1A]/85" />
                  <span className="absolute bottom-3 left-4 text-[15px] font-bold text-white">{c.city}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Closing CTA */}
      <section className="w-full px-4 md:px-8 pb-24">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] text-white">
          <Image src={g.heroImage} alt="" fill sizes="(min-width: 1152px) 1152px, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#5E1A1A]/95 via-[#5E1A1A]/80 to-[#5E1A1A]/40" />
          <div className="relative flex flex-col items-start justify-between gap-6 p-8 sm:p-12 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="font-playfair text-[30px] sm:text-[38px] leading-tight">Ready to sort your Morocco visa?</h2>
              <p className="mt-3 text-[15px] text-white/80">Upload your documents online. We check every file before anything is submitted.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a href="/apply" className="rounded-full bg-white px-7 py-3.5 text-sm font-bold text-brand-red transition hover:bg-gray-100">Apply Now &rarr;</a>
              <a href="/contact" className="rounded-full border border-white/50 px-7 py-3.5 text-sm font-bold text-white transition hover:bg-white/10">Contact Us</a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer data-anim-section="footer" className="relative w-full overflow-hidden text-white mt-0 z-30 rounded-t-[4rem] md:rounded-t-[6rem]">
        <div className="absolute inset-0 z-0">
          <Image src="/images/footer-bg.webp" alt="" fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent"></div>
        </div>
        <div className="relative z-10 max-w-[1200px] mx-auto px-6 md:px-12 pt-32 pb-10 flex flex-col">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
            <div className="col-span-1 md:col-span-4 flex flex-col">
              <div className="relative h-[80px] w-[260px] mb-6">
                <Image src="/images/footer-logo.webp" alt="Morocco Visa Service" fill className="object-contain object-left" />
              </div>
              <p className="text-white/70 text-[14px] leading-relaxed max-w-[320px]">
                Professional Morocco visa assistance for UK travellers. Clear guidance, careful document support and responsive communication.
              </p>
            </div>
            <div className="col-span-1 md:col-span-2 flex flex-col">
              <h4 className="text-white font-bold text-[11px] tracking-[0.15em] uppercase mb-6">Quick Links</h4>
              <ul className="flex flex-col gap-4">
                <li><a href="/" className="text-white/70 hover:text-white text-[14px] transition">Home</a></li>
                <li><a href="/how-it-works" className="text-white/70 hover:text-white text-[14px] transition">How It Works</a></li>
                <li><a href="/faq" className="text-white/70 hover:text-white text-[14px] transition">FAQs</a></li>
                <li><a href="/contact" className="text-white/70 hover:text-white text-[14px] transition">Contact</a></li>
              </ul>
            </div>
            <div className="col-span-1 md:col-span-3 flex flex-col">
              <h4 className="text-white font-bold text-[11px] tracking-[0.15em] uppercase mb-6">Visa Guides</h4>
              <ul className="flex flex-col gap-4">
                {[GUIDE_BY_SLUG.get(PILLAR)!, ...TOPIC_GUIDES].map((t) => (
                  <li key={t.slug}><a href={`/${t.slug}`} className="text-white/70 hover:text-white text-[14px] transition">{t.shortTitle}</a></li>
                ))}
              </ul>
            </div>
            <div className="col-span-1 md:col-span-3 flex flex-col">
              <h4 className="text-white font-bold text-[11px] tracking-[0.15em] uppercase mb-6">Contact</h4>
              <ul className="flex flex-col gap-4 text-[14px] text-white/70">
                <li><a href="mailto:services@moroccovisaservice.com" className="hover:text-white transition break-all">services@moroccovisaservice.com</a></li>
                <li><a href="tel:+442036339033" className="hover:text-white transition">+44 20 3633 9033</a></li>
                <li>London, United Kingdom</li>
                <li>Open 24/7, 365 days a year</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/20 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-white/50 text-[13px]">Designed & Developed with ❤️ by <a href="https://thesocialnexus.co.uk/" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-white">TSN</a>{" "}&copy; 2026 Morocco Visa Service. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <ScrollAnimations />
    </div>
  );
}
