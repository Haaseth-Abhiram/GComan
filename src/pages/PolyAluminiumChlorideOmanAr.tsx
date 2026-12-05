import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { SEO } from '@/components/SEO';
import { FAQStructuredData, BreadcrumbStructuredData, SpeakableStructuredData } from '@/components/StructuredData';
import { FAQSection } from '@/components/FAQSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { trackSelectContent } from '@/components/GoogleAnalytics';
import { Phone, MessageCircle, Droplets, Truck, Mail } from 'lucide-react';
import waterTreatment from '@/data/products/water-treatment.json';
import inorganic from '@/data/products/inorganic.json';
import hubAr from '@/i18n/locales/hub-pages-ar.json';
import { arHubHref } from '@/lib/arHubs';

/**
 * Arabic poly aluminium chloride hub — /ar/chemical-supplier/poly-aluminium-chloride-oman
 * (2026-11-27).
 *
 * Why: the /ar render of the English hub was noindex by design (Arabic SEO
 * model, CLAUDE.md) while its body was English. This is a full Arabic body;
 * its meta lives in hub-pages-ar.json, which makes the /ar URL indexable
 * through scripts/sync-ar-sitemap.mjs.
 *
 * Content rule: every fact restates PolyAluminiumChlorideOman.tsx — the two
 * grade rows, the PAC / alum / ferric comparison, the delivery paragraph
 * (Oman as the English page states it; GCC 2–5 business days via own
 * logistics, no routes) and the FAQs. The numeric cells are read from the
 * same product JSON lines the English tables use (the figures are language
 * neutral), so they cannot drift from the English page; only the wording
 * (appearance, packs, names) is Arabic here. A dash means the product page
 * publishes no figure — the same rule as the English table. Product links go
 * to the /ar product twins (indexable); hub links go through arHubHref; the
 * blog and the category page have no indexable /ar twin, so they link the
 * English page and say so.
 */

type P = { id: string; category: string; title: string; details: { technicalSpecs?: string[] } };

const find = (list: P[], id: string) => list.find((p) => p.id === id);
const wt = waterTreatment as P[];
const inorg = inorganic as P[];

const pacLiquid = find(wt, 'pac-liquid');
const pacPowder = find(wt, 'pac-powder');
const pacGeneral = find(inorg, 'poly-aluminum-chloride');
const alum = find(wt, 'aluminium-sulphate-liquid');
const ferric = find(wt, 'ferric-chloride-liquid');

const line = (p: P | undefined, re: RegExp) =>
  (p?.details.technicalSpecs ?? []).find((l) => re.test(l))?.replace(/^[^:]+:\s*/, '') ?? '—';

const URL_EN = 'https://gcoman.com/chemical-supplier/poly-aluminium-chloride-oman';
const URL_AR = 'https://gcoman.com/ar/chemical-supplier/poly-aluminium-chloride-oman';
const meta = hubAr.hubPages['poly-aluminium-chloride-oman'];

const WHATSAPP_AR =
  'https://wa.me/96892772305?text=' +
  encodeURIComponent(
    'استفسار عن بولي كلوريد الألمنيوم (PAC) (gcoman.com). الشكل: سائل / مسحوق. الكمية: ___. موقع التسليم: ___. الشركة: ___'
  );

// Arabic wording for the cells the English page takes from prose or from the
// appearance line (products-ar.json carries the same appearance strings).
const AR: Record<string, { title: string; form: string; packs: string }> = {
  'pac-liquid': { title: 'بولي كلوريد الألمنيوم (PAC) سائل', form: 'سائل شفاف إلى أصفر فاتح', packs: 'حاويات IBC سعة 1,000 لتر • الكميات السائبة عند الطلب' },
  'pac-powder': { title: 'بولي كلوريد الألمنيوم (PAC) مسحوق', form: 'مسحوق أبيض إلى أصفر', packs: 'أكياس 25 كغ' },
};

