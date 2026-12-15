import { createFileRoute } from "@tanstack/react-router";
import { SITE_ORIGIN } from "@/lib/i18n";
import { EN } from "@/lib/content/en";
import { PolicyPage } from "@/pages/PolicyPage";

export const Route = createFileRoute("/policy")({
  head: () => ({
    meta: [
      { title: EN.meta.policy.title },
      { name: "description", content: EN.meta.policy.description },
      { property: "og:title", content: EN.meta.policy.title },
      { property: "og:description", content: EN.meta.policy.description },
      { property: "og:locale", content: "en_GB" },
    ],
    links: [
      { rel: "canonical", href: `${SITE_ORIGIN}/policy/` },
      { rel: "alternate", hrefLang: "en", href: `${SITE_ORIGIN}/policy/` },
      { rel: "alternate", hrefLang: "lt", href: `${SITE_ORIGIN}/lt/policy/` },
      { rel: "alternate", hrefLang: "x-default", href: `${SITE_ORIGIN}/policy/` },
    ],
  }),
  component: PolicyPage,
});
