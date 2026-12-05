import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { SEO } from '@/components/SEO';
import { FAQStructuredData, BreadcrumbStructuredData, SpeakableStructuredData } from '@/components/StructuredData';
import { FAQSection } from '@/components/FAQSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { trackSelectContent } from '@/components/GoogleAnalytics';
import { Phone, MessageCircle, FlaskConical, Truck, Mail } from 'lucide-react';
import labProducts from '@/data/products/lab-chemicals.json';
import hubAr from '@/i18n/locales/hub-pages-ar.json';
import { arHubHref } from '@/lib/arHubs';

/**
 * Arabic laboratory chemicals hub — /ar/chemical-supplier/laboratory-chemicals-oman
 * (2026-11-27).
 *
 * Why: the /ar render of the English hub was noindex by design (Arabic SEO
 * model, CLAUDE.md) while its body was English. This is a full Arabic body;
 * its meta lives in hub-pages-ar.json, which makes the /ar URL indexable
 * through scripts/sync-ar-sitemap.mjs.
 *
 * Content rule: every fact restates LaboratoryChemicalsOman.tsx — the reagent
 * groups and table, the "which laboratories" and "documents" paragraphs, the
 * delivery paragraph (Oman as the English page states it; GCC 2–5 business
 * days via own logistics, no routes) and the FAQs. The reagent list, CAS
 * numbers and grouping come from the same lab-chemicals.json + GROUPS as the
 * English page, so a new SKU is never dropped (it falls into "كواشف أخرى" with
 * its English title until AR below gains it). The Arabic title, grade and
 * pack cells in AR were taken from each product's products-ar.json
 * technicalSpecs line — the same line the English gradeOf/packsOf read — and
 * not typed in separately (products-ar.json is 1.3 MB, too large to import
 * into a route chunk). Product links go to the /ar product twins
 * (indexable); hub links go through arHubHref; location pages link their /ar
 * twins (indexable via location-pages-ar.json); the catalogue category has no
 * indexable /ar twin, so it links the English page and says so.
 */

type LabProduct = { id: string; title: string; details: { casNumber?: string; canonicalOverride?: string } };

const URL_EN = 'https://gcoman.com/chemical-supplier/laboratory-chemicals-oman';
const URL_AR = 'https://gcoman.com/ar/chemical-supplier/laboratory-chemicals-oman';
const meta = hubAr.hubPages['laboratory-chemicals-oman'];

const WHATSAPP_AR =
  'https://wa.me/96892772305?text=' +
  encodeURIComponent(
    'استفسار عن الكيماويات المخبرية (gcoman.com). الكواشف: ___. الدرجة: ___. الكمية والعبوة: ___. موقع التسليم: ___. الجهة: ___'
  );