const pacRows = [pacLiquid, pacPowder].filter((p): p is P => Boolean(p)).map((p) => ({
  p,
  title: AR[p.id]?.title ?? p.title,
  al2o3: line(p, /Al2O3/i),
  basicity: line(p, /basicity/i),
  form: AR[p.id]?.form ?? line(p, /appearance/i),
  packs: AR[p.id]?.packs ?? line(p, /^(packaging|available)/i),
}));

const compare = [
  { name: 'PAC سائل', p: pacLiquid, active: line(pacLiquid, /Al2O3/i), ph: line(pacLiquid, /effective ph/i) },
  { name: 'PAC مسحوق', p: pacPowder, active: line(pacPowder, /Al2O3/i), ph: line(pacGeneral, /effective ph/i) },
  { name: 'كبريتات الألمنيوم (الشبّة) سائلة', p: alum, active: line(alum, /Al2O3/i), ph: line(alum, /effective ph/i) },
  { name: 'كلوريد الحديديك سائل', p: ferric, active: line(ferric, /FeCl3/i), ph: line(ferric, /effective ph/i) },
].filter((r) => r.p);

const faqs = [
  {
    question: 'من أين أشتري بولي كلوريد الألمنيوم (PAC) في عُمان؟',
    answer:
      'تورّد جلوبال كيميكالز ذ.م.م بولي كلوريد الألمنيوم (PAC، رقم CAS ‏1327-41-9) من مخزون مسقط بشكلين: سائل بنسبة Al2O3 تبلغ 10–11% في حاويات IBC مع الكميات السائبة عند الطلب، ومسحوق بنسبة Al2O3 تبلغ 28–30% في أكياس 25 كغ، لمعالجة مياه الشرب ومياه الصرف والمخلفات السائلة الصناعية في عُمان ودول الخليج.',
  },
  {
    question: 'هل أستخدم PAC السائل أم PAC المسحوق؟',
    answer:
      'يُجرَّع PAC السائل مباشرةً، ويناسب المحطات التي تملك خزانات تخزين وتعمل بجرعات مستمرة. أما PAC المسحوق فيحمل نحو ثلاثة أضعاف كمية الألمنيوم في الكيلوغرام الواحد، وتكلفة شحنه وتخزينه أقل، ويحتفظ بصلاحيته نحو سنتين، ويُذاب في الموقع؛ ولذلك يناسب المحطات الصغيرة أو البعيدة والمواقع التي لا تملك مرافق لتخزين الكيماويات السائلة.',
  },
  {
    question: 'كيف يُقارن PAC بالشبّة وكلوريد الحديديك؟',
    answer:
      'PAC مُبلمَر مسبقاً، فيعمل ضمن نطاق أوسع من الرقم الهيدروجيني مقارنةً بالشبّة، ويستهلك قدراً أقل من قلوية الماء، وعادةً ما ينتج حمأة أقل. أما كلوريد الحديديك فيعمل ضمن نطاق أوسع من ذلك للرقم الهيدروجيني، وهو فعّال في إزالة الفوسفور والمعادن الثقيلة، لكنه شديد الحموضة ويترك بقعاً. ويعرض جدول المقارنة في هذه الصفحة المحتوى الفعّال ونطاق الرقم الهيدروجيني الفعّال كما تنشرهما صفحة كل منتج. واختبار الجرة على مياهك الفعلية هو الطريقة الموثوقة لاختيار المنتج وتحديد الجرعة.',
  },
  {
    question: 'ما الجرعة المعتادة من PAC؟',
    answer:
      'في معالجة المياه يتراوح المدى المعتاد بين 5 و50 جزءاً في المليون، بحسب العكارة واللون والقلوية. أكّد الجرعة باختبار الجرة على المياه الخام الفعلية؛ ويمكننا تقديم إرشادات اختبار الجرة مع الطلب.',
  },
  {
    question: 'هل توصلون PAC داخل عُمان وإلى دول الخليج؟',
    answer:
      'نعم. تُشحن الطلبات من مسقط في نفس اليوم داخل مسقط، وفي اليوم التالي إلى صحار، وخلال يومين إلى ثلاثة أيام إلى صلالة والدقم. ونوصل أيضاً إلى الإمارات والسعودية وقطر والكويت والبحرين خلال 2–5 أيام عمل عبر شبكتنا اللوجستية الخاصة، مع مستندات المنشأ الخاصة بالدرجة.',
  },
];

