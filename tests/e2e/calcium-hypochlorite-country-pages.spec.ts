import { test, expect } from '@playwright/test';

// Calcium hypochlorite country pages (CalciumHypochloriteCountry.tsx). Pins,
// for the two markets with repeat invoices: a country-named title and H1, a
// self canonical, its own FAQ, and the links in from the pool-chlorine hub and
// the country location page — a country page nothing links to ships orphaned.
const PAGES = [
  { slug: 'uae', h1: 'Calcium Hypochlorite Supplier in the UAE', faq: 'Do you supply calcium hypochlorite in 45 kg drums to UAE distributors?', location: '/chemicals/uae' },
  { slug: 'bahrain', h1: 'Calcium Hypochlorite Supplier in Bahrain', faq: 'Which chlorine do Bahrain hotel pools use: calcium hypochlorite or TCCA tablets?', location: '/chemicals/bahrain' },
];

test.describe('Calcium hypochlorite country pages', () => {
  for (const p of PAGES) {
    test(`${p.slug}: title, H1, canonical and FAQ`, async ({ page }) => {
      const path = `/chemical-supplier/calcium-hypochlorite-${p.slug}`;
      await page.goto(path);
      await expect(page.locator('h1')).toHaveText(p.h1);
      await expect(page).toHaveTitle(/^Calcium Hypochlorite Supplier /);
      const canonical = await page.locator('head link[rel="canonical"]').first().getAttribute('href');
      expect(canonical).toBe(`https://gcoman.com${path}`);
      await expect(page.getByText(p.faq).first()).toBeVisible();
    });

    test(`${p.slug}: linked from its location page and the pool-chlorine hub`, async ({ page }) => {
      for (const from of [p.location, '/chemical-supplier/pool-chlorine-gcc']) {
        await page.goto(from);
        await expect(page.locator(`a[href="/chemical-supplier/calcium-hypochlorite-${p.slug}"]`).first()).toHaveCount(1);
      }
    });
  }
});

// Arabic country pages (CalciumHypochloriteCountryAr.tsx, 2026-11-27): a full
// Arabic body, so the /ar render is indexable — self canonical, reciprocal
// hreflang, and an FAQPage schema that matches the visible Arabic FAQs one for one.
const AR_PAGES = [
  { slug: 'uae', h1: 'مورد هيبوكلوريت الكالسيوم في الإمارات', enH1: 'Calcium Hypochlorite Supplier in the UAE' },
  { slug: 'bahrain', h1: 'مورد هيبوكلوريت الكالسيوم في البحرين', enH1: 'Calcium Hypochlorite Supplier in Bahrain' },
];

test.describe('Calcium hypochlorite country pages — Arabic', () => {
  for (const p of AR_PAGES) {
    const enUrl = `https://gcoman.com/chemical-supplier/calcium-hypochlorite-${p.slug}`;
    const arUrl = `https://gcoman.com/ar/chemical-supplier/calcium-hypochlorite-${p.slug}`;

    test(`/ar ${p.slug}: indexable, self canonical, hreflang, Arabic H1, FAQ schema = visible FAQs`, async ({ page }) => {
      await page.goto(`/ar/chemical-supplier/calcium-hypochlorite-${p.slug}`);
      await expect(page.locator('h1')).toHaveText(p.h1);
      await expect
        .poll(async () => page.locator('link[rel="canonical"]').last().getAttribute('href'))
        .toBe(arUrl);
      const robots = await page.locator('meta[name="robots"]').last().getAttribute('content');
      expect(robots ?? '').toMatch(/index, follow/);
      expect(robots ?? '').not.toContain('noindex');
      await expect(page.locator('link[rel="alternate"][hreflang="ar"]').last()).toHaveAttribute('href', arUrl);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]').last()).toHaveAttribute('href', enUrl);
      await expect(page).toHaveTitle(/هيبوكلوريت الكالسيوم/);

      await expect
        .poll(async () => (await page.locator('script[type="application/ld+json"]').allTextContents()).join('\n'))
        .toContain('"FAQPage"');
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      const faqBlock = blocks.find((b) => b.includes('"FAQPage"') && b.includes('هيبوكلوريت الكالسيوم')) ?? '';
      const questions: string[] = (JSON.parse(faqBlock).mainEntity ?? []).map((q: { name: string }) => q.name);
      expect(questions.length).toBeGreaterThan(0);
      const triggers = page.locator('main button[aria-controls][aria-expanded]');
      await expect(triggers).toHaveCount(questions.length);
      expect((await triggers.allTextContents()).map((t) => t.trim())).toEqual(questions);
    });

    test(`English ${p.slug} keeps its English H1 and points to the Arabic twin`, async ({ page }) => {
      await page.goto(`/chemical-supplier/calcium-hypochlorite-${p.slug}`);
      await expect(page.locator('h1')).toHaveText(p.enH1);
      await expect
        .poll(async () => page.locator('link[rel="alternate"][hreflang="ar"]').last().getAttribute('href'))
        .toBe(arUrl);
      await expect(page.locator('link[rel="canonical"]').last()).toHaveAttribute('href', enUrl);
    });
  }
});