const AR: Record<string, { title: string; grade: string; packs: string }> = {
  'sulfuric-acid-lab': { title: 'حمض الكبريتيك (درجة مختبرية)', grade: '95-98% (مركّز)، درجة كواشف ACS', packs: 'زجاجات 500 مل و2.5 لتر و5 لترات' },
  'hydrochloric-acid-lab': { title: 'حمض الهيدروكلوريك (درجة مختبرية)', grade: '36-38% HCl (مركّز، نحو 12 mol/L)', packs: 'زجاجات 500 مل و2.5 لتر و5 لترات' },
  'nitric-acid-lab': { title: 'حمض النيتريك (درجة مختبرية)', grade: '68-70% (مركّز)، درجة ACS/درجة المعادن النزرة', packs: 'زجاجات 500 مل و2.5 لتر' },
  'acetic-acid-lab': { title: 'حمض الخليك الثلجي (درجة مختبرية)', grade: '99.5% كحد أدنى (ثلجي)', packs: 'زجاجات 500 مل و2.5 لتر و5 لترات' },
  'phosphoric-acid-lab': { title: 'حمض الفوسفوريك (درجة مختبرية)', grade: '85% كحد أدنى (مركز)، نحو 14.7 mol/L', packs: 'زجاجات 500 مل و2.5 لتر و5 لترات' },
  'sodium-hydroxide-pellets-lab': { title: 'حبيبات هيدروكسيد الصوديوم (درجة مختبرية)', grade: '97-99% NaOH', packs: 'زجاجات 500 غ و1 كغ و5 كغ' },
  'potassium-hydroxide-pellets-lab': { title: 'حبيبات هيدروكسيد البوتاسيوم (درجة مختبرية)', grade: '85–90% KOH (درجة مختبرية)', packs: 'زجاجات 500 غ و1 كغ و5 كغ' },
  'ammonia-solution-lab': { title: 'محلول الأمونيا (درجة مختبرية)', grade: '28-30% NH3 (نحو 15 mol/L)', packs: 'عبوات 500 مل و2.5 لتر' },
  'acetone-lab': { title: 'الأسيتون (درجة مختبرية)', grade: '99.5% كحد أدنى (درجة ACS/HPLC)', packs: 'عبوات 500 مل و2.5 لتر و4 لترات' },
  'ethanol-absolute-lab': { title: 'إيثانول مطلق (درجة مختبرية)', grade: '99.5–99.9% (مطلق)', packs: 'زجاجات 500 مل و1 لتر و2.5 لتر' },
  'methanol-lab': { title: 'ميثانول (درجة مختبرية)', grade: '99.9% (درجة HPLC/ACS)', packs: 'زجاجات 1 لتر و2.5 لتر و4 لترات' },
  'isopropanol-lab': { title: 'أيزوبروبانول (درجة مختبرية)', grade: '99.5% كحد أدنى', packs: 'زجاجات 500 مل و2.5 لتر و4 لترات' },
  'hexane-lab': { title: 'هكسان (درجة مختبرية)', grade: '95–99% حسب الدرجة (محتوى ن-هكسان مذكور في شهادة تحليل الدفعة)', packs: 'زجاجات 1 لتر و2.5 لتر و4 لترات' },
  'toluene-lab': { title: 'تولوين (درجة مختبرية)', grade: '99.5% كحد أدنى', packs: 'زجاجات 1 لتر و2.5 لتر و4 لترات' },
  'xylene-lab': { title: 'زايلين (درجة مختبرية)', grade: '98.5% (أيزومرات مختلطة، درجة ACS)', packs: 'عبوات 500 مل و2.5 لتر و4 لترات' },
  'chloroform-lab': { title: 'كلوروفورم (درجة مختبرية)', grade: '99.8% كحد أدنى (درجة ACS، مثبَّت)', packs: 'زجاجات 500 مل و1 لتر و2.5 لتر' },
  'dichloromethane-lab': { title: 'ثنائي كلورو ميثان (درجة مختبرية)', grade: '99.5% كحد أدنى', packs: 'زجاجات 1 لتر و2.5 لتر و4 لترات' },
  'ethyl-acetate-lab': { title: 'أسيتات الإيثيل (درجة مختبرية)', grade: '99.5% كحد أدنى', packs: 'زجاجات 1 لتر و2.5 لتر و4 لترات' },
  'diethyl-ether-lab': { title: 'ثنائي إيثيل إيثر (درجة مختبرية)', grade: '99% كحد أدنى (مثبَّت)', packs: 'زجاجات 500 مل و1 لتر و2.5 لتر' },
  'petroleum-ether-lab': { title: 'إيثر البترول (درجة مختبرية)', grade: 'كاشف تحليلي؛ درجة كاشف ACS (جزء الغليان 35–60 °C) – اسأل مع طلب عرض السعر', packs: 'عبوات 1 لتر و2.5 لتر و4 لترات' },
  'sodium-chloride-lab': { title: 'كلوريد الصوديوم (درجة مختبرية)', grade: '99.5% كحد أدنى (درجة ACS)', packs: '500 غ و1 كغ و5 كغ' },
  'potassium-chloride-lab': { title: 'كلوريد البوتاسيوم (درجة مختبرية)', grade: '99.5% كحد أدنى', packs: 'عبوات 500 غ و1 كغ و5 كغ' },
  'calcium-chloride-lab': { title: 'كلوريد الكالسيوم (درجة مختبرية)', grade: '99% كحد أدنى (تحليل كل شكل مذكور في شهادة تحليل الدفعة)', packs: 'عبوات 100 غ و500 غ و1 كغ' },
  'magnesium-sulfate-lab': { title: 'كبريتات المغنيسيوم (درجة مختبرية)', grade: '99% كحد أدنى', packs: '500 غ و1 كغ و5 كغ' },
  'edta-disodium-lab': { title: 'ملح ثنائي الصوديوم EDTA (درجة مختبرية)', grade: '99% كحد أدنى (درجة البيولوجيا الجزيئية)', packs: '100 غ و500 غ و1 كغ' },
  'tris-base-lab': { title: 'قاعدة تريس (درجة مختبرية)', grade: '99.8% كحد أدنى (التحليل في شهادة تحليل كل دفعة)', packs: '100 غ و500 غ و1 كغ (استفسر عن 5 كغ)' },
  'sodium-thiosulfate-lab': { title: 'ثيوكبريتات الصوديوم (درجة مختبرية)', grade: '99.5% كحد أدنى (درجة ACS)', packs: '500 غ و1 كغ و5 كغ' },
  'potassium-permanganate-lab': { title: 'برمنجنات البوتاسيوم (درجة مختبرية)', grade: '99% كحد أدنى', packs: 'عبوات 100 غ و500 غ و1 كغ' },
  'silver-nitrate-lab': { title: 'نترات الفضة (درجة مختبرية)', grade: '99.8% كحد أدنى (درجة ACS)', packs: '25 غ و100 غ و500 غ' },
  'phenolphthalein-indicator': { title: 'مؤشر الفينولفثالين', grade: '1% في الإيثانول (نموذجي)', packs: 'زجاجات 100 مل و500 مل' },
  'methyl-orange-indicator': { title: 'مؤشر برتقال الميثيل', grade: '0.1% في الماء (نموذجي)', packs: 'زجاجات 100 مل و500 مل؛ ومسحوقاً (حجم العبوة مع عرض السعر)' },
  'bromothymol-blue-indicator': { title: 'مؤشر أزرق البروموثيمول', grade: 'درجة مختبرية', packs: 'محلول 0.04% في عبوات 100 مل و500 مل؛ ومسحوق' },
  'agar-bacteriological': { title: 'آجار بكتريولوجي (درجة مختبرية)', grade: 'درجة بكتريولوجية', packs: 'عبوات 100 غ و500 غ و1 كغ' },
  'glucose-anhydrous-lab': { title: 'جلوكوز لامائي (درجة مختبرية)', grade: '99.5% كحد أدنى', packs: 'عبوات 500 غ و1 كغ و5 كغ' },
};

