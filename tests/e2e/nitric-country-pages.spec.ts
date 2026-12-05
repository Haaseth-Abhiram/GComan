import { test, expect } from '@playwright/test';

// Nitric acid country pages (NitricAcidCountry.tsx). Pins, for each of the five
// GCC markets: a country-named title and H1, a self canonical, its own FAQ, and
// the link back from the main nitric hub — a country page the hub does not
// link to ships orphaned.
const PAGES = [
  { slug: 'uae', h1: 'Nitric Acid Supplier in the UAE', faq: 'How fast can you deliver nitric acid to Dubai?' },
  { slug: 'saudi-arabia', h1: 'Nitric Acid Supplier in Saudi Arabia', faq: 'Do I need a Saudi agent to import nitric acid from Oman?' },
  { slug: 'qatar', h1: 'Nitric Acid Supplier in Qatar', faq: 'How long does nitric acid take from Oman to Doha?' },
  { slug: 'kuwait', h1: 'Nitric Acid Supplier in Kuwait', faq: 'How long does nitric acid take from Oman to Kuwait?' },
  { slug: 'bahrain', h1: 'Nitric Acid Supplier in Bahrain', faq: 'How long does nitric acid take from Oman to Bahrain?' },
];

test.describe('Nitric acid country pages', () => {
  for (const p of PAGES) {
    test(`${p.slug}: title, H1, canonical and FAQ`, async ({ page }) => {
      const path = `/chemical-supplier/nitric-acid-${p.slug}`;
      await page.goto(path);
      await expect(page.locator('h1')).toHaveText(p.h1);
      await expect(page).toHaveTitle(/^Nitric Acid Supplier /);
      const canonical = await page.locator('head link[rel="canonical"]').first().getAttribute('href');
      expect(canonical).toBe(`https://gcoman.com${path}`);
      await expect(page.getByText(p.faq).first()).toBeVisible();
    });
  }

  test('the main nitric hub links every country page', async ({ page }) => {
    await page.goto('/chemical-supplier/nitric-acid-oman');
    for (const p of PAGES) {
      await expect(page.locator(`a[href="/chemical-supplier/nitric-acid-${p.slug}"]`).first()).toHaveCount(1);
    }
  });
});

// Arabic country pages (NitricAcidCountryAr.tsx, 2026-11-27): a full Arabic
// body, so the /ar render is indexable — self canonical, reciprocal hreflang,
// and an FAQPage schema that matches the visible Arabic FAQs one for one.
const AR_PAGES = [
  { slug: 'saudi-arabia', h1: 'مورد حمض النيتريك في السعودية', enH1: 'Nitric Acid Supplier in Saudi Arabia' },
  { slug: 'uae', h1: 'مورد حمض النيتريك في الإمارات', enH1: 'Nitric Acid Supplier in the UAE' },
];

test.describe('Nitric acid country pages — Arabic', () => {
  for (const p of AR_PAGES) {
    const enUrl = `https://gcoman.com/chemical-supplier/nitric-acid-${p.slug}`;
    const arUrl = `https://gcoman.com/ar/chemical-supplier/nitric-acid-${p.slug}`;

    test(`/ar ${p.slug}: indexable, self canonical, hreflang, Arabic H1, FAQ schema = visible FAQs`, async ({ page }) => {
      await page.goto(`/ar/chemical-supplier/nitric-acid-${p.slug}`);
      await expect(page.locator('h1')).toHaveText(p.h1);
      await expect
        .poll(async () => page.locator('link[rel="canonical"]').last().getAttribute('href'))
        .toBe(arUrl);
      const robots = await page.locator('meta[name="robots"]').last().getAttribute('content');
      expect(robots ?? '').toMatch(/index, follow/);
      expect(robots ?? '').not.toContain('noindex');
      await expect(page.locator('link[rel="alternate"][hreflang="ar"]').last()).toHaveAttribute('href', arUrl);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]').last()).toHaveAttribute('href', enUrl);
      await expect(page).toHaveTitle(/حمض النيتريك/);

      await expect
        .poll(async () => (await page.locator('script[type="application/ld+json"]').allTextContents()).join('\n'))
        .toContain('"FAQPage"');
      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      const faqBlock = blocks.find((b) => b.includes('"FAQPage"') && b.includes('حمض النيتريك')) ?? '';
      const questions: string[] = (JSON.parse(faqBlock).mainEntity ?? []).map((q: { name: string }) => q.name);
      expect(questions.length).toBeGreaterThan(0);
      const triggers = page.locator('main button[aria-controls][aria-expanded]');
      await expect(triggers).toHaveCount(questions.length);
      expect((await triggers.allTextContents()).map((t) => t.trim())).toEqual(questions);
    });

    test(`English ${p.slug} keeps its English H1 and points to the Arabic twin`, async ({ page }) => {
      await page.goto(`/chemical-supplier/nitric-acid-${p.slug}`);
      await expect(page.locator('h1')).toHaveText(p.enH1);
      await expect
        .poll(async () => page.locator('link[rel="alternate"][hreflang="ar"]').last().getAttribute('href'))
        .toBe(arUrl);
      await expect(page.locator('link[rel="canonical"]').last()).toHaveAttribute('href', enUrl);
    });
  }
});