const breadcrumbItems = [
  { name: 'الرئيسية', url: 'https://gcoman.com/' },
  { name: 'موردو الكيماويات في عُمان', url: 'https://gcoman.com/chemical-suppliers-oman' },
  { name: 'مورد بولي كلوريد الألمنيوم في عُمان', url: URL_AR },
];

const En = () => <span className="text-muted-foreground"> (بالإنجليزية)</span>;

const PolyAluminiumChlorideOmanAr = () => {
  const hypo = arHubHref('sodium-hypochlorite-oman');

  return (
    <div className="min-h-screen bg-background" dir="rtl" lang="ar">
      <SEO
        title="PAC Supplier Oman | Poly Aluminium Chloride Liquid & Powder"
        description="Poly aluminium chloride (PAC) from Muscat stock: liquid 10–11% Al2O3 in IBCs and bulk, powder 28–30% in 25 kg bags. Compared with alum and ferric chloride."
        arTitle={meta.metaTitle}
        arDescription={meta.metaDescription}
        ogUrl={URL_EN}
        canonical={URL_EN}
      />
      <FAQStructuredData faqs={faqs} />
      <BreadcrumbStructuredData items={breadcrumbItems} />
      <SpeakableStructuredData url={URL_AR} cssSelector={['h1', 'h2', '.speakable']} />
      <Navigation />

      <main id="main-content">
        <section className="pt-28 md:pt-36 pb-14 bg-gradient-to-br from-primary/10 via-background to-secondary/5">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <Badge className="mb-4 text-sm px-4 py-1.5">مخزون في مسقط • سائل ومسحوق • ISO 9001:2015 • JSRS</Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
                مورد بولي كلوريد الألمنيوم (PAC) في عُمان
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-4 max-w-3xl mx-auto leading-relaxed speakable">
                بولي كلوريد الألمنيوم (PAC، رقم CAS ‏1327-41-9) مخثّر ألمنيوم مُبلمَر مسبقاً يُستخدم لترويق مياه الشرب ومياه
                الصرف والمخلفات السائلة الصناعية. تورّده جلوبال كيميكالز ذ.م.م من مخزونها في مسقط بشكلين: سائل بنسبة Al2O3
                تبلغ 10–11% في حاويات IBC مع الكميات السائبة عند الطلب، ومسحوق بنسبة Al2O3 تبلغ 28–30% في أكياس 25 كغ، مع التوصيل
                داخل عُمان وإلى دول الخليج.
              </p>
              <p className="text-base text-muted-foreground mb-8">
                <strong>رقم CAS:</strong> <span dir="ltr">1327-41-9</span> &nbsp;|&nbsp; <strong>القاعدية:</strong> 40–90% &nbsp;|&nbsp;{' '}
                <strong>الجرعة المعتادة:</strong> 5–50 جزءاً في المليون
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="gap-2" onClick={() => trackSelectContent('cta_button', 'pac_ar_whatsapp')}>
                  <a href={WHATSAPP_AR} target="_blank" rel="noopener noreferrer nofollow">
                    <MessageCircle className="w-5 h-5" /> استفسار عبر واتساب
                  </a>
                </Button>
                <Button asChild variant="outline" size="lg" className="gap-2">
                  <a href="tel:+96892772305">
                    <Phone className="w-5 h-5" /> <span dir="ltr">+968 9277 2305</span>
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3 flex items-center gap-2">
                <Droplets className="w-6 h-6 text-primary" /> ما درجات PAC المتوفرة في المخزون في عُمان؟
              </h2>
              <div className="overflow-x-auto rounded-lg border border-border mt-6">
                <table className="w-full text-sm text-right">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-2 font-semibold">الدرجة</th>
                      <th className="px-4 py-2 font-semibold">Al2O3</th>
                      <th className="px-4 py-2 font-semibold">القاعدية</th>
                      <th className="px-4 py-2 font-semibold">المظهر</th>
                      <th className="px-4 py-2 font-semibold">أحجام العبوات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pacRows.map((r) => (
                      <tr key={r.p.id} className="border-t border-border align-top">
                        <td className="px-4 py-2">
                          <Link to={`/ar/products/${r.p.category}/${r.p.id}`} className="text-primary hover:underline font-medium">{r.title}</Link>
                        </td>
                        <td className="px-4 py-2 text-muted-foreground"><span dir="ltr">{r.al2o3}</span></td>
                        <td className="px-4 py-2 text-muted-foreground"><span dir="ltr">{r.basicity}</span></td>
                        <td className="px-4 py-2 text-muted-foreground">{r.form}</td>
                        <td className="px-4 py-2 text-muted-foreground">{r.packs}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 border-t bg-muted/20">
          <div className="container mx-auto px-4">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">PAC أم الشبّة أم كلوريد الحديديك؟</h2>
              <p className="text-muted-foreground mb-6 max-w-3xl">
                الأرقام مأخوذة من مواصفات صفحة كل منتج؛ والشرطة تعني أن تلك الصفحة لا تنشر رقماً. واختبار الجرة على مياهك
                الخام هو ما يحدد المنتج والجرعة.
              </p>
              <div className="overflow-x-auto rounded-lg border border-border bg-background">
                <table className="w-full text-sm text-right">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-2 font-semibold">المخثّر</th>
                      <th className="px-4 py-2 font-semibold">المحتوى الفعّال</th>
                      <th className="px-4 py-2 font-semibold">نطاق الرقم الهيدروجيني الفعّال</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compare.map((r) => (
                      <tr key={r.name} className="border-t border-border align-top">
                        <td className="px-4 py-2">
                          <Link to={`/ar/products/${r.p!.category}/${r.p!.id}`} className="text-primary hover:underline font-medium">{r.name}</Link>
                        </td>
                        <td className="px-4 py-2 text-muted-foreground"><span dir="ltr">{r.active}</span></td>
                        <td className="px-4 py-2 text-muted-foreground"><span dir="ltr">{r.ph}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 border-t">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold text-foreground mb-3 flex items-center gap-2">
                <Truck className="w-6 h-6 text-primary" /> التوصيل ومزيد من القراءة
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                في نفس اليوم داخل مسقط، وفي اليوم التالي إلى صحار، وخلال يومين إلى ثلاثة أيام إلى صلالة والدقم، وخلال 2–5
                أيام عمل عبر شبكتنا اللوجستية الخاصة إلى الإمارات والسعودية وقطر والكويت والبحرين مع مستندات المنشأ الخاصة بالدرجة. ولجداول
                الجرعات ومقارنة أوسع بين PAC والشبّة، اقرأ{' '}
                <Link to="/blog/pac-poly-aluminium-chloride-oman" hrefLang="en" className="text-primary hover:underline">دليل PAC</Link>
                <En />، أو اطّلع على{' '}
                <Link to={hypo.to} hrefLang={hypo.en ? 'en' : undefined} className="text-primary hover:underline">هيبوكلوريت الصوديوم</Link>
                {hypo.en && <En />} والمجموعة الكاملة من{' '}
                <Link to="/products/water-treatment" hrefLang="en" className="text-primary hover:underline">كيماويات معالجة المياه</Link>
                <En />.
              </p>
              <p className="text-sm text-muted-foreground mt-4 flex items-center gap-2">
                <Mail className="w-4 h-4" /> للاستفسارات: <a href="mailto:info@gcoman.com" className="text-primary hover:underline">info@gcoman.com</a>
              </p>
            </div>
          </div>
        </section>

        <FAQSection faqs={faqs} heading="أسئلة شائعة عن بولي كلوريد الألمنيوم في عُمان" />
      </main>

      <Footer />
    </div>
  );
};

export default PolyAluminiumChlorideOmanAr;