// Same ids and order as the English GROUPS; unknown ids fall into "كواشف أخرى".
const GROUPS: { title: string; ids: string[] }[] = [
  { title: 'الأحماض والقواعد', ids: ['sulfuric-acid-lab', 'hydrochloric-acid-lab', 'nitric-acid-lab', 'acetic-acid-lab', 'phosphoric-acid-lab', 'sodium-hydroxide-pellets-lab', 'potassium-hydroxide-pellets-lab', 'ammonia-solution-lab'] },
  { title: 'المذيبات', ids: ['acetone-lab', 'ethanol-absolute-lab', 'methanol-lab', 'isopropanol-lab', 'hexane-lab', 'toluene-lab', 'xylene-lab', 'chloroform-lab', 'dichloromethane-lab', 'ethyl-acetate-lab', 'diethyl-ether-lab', 'petroleum-ether-lab'] },
  { title: 'الأملاح والكواشف التحليلية', ids: ['sodium-chloride-lab', 'potassium-chloride-lab', 'calcium-chloride-lab', 'magnesium-sulfate-lab', 'sodium-thiosulfate-lab', 'potassium-permanganate-lab', 'silver-nitrate-lab'] },
  { title: 'البيولوجيا الجزيئية والأحياء الدقيقة', ids: ['tris-base-lab', 'edta-disodium-lab', 'glucose-anhydrous-lab', 'agar-bacteriological'] },
  { title: 'الكواشف الدلالية (المؤشرات)', ids: ['phenolphthalein-indicator', 'methyl-orange-indicator', 'bromothymol-blue-indicator'] },
];

const products = (labProducts as LabProduct[]).filter((p) => !p.details.canonicalOverride);
const grouped = GROUPS.map((g) => ({
  title: g.title,
  items: g.ids.map((id) => products.find((p) => p.id === id)).filter((p): p is LabProduct => Boolean(p)),
}));
const listed = new Set(GROUPS.flatMap((g) => g.ids));
const others = products.filter((p) => !listed.has(p.id));
if (others.length) grouped.push({ title: 'كواشف أخرى', items: others });

const REAGENT_COUNT = products.length;

