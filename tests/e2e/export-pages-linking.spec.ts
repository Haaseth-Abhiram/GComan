import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// GCC export pages (/chemical-supplier/<product>-<country>) must not ship
// orphaned (CLAUDE.md: Google reported "Referring page: None detected" when
// the nitric hub first went live). Pins the inbound links from the location
// pages for each market, in both languages, and the rule that an /ar page
// links an /ar export twin only when that twin is in the sitemap (indexable)
// — otherwise the English page, never a noindex /ar render.

const sitemap = readFileSync(resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
const inSitemap = (path: string) => sitemap.includes(`<loc>https://gcoman.com${path}</loc>`);
const arOrEn = (slug: string) =>
  inSitemap(`/ar/chemical-supplier/${slug}`) ? `/ar/chemical-supplier/${slug}` : `/chemical-supplier/${slug}`;

const UAE = ['nitric-acid-uae', 'calcium-hypochlorite-uae', 'caustic-soda-uae', 'hydrochloric-acid-uae'];
const KSA = ['nitric-acid-saudi-arabia', 'caustic-soda-saudi-arabia', 'hydrochloric-acid-saudi-arabia'];

const LOCATIONS: { slug: string; exports: string[] }[] = [
  { slug: 'uae', exports: UAE },
  { slug: 'dubai', exports: UAE },
  { slug: 'sharjah', exports: UAE },
  { slug: 'saudi-arabia', exports: KSA },
  { slug: 'riyadh', exports: KSA },
  { slug: 'dammam', exports: KSA },
  { slug: 'doha', exports: ['nitric-acid-qatar'] },
  { slug: 'kuwait', exports: ['nitric-acid-kuwait'] },
  { slug: 'bahrain', exports: ['nitric-acid-bahrain', 'calcium-hypochlorite-bahrain'] },
];

test.describe('GCC export pages are linked from their market', () => {
  for (const loc of LOCATIONS) {
    test(`/chemicals/${loc.slug} links its export pages (EN)`, async ({ page }) => {
      await page.goto(`/chemicals/${loc.slug}`);
      for (const slug of loc.exports) {
        await expect(page.locator(`a[href="/chemical-supplier/${slug}"]`).first()).toBeVisible();
      }
    });

    test(`/ar/chemicals/${loc.slug} links its export pages (AR)`, async ({ page }) => {
      await page.goto(`/ar/chemicals/${loc.slug}`);
      for (const slug of loc.exports) {
        await expect(page.locator(`a[href="${arOrEn(slug)}"]`).first()).toBeVisible();
      }
      // The page body links no noindex /ar hub render. (Scoped to <main>: the
      // site-wide footer is a separate component with its own link list.)
      const arHubHrefs = await page
        .locator('main a[href^="/ar/chemical-supplier/"]')
        .evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
      for (const href of arHubHrefs) expect(inSitemap(href), `${href} is not an indexable /ar URL`).toBe(true);
    });
  }

  test('Arabic Oman hubs link the Arabic export pages', async ({ page }) => {
    await page.goto('/ar/chemical-supplier/nitric-acid-oman');
    for (const c of ['uae', 'saudi-arabia', 'qatar', 'kuwait', 'bahrain']) {
      await expect(page.locator(`a[href="/ar/chemical-supplier/nitric-acid-${c}"]`).first()).toBeVisible();
    }
    for (const from of ['/ar/chemical-supplier/pool-chlorine-gcc', '/ar/chemical-supplier/sodium-hypochlorite-oman']) {
      await page.goto(from);
      for (const c of ['uae', 'bahrain']) {
        await expect(page.locator(`a[href="/ar/chemical-supplier/calcium-hypochlorite-${c}"]`).first()).toBeVisible();
      }
    }
  });

  test('nitric country pages cross-link the other exports for the same market', async ({ page }) => {
    await page.goto('/chemical-supplier/nitric-acid-uae');
    for (const slug of ['calcium-hypochlorite-uae', 'caustic-soda-uae', 'hydrochloric-acid-uae']) {
      await expect(page.locator(`main a[href="/chemical-supplier/${slug}"]`).first()).toBeVisible();
    }
    await page.goto('/ar/chemical-supplier/nitric-acid-bahrain');
    await expect(page.locator('main a[href="/ar/chemical-supplier/calcium-hypochlorite-bahrain"]').first()).toBeVisible();
  });
});

// Site-wide footer "Supply guides": on /ar it must apply the same rule —
// /ar twin for indexable hubs, English URL for hubs whose /ar render is noindex.
test('footer supply guides on /ar never link a noindex /ar hub', async ({ page }) => {
  await page.goto('/ar/chemicals/muscat');
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.locator('footer a[href*="chemical-supplier/"]').first().waitFor({ timeout: 15000 });
  const hrefs = await page.locator('footer a[href*="chemical-supplier/"]').evaluateAll((as) =>
    as.map((a) => (a as HTMLAnchorElement).getAttribute('href') || ''),
  );
  expect(hrefs.length).toBeGreaterThan(5);
  for (const href of hrefs) {
    const slug = href.replace(/^.*chemical-supplier\//, '');
    expect(href, slug).toBe(arOrEn(slug));
  }
});
