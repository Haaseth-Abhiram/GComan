import hubAr from '@/i18n/locales/hub-pages-ar.json';

/**
 * Product+geo hubs (/chemical-supplier/<slug>) whose /ar twin is indexable:
 * hub-pages-ar.json carries metaTitle + metaDescription for the slug — the
 * exact rule scripts/sync-ar-sitemap.mjs uses to put
 * /ar/chemical-supplier/<slug> in the sitemap. An Arabic page linking a hub
 * should use the /ar URL only for slugs in this set and the English URL
 * otherwise, so it never links a noindex /ar render. A hub that gains Arabic
 * meta later flips to its /ar URL everywhere automatically.
 */
export const AR_INDEXABLE_HUBS: ReadonlySet<string> = new Set(
  Object.entries(hubAr.hubPages as Record<string, { metaTitle?: string; metaDescription?: string }>)
    .filter(([, v]) => Boolean(v?.metaTitle && v?.metaDescription))
    .map(([slug]) => slug),
);

/** Href for a hub as linked from an Arabic page, plus whether it is the English page. */
export const arHubHref = (slug: string): { to: string; en: boolean } =>
  AR_INDEXABLE_HUBS.has(slug)
    ? { to: `/ar/chemical-supplier/${slug}`, en: false }
    : { to: `/chemical-supplier/${slug}`, en: true };