const faqs = [
  {
    question: 'ما الكيماويات المخبرية التي تحتفظون بمخزون منها في عُمان؟',
    answer: `تحتفظ جلوبال كيميكالز ذ.م.م في مسقط بمخزون من ${REAGENT_COUNT} كاشفاً مخبرياً: الأحماض المعدنية والقواعد (حمض الكبريتيك والهيدروكلوريك والنيتريك والخليك والفوسفوريك، وهيدروكسيد الصوديوم والبوتاسيوم، ومحلول الأمونيا)، والمذيبات (الأسيتون والإيثانول المطلق والميثانول والأيزوبروبانول والهكسان والتولوين والزايلين والكلوروفورم وثنائي كلورو الميثان وأسيتات الإيثيل وثنائي إيثيل الإيثر وإيثر البترول)، والأملاح التحليلية (كلوريد الصوديوم والبوتاسيوم والكالسيوم، وكبريتات المغنيسيوم، وثيوكبريتات الصوديوم، وبرمنجنات البوتاسيوم، ونترات الفضة)، وكواشف البيولوجيا الجزيئية (قاعدة تريس، وملح EDTA ثنائي الصوديوم، والجلوكوز اللامائي، والآجار البكتريولوجي)، والمؤشرات الدلالية للرقم الهيدروجيني. والقائمة الكاملة بأرقام CAS والدرجات وأحجام العبوات في الجدول بهذه الصفحة.`,
  },
  {
    question: 'ما الدرجات المتوفرة: ACS أم HPLC أم البيولوجيا الجزيئية؟',
    answer:
      'تُورَّد معظم الكواشف وفق مواصفات كواشف ACS. ويُورَّد الميثانول والأسيتون بدرجة HPLC للكروماتوغرافيا، أما الهكسان وثنائي كلورو الميثان وأسيتات الإيثيل فتتوفر لها مواصفة HPLC / منخفضة امتصاص الأشعة فوق البنفسجية (low-UV) عند الطلب، فاذكرها مع طلب عرض السعر. ويُورَّد ملح EDTA ثنائي الصوديوم والإيثانول المطلق بدرجة البيولوجيا الجزيئية (خالية من DNase وRNase)، وحمض النيتريك بدرجة ACS / درجة المعادن النزرة لأعمال ICP والهضم، والآجار بالدرجة البكتريولوجية. أما قاعدة تريس وكلوريد الكالسيوم فيتوفر لهما عند الطلب فحص الخلوّ من إنزيمات النوكلياز (درجة البيولوجيا الجزيئية)، ويتوفر للجلوكوز اللامائي مواصفة مختبَرة لزراعة الخلايا عند الطلب، فاذكر ذلك مع طلب عرض السعر. والدرجة والنقاوة لكل كاشف مدرجتان في الجدول.',
  },
  {
    question: 'ما أحجام عبوات الكيماويات المخبرية؟',
    answer:
      'تُورَّد السوائل في زجاجات من 100 مل إلى 5 لترات بحسب الكاشف: عادةً 500 مل و1 لتر و2.5 لتر و4 لترات للمذيبات، و500 مل و2.5 لتر و5 لترات للأحماض المركّزة، و100 مل و500 مل لمحاليل المؤشرات. أما المواد الصلبة فتأتي عادةً في عبوات 500 غ و1 كغ و5 كغ لمعظم الأملاح وحبيبات الهيدروكسيدات والجلوكوز، وفي عبوات 100 غ و500 غ و1 كغ لقاعدة تريس وEDTA والآجار وكلوريد الكالسيوم وبرمنجنات البوتاسيوم، مع عبوات أصغر للكواشف مرتفعة القيمة، إذ تبدأ نترات الفضة من 25 غ. وأحجام العبوات لكل كاشف مدرجة في الجدول. والكميات الأكبر لمختبرات التعليم أو لمراقبة جودة الإنتاج تُسعَّر عند الطلب.',
  },
  {
    question: 'هل تقدّمون شهادة تحليل وصحيفة بيانات سلامة؟',
    answer:
      'نعم. يُورَّد كل كاشف مخبري مع شهادة تحليل للدفعة وصحيفة بيانات سلامة وفق نظام GHS بالإنجليزية (والعربية عند الطلب). وجلوبال كيميكالز ذ.م.م حاصلة على شهادة ISO 9001:2015 ومسجلة في JSRS، وهو ما تطلبه عادةً مختبرات قطاع النفط والغاز والمختبرات الحكومية في عُمان من المورد.',
  },
  {
    question: 'ما سرعة توصيل الكيماويات المخبرية في عُمان ودول الخليج؟',
    answer:
      'تُشحن الطلبات من مستودع مسقط في نفس اليوم داخل مسقط، وفي اليوم التالي إلى صحار، وخلال يومين إلى ثلاثة أيام إلى صلالة والدقم. وتُزوَّد المختبرات في الإمارات والسعودية وقطر والكويت والبحرين خلال 2–5 أيام عمل عبر شبكتنا اللوجستية الخاصة، مع مستندات المنشأ الخاصة بالدرجة الموردة (شهادة منشأ خليجية للمنتج المصنوع في دول مجلس التعاون). والمذيبات القابلة للاشتعال والسامة تُنقل بوصفها بضائع خطرة، لذا أخبرنا بوجهة التسليم عند الطلب وسنؤكد لك مدة التوريد.',
  },
];

