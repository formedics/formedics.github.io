import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { CookieConsent } from "@/components/site/CookieConsent";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/site/Reveal";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { useLocale } from "@/lib/i18n";
import { CATEGORIES, PRODUCT_AREAS, type Category, type Partner, img, partnerCategories } from "@/lib/site";

export type ProductsSearch = { category?: Category };

const isCategory = (v: unknown): v is Category => typeof v === "string" && (CATEGORIES as readonly string[]).includes(v);

/** Shared by /products and /lt/products: the category filter lives in the URL. */
export const validateProductsSearch = (search: Record<string, unknown>): ProductsSearch => (isCategory(search["category"]) ? { category: search["category"] } : {});

type Filter = "All" | Category;

// The static HTML is prerendered without a category, so while that HTML is being hydrated the
// filter must stay "All"; once hydrated (and on every client-side navigation) the URL filter applies.
const subscribeNoop = () => () => {};
const useHydrated = () => useSyncExternalStore(subscribeNoop, () => true, () => false);

/** A manufacturer's card; without a website it is the same card with nothing to click but its categories. */
function PartnerCard({ partner: p, filter, onCategory }: { partner: Partner; filter: Filter; onCategory: (c: Category) => void }) {
  const { t } = useLocale();
  const heading = (
    <>
      <div className="flex h-28 items-center justify-center rounded-2xl bg-white p-4">
        <img src={img(p.logo)} alt={`${p.name} logo`} loading="lazy" className="max-h-20 max-w-full object-contain transition-transform duration-500 group-hover:scale-105" />
      </div>
      <h3 className="font-display mt-5 text-lg font-semibold">{p.name}</h3>
    </>
  );
  return (
    <li className="group flex h-full flex-col rounded-3xl border bg-card p-6 transition-all hover:-translate-y-1.5 hover:shadow-glow">
      {p.url ? (
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="block rounded-2xl outline-offset-4">
          {heading}
        </a>
      ) : (
        heading
      )}
      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={t.products.partnerCategories(p.name)}>
        {partnerCategories(p.name).map((c) => (
          <li key={c}>
            <button
              type="button"
              onClick={() => onCategory(c)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${c === filter ? "bg-teal/20 text-primary" : "bg-muted text-muted-foreground hover:bg-teal/15 hover:text-primary"}`}
            >
              {t.products.categories[c]}
            </button>
          </li>
        ))}
      </ul>
      {p.url && (
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-auto w-fit pt-5 text-sm font-semibold text-muted-foreground transition group-hover:text-primary hover:text-primary">
          {t.products.visit}
        </a>
      )}
    </li>
  );
}

export function ProductsPage() {
  const { t, path } = useLocale();
  const rawSearch = useSearch({ strict: false }) as Record<string, unknown>;
  const category = useHydrated() ? validateProductsSearch(rawSearch).category : undefined;
  const navigate = useNavigate();
  const filter: Filter = category ?? "All";
  const results = useRef<HTMLDivElement>(null);
  const picked = useRef(false);
  const setFilter = (f: Filter) => {
    if (f === filter) return;
    picked.current = true;
    void navigate({ to: path("/products/"), search: f === "All" ? {} : { category: f }, replace: true, resetScroll: false });
  };
  const label = (f: Filter) => (f === "All" ? t.products.all : t.products.categories[f]);

  // keep the active chip visible in the scrollable row
  const chips = useRef<HTMLDivElement>(null);
  useEffect(() => {
    chips.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
  }, [filter]);

  // picked from further down the page: go back to the top of the results, which may now be much shorter
  useEffect(() => {
    const el = results.current;
    if (!picked.current || !el) return;
    picked.current = false;
    if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start", behavior: "instant" });
  }, [filter]);

  const areas = filter === "All" ? PRODUCT_AREAS : PRODUCT_AREAS.filter((a) => a.category === filter);
  const filters: Filter[] = ["All", ...CATEGORIES];

  return (
    <main className="font-sans">
      <SiteHeader />
      <PageHero eyebrow={t.nav.products} title={t.products.title}>
        <p>{t.products.pageIntro}</p>
      </PageHero>

      <section className="pb-32">
        <div ref={results} className="mx-auto max-w-7xl scroll-mt-[4.75rem] px-6">
          {/* category filter, pinned under the header: a scrollable row on small screens, wrapped rows on desktop */}
          <div className="sticky top-[4.75rem] z-30 -mx-6 bg-background/85 px-6 py-4 backdrop-blur-xl">
            <div ref={chips} className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] lg:flex-wrap lg:overflow-visible" aria-label={t.products.categoriesAria}>
              {filters.map((f) => {
                const active = f === filter;
                return (
                  <button
                    key={f}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(f)}
                    className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                      active ? "bg-gradient-brand border-transparent text-primary-foreground shadow-glow" : "border-border bg-card text-foreground hover:border-primary hover:text-primary"
                    }`}
                  >
                    {label(f)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* one block per category, in the client's order; a partner appears in each of its categories */}
          {areas.map((area) => (
            <motion.section key={area.category} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="mt-10 first-of-type:mt-6">
              <h2 className="font-display text-2xl font-bold md:text-3xl">{t.products.categories[area.category]}</h2>
              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {area.partners.map((p) => (
                  <PartnerCard key={p.name} partner={p} filter={filter} onCategory={setFilter} />
                ))}
              </ul>
            </motion.section>
          ))}
        </div>

        <div className="mx-auto mt-28 max-w-4xl px-6 text-center">
          <Reveal>
            <h2 className="font-display text-3xl font-bold md:text-5xl">
              {t.products.statementBefore} <span className="text-gradient">{t.products.statementHighlight}</span> {t.products.statementAfter}
            </h2>
            <p className="mt-8 text-lg leading-relaxed text-muted-foreground">{t.products.statementText}</p>
            <Link to={path("/contacts/")} className="bg-gradient-brand shadow-glow mt-10 inline-block rounded-full px-8 py-4 font-semibold text-primary-foreground transition hover:scale-105">
              {t.products.contact}
            </Link>
          </Reveal>
        </div>
      </section>
      <SiteFooter />
      <CookieConsent />
    </main>
  );
}
