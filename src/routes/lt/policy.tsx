import { createFileRoute } from "@tanstack/react-router";
import { SITE_ORIGIN } from "@/lib/i18n";
import { LT } from "@/lib/content/lt";
import { PolicyPage } from "@/pages/PolicyPage";

export const Route = createFileRoute("/lt/policy")({
  head: () => ({
    meta: [
      { title: LT.meta.policy.title },
      { name: "description", content: LT.meta.policy.description },
      { property: "og:title", content: LT.meta.policy.title },
      { property: "og:description", content: LT.meta.policy.description },
      { property: "og:locale", content: "lt_LT" },
    ],
    links: [
      { rel: "canonical", href: `${SITE_ORIGIN}/lt/policy/` },
      { rel: "alternate", hrefLang: "lt", href: `${SITE_ORIGIN}/lt/policy/` },
      { rel: "alternate", hrefLang: "en", href: `${SITE_ORIGIN}/policy/` },
      { rel: "alternate", hrefLang: "x-default", href: `${SITE_ORIGIN}/policy/` },
    ],
  }),
  component: PolicyPage,
});
