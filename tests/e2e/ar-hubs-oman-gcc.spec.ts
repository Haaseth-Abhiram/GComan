import { test, expect } from '@playwright/test';

// Arabic water treatment (GCC), oilfield and hydrochloric acid hubs
// (WaterTreatmentChemicalsGccAr.tsx, OilfieldChemicalsOmanAr.tsx,
// HydrochloricAcidOmanAr.tsx, PolyAluminiumChlorideOmanAr.tsx,
// LaboratoryChemicalsOmanAr.tsx, 2026-11-27): a full Arabic body, so each /ar
// render is indexable — self canonical, reciprocal hreflang, an Arabic H1 and
// an FAQPage schema that matches the visible Arabic FAQs one for one. The
// English hub keeps its English H1 and advertises the Arabic twin.
const HUBS = [
  { slug: 'water-treatment-chemicals-gcc', h1: 'مورد كيماويات معالجة المياه للإمارات والسعودية ودول الخليج', enH1: 'Water Treatment Chemicals Supplier for the UAE, Saudi Arabia and the GCC', term: 'معالجة المياه' },
  { slug: 'oilfield-chemicals-oman', h1: 'مورد كيماويات حقول النفط في عُمان', enH1: 'Oilfield Chemicals Supplier in Oman', term: 'حقول النفط' },
  { slug: 'hydrochloric-acid-oman', h1: 'مورد حمض الهيدروكلوريك في عُمان', enH1: 'Hydrochloric Acid Supplier in Oman', term: 'حمض الهيدروكلوريك' },
  { slug: 'poly-aluminium-chloride-oman', h1: 'مورد بولي كلوريد الألمنيوم (PAC) في عُمان', enH1: 'Poly Aluminium Chloride (PAC) Supplier in Oman', term: 'بولي كلوريد الألمنيوم' },
  { slug: 'laboratory-chemicals-oman', h1: 'مورد الكيماويات المخبرية في عُمان', enH1: 'Laboratory Chemicals Supplier in Oman', term: 'الكيماويات المخبرية' },
];

test.describe('Arabic Oman / GCC hubs', () => {
  for (const h of HUBS) {
    const enUrl = `https://gcoman.com/chemical-supplier/${h.slug}`;
    const arUrl = `https://gcoman.com/ar/chemical-supplier/${h.slug}`;

    test(`/ar ${h.slug}: indexable, self canonical, hreflang, Arabic H1, FAQ schema = visible FAQs`, async ({ page }) => {
      await page.goto(`/ar/chemical-supplier/${h.slug}`);
      await expect(page.locator('h1')).toHaveText(h.h1);
      await expect
        .poll(async () => page.locator('link[rel="canonical"]').last().getAttribute('href'))
        .toBe(arUrl);
      const robots = await page.locator('meta[name="robots"]').last().getAttribute('content');
      expect(robots ?? '').toMatch(/index, follow/);
      expect(robots ?? '').not.toContain('noindex');
      await expect(page.locator('link[rel="alternate"][hreflang="ar"]').last()).toHaveAttribute('href', arUrl);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]').last()).toHaveAttribute('href', enUrl);
      await expect(page).toHaveTitle(new RegExp(h.term));

      await expect
        .poll(async () => (await page.locator('script[type="application/ld+json"]').allTextContents()).join('\n'))
        .toContain('"FAQPage"');
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      const faqBlock = blocks.find((b) => b.includes('"FAQPage"') && b.includes(h.term)) ?? '';
      const questions: string[] = (JSON.parse(faqBlock).mainEntity ?? []).map((q: { name: string }) => q.name);
      expect(questions.length).toBeGreaterThan(0);
      const triggers = page.locator('main button[aria-controls][aria-expanded]');
      await expect(triggers).toHaveCount(questions.length);
      expect((await triggers.allTextContents()).map((t) => t.trim())).toEqual(questions);
    });

    test(`English ${h.slug} keeps its English H1 and points to the Arabic twin`, async ({ page }) => {
      await page.goto(`/chemical-supplier/${h.slug}`);
      await expect(page.locator('h1')).toHaveText(h.enH1);
      await expect
        .poll(async () => page.locator('link[rel="alternate"][hreflang="ar"]').last().getAttribute('href'))
        .toBe(arUrl);
      await expect(page.locator('link[rel="canonical"]').last()).toHaveAttribute('href', enUrl);
    });
  }
});