const breadcrumbItems = [
  { name: 'الرئيسية', url: 'https://gcoman.com/' },
  { name: 'موردو الكيماويات في عُمان', url: 'https://gcoman.com/chemical-suppliers-oman' },
  { name: 'مورد الكيماويات المخبرية في عُمان', url: URL_AR },
];

const En = () => <span className="text-muted-foreground"> (بالإنجليزية)</span>;

const LaboratoryChemicalsOmanAr = () => {
  const nitric = arHubHref('nitric-acid-oman');
  const hcl = arHubHref('hydrochloric-acid-oman');

  return (
    <div className="min-h-screen bg-background" dir="rtl" lang="ar">
      <SEO
        title="Laboratory Chemicals Supplier Oman | ACS & HPLC Reagents"
        description={`${REAGENT_COUNT} lab reagents stocked in Muscat: ACS, HPLC and molecular-biology grades. Acids, solvents, Tris, EDTA, agar. CoA & SDS, GCC delivery.`}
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
              <Badge className="mb-4 text-sm px-4 py-1.5">مخزون في مسقط • ISO 9001:2015 • JSRS • شهادة تحليل وصحيفة سلامة مع كل دفعة</Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
                مورد الكيماويات المخبرية في عُمان
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed speakable">
                تورّد جلوبال كيميكالز ذ.م.م {REAGENT_COUNT} كاشفاً مخبرياً من مخزونها في مسقط لمختبرات الجامعات والمستشفيات
                وقطاع النفط والغاز والمياه وفحص الأغذية في عُمان ودول الخليج. تُورَّد معظمها وفق مواصفات كواشف ACS، مع ميثانول
                وأسيتون بدرجة HPLC للكروماتوغرافيا، وEDTA وإيثانول مطلق بدرجة البيولوجيا الجزيئية لأعمال علوم الحياة، في
                زجاجات من 100 مل إلى 5 لترات وعبوات من 25 غ إلى 5 كغ، وترافق كلاً منها شهادة تحليل للدفعة وصحيفة بيانات سلامة.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="gap-2" onClick={() => trackSelectContent('cta_button', 'lab_chemicals_ar_whatsapp')}>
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
                <FlaskConical className="w-6 h-6 text-primary" /> ما الكواشف المخبرية المتوفرة في مخزون مسقط؟
              </h2>
              <p className="text-muted-foreground mb-8 max-w-3xl">
                يرتبط كل كاشف بصفحته الخاصة التي تتضمن المواصفات الكاملة، والدرجات والعبوات أدناه منقولة مباشرة من تلك الصفحات.
              </p>
              <div className="space-y-10">
                {grouped.map((group) => (
                  <div key={group.title}>
                    <h3 className="text-xl font-semibold text-foreground mb-3">{group.title}</h3>
                    <div className="overflow-x-auto rounded-lg border border-border">
                      <table className="w-full text-sm text-right">
                        <thead className="bg-muted/50">
                          <tr>
                            <th className="px-4 py-2 font-semibold">الكاشف</th>
                            <th className="px-4 py-2 font-semibold">رقم CAS</th>
                            <th className="px-4 py-2 font-semibold">الدرجة / النقاوة</th>
                            <th className="px-4 py-2 font-semibold">أحجام العبوات</th>
                          </tr>
                        </thead>
                        <tbody>
                          {group.items.map((p) => {
                            const a = AR[p.id];
                            return (
                              <tr key={p.id} className="border-t border-border align-top">
                                <td className="px-4 py-2">
                                  <Link to={`/ar/products/lab-chemicals/${p.id}`} className="text-primary hover:underline font-medium">
                                    {a?.title ?? p.title}
                                  </Link>
                                </td>
                                <td className="px-4 py-2 font-mono whitespace-nowrap" dir="ltr">{p.details.casNumber ?? '—'}</td>
                                <td className="px-4 py-2 text-muted-foreground">{a?.grade || '—'}</td>
                                <td className="px-4 py-2 text-muted-foreground">{a?.packs ?? 'عند الطلب'}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 border-t bg-muted/20">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-10">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-3">ما المختبرات التي تشتري من هذه المجموعة؟</h2>
                <p className="text-muted-foreground leading-relaxed">
                  مختبرات التعليم والبحث، ومختبرات المستشفيات والمختبرات السريرية، ومختبرات مراقبة الجودة وكيمياء الإنتاج في
                  قطاع النفط والغاز، ومختبرات التحلية وجودة المياه، ومراقبة الجودة في صناعة الأغذية والمشروبات. ويمكن لمشتري
                  قطاع حقول النفط والجهات الحكومية الطلب بموجب تسجيلنا في JSRS ونظام الجودة ISO 9001:2015، بدءاً من زجاجة
                  واحدة.
                </p>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-3">ما المستندات المرافقة للكيماويات المخبرية؟</h2>
                <p className="text-muted-foreground leading-relaxed">
                  تُشحن كل دفعة مع شهادة تحليل وصحيفة بيانات سلامة وفق نظام GHS. وتُورَّد الكواشف الحساسة للضوء مثل نترات
                  الفضة في زجاجات كهرمانية، وتحمل المذيبات المثبَّتة مثل الكلوروفورم وثنائي إيثيل الإيثر اسم المادة المثبِّتة على
                  الملصق. وتُعبَّأ المذيبات القابلة للاشتعال والسامة وتُنقل بوصفها بضائع خطرة.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 border-t">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold text-foreground mb-3 flex items-center gap-2">
                <Truck className="w-6 h-6 text-primary" /> ما سرعة توصيل الكيماويات المخبرية داخل عُمان وإلى دول الخليج؟
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                في نفس اليوم داخل مسقط، وفي اليوم التالي إلى صحار، وخلال يومين إلى ثلاثة أيام إلى صلالة والدقم، وخلال 2–5
                أيام عمل عبر شبكتنا اللوجستية الخاصة إلى الإمارات والسعودية وقطر والكويت والبحرين مع مستندات المنشأ الخاصة بالدرجة الموردة (شهادة منشأ خليجية للمنتج المصنوع في دول مجلس التعاون). اطّلع على
                صفحات{' '}
                <Link to="/ar/chemicals/muscat" className="text-primary hover:underline">مسقط</Link>{' '}و
                <Link to="/ar/chemicals/sohar" className="text-primary hover:underline">صحار</Link>{' '}و
                <Link to="/ar/chemicals/uae" className="text-primary hover:underline">الإمارات</Link>{' '}و
                <Link to="/ar/chemicals/saudi-arabia" className="text-primary hover:underline">السعودية</Link>.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                هل تحتاج الأحماض نفسها بكميات صناعية؟ اطّلع على{' '}
                <Link to={nitric.to} hrefLang={nitric.en ? 'en' : undefined} className="text-primary hover:underline">حمض النيتريك</Link>
                {nitric.en && <En />} و
                <Link to={hcl.to} hrefLang={hcl.en ? 'en' : undefined} className="text-primary hover:underline">حمض الهيدروكلوريك</Link>
                {hcl.en && <En />}{' '}في عبوات وبراميل وحاويات IBC، مع الكميات السائبة عند الطلب، أو على{' '}
                <Link to="/products/lab-chemicals" hrefLang="en" className="text-primary hover:underline">الكتالوج الكامل للكيماويات المخبرية</Link>
                <En />.
                {' '}وللكؤوس والدوارق والزجاجيات الحجمية، راجع{' '}
                <Link to="/ar/products/lab-equipment/lab-equipment" className="text-primary hover:underline">الزجاجيات ومعدات المناولة المخبرية</Link>.
              </p>
              <p className="text-sm text-muted-foreground mt-4 flex items-center gap-2">
                <Mail className="w-4 h-4" /> للاستفسارات: <a href="mailto:info@gcoman.com" className="text-primary hover:underline">info@gcoman.com</a>
              </p>
            </div>
          </div>
        </section>

        <FAQSection faqs={faqs} heading="أسئلة شائعة عن الكيماويات المخبرية في عُمان" />
      </main>

      <Footer />
    </div>
  );
};

export default LaboratoryChemicalsOmanAr;
