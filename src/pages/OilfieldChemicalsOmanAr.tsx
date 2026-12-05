import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { SEO } from '@/components/SEO';
import { FAQStructuredData, BreadcrumbStructuredData, SpeakableStructuredData } from '@/components/StructuredData';
import { FAQSection } from '@/components/FAQSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { trackSelectContent } from '@/components/GoogleAnalytics';
import { Phone, Mail, MessageCircle, Factory, FileCheck2 } from 'lucide-react';
import hubAr from '@/i18n/locales/hub-pages-ar.json';
import oilfieldProducts from '@/data/products/oilfield.json';
import { arHubHref } from '@/lib/arHubs';

/**
 * Arabic oilfield chemicals hub — /ar/chemical-supplier/oilfield-chemicals-oman
 * (2026-11-27).
 *
 * Why: the /ar render of the English hub was noindex by design (Arabic SEO
 * model, CLAUDE.md) while its body was English. This is a full Arabic body;
 * its meta lives in hub-pages-ar.json, which makes the /ar URL indexable
 * through scripts/sync-ar-sitemap.mjs.
 *
 * Content rule: every fact restates OilfieldChemicalsOman.tsx, whose rows are
 * the oilfield.json product description and "Packaging / Available" line. The
 * same product list, grouping and count are derived here from oilfield.json;
 * the Arabic wording of each row (AR below) restates that English description
 * and supply line. A product without an AR row falls back to its English
 * title and description, so a new SKU is never dropped (products-ar.json is
 * deliberately not imported: this module ships in the English hub's chunk).
 * Formulated blends (demulsifiers, corrosion inhibitor, descalant, degreaser)
 * carry no composition, because the English page states none. Product and
 * location links go to the /ar twins (all indexable); the catalogue page and
 * the JSRS blog have no indexable /ar render and link the English page.
 */

const URL_EN = 'https://gcoman.com/chemical-supplier/oilfield-chemicals-oman';
const URL_AR = 'https://gcoman.com/ar/chemical-supplier/oilfield-chemicals-oman';
const meta = hubAr.hubPages['oilfield-chemicals-oman'];

const WHATSAPP_AR =
  'https://wa.me/96892772305?text=' +
  encodeURIComponent(
    'استفسار عن كيماويات حقول النفط (gcoman.com). المنتجات: ___. الكمية: ___. التعبئة: ___. موقع التسليم: ___. الشركة: ___'
  );

type P = { id: string; title: string; description: string; details: { canonicalOverride?: string } };
type Row = { name: string; desc: string; supply: string };

// Same grouping as the English hub (OilfieldChemicalsOman.tsx GROUPS).
const GROUPS: { title: string; ids: string[] }[] = [
  { title: 'كيماويات سوائل الحفر', ids: ['bentonite-powder', 'cmc', 'potassium-chloride', 'soda-ash-dense', 'potassium-hydroxide', 'ammonium-chloride', 'formic-acid', 'surfactant-sodium-silicate', 'magnesium-oxide'] },
  { title: 'المحاليل الملحية للإكمال وإصلاح الآبار', ids: ['calcium-chloride-oil', 'calcium-bromide'] },
  { title: 'تحفيز الآبار وإزالة الترسبات', ids: ['citric-acid-liquid', 'citric-acid-powder', 'acetic-acid', 'ammonium-bifluoride', 'descalant'] },
  { title: 'معالجة الغاز وتجفيفه وإضافة الرائحة إليه', ids: ['mea', 'dea', 'mdea', 'potassium-carbonate', 'meg', 'deg', 'methanol-tech', 'tht-gas-odorant', 'activated-alumina-desiccant', 'silica-gel-white', 'silica-gel-blue', 'silica-gel-orange'] },
  { title: 'كيماويات الإنتاج', ids: ['corrosion-inhibitor', 'demulsifier-oilfield', 'reverse-demulsifier', 'ammonium-bisulphite', 'sodium-nitrite'] },
  { title: 'المياه والغلايات وإزالة الكلور', ids: ['hydrazine-hydrate', 'sodium-thiosulphate-liquid', 'activated-carbon', 'barium-chloride'] },
  { title: 'التنظيف والمذيبات', ids: ['degreaser-hd', 'solvent-naphtha', 'butyl-glycol'] },
];

const AR: Record<string, Row> = {
  'acetic-acid': { name: 'حمض الخليك', desc: 'حمض عضوي يُستخدم في التخليق الكيميائي والعمليات الصناعية', supply: 'براميل وحاويات IBC وصهاريج' },
  'activated-alumina-desiccant': { name: 'الألومينا المنشطة (مادة مجففة)', desc: 'مادة مجففة عالية السعة لإزالة الرطوبة وتجفيف الغاز', supply: 'أكياس 25 كغ؛ عبوات أخرى – اسأل مع طلب عرض السعر' },
  'activated-carbon': { name: 'الكربون المنشط (درجة المصافي)', desc: 'كربون عالي المسامية للامتزاز والتنقية', supply: 'اسأل مع طلب عرض السعر (أكياس أو أكياس كبيرة عادةً)' },
  'ammonium-bifluoride': { name: 'بيفلوريد الأمونيوم', desc: 'عامل نقش وتنظيف للتطبيقات الصناعية', supply: 'أكياس 25 كغ، براميل' },
  'ammonium-bisulphite': { name: 'بيسلفيت الأمونيوم', desc: 'عامل مختزل وكاسح أكسجين للعمليات الصناعية', supply: 'براميل وحاويات IBC وبالكميات السائبة' },
  'ammonium-chloride': { name: 'كلوريد الأمونيوم', desc: 'مركب غير عضوي يُستخدم في سوائل الحفر ومعالجة المعادن', supply: 'أكياس 25 كغ و50 كغ' },
  'barium-chloride': { name: 'كلوريد الباريوم', desc: 'ملح باريوم ذوّاب لإزالة الكبريتات وتحليل الكبريتات في المختبر وحمّامات الأملاح للمعالجة الحرارية', supply: 'مسحوق ومحلول' },
  'bentonite-powder': { name: 'البنتونيت (مسحوق)', desc: 'إضافة طينية لطين الحفر للتحكم في اللزوجة', supply: 'أكياس 25 كغ، أكياس كبيرة' },
  'borax-powder': { name: 'البوراكس (مسحوق)', desc: 'مركب بورون متعدد الاستخدامات للتطبيقات الصناعية', supply: 'أكياس 25 كغ و50 كغ، بالكميات السائبة' },
  'boric-acid': { name: 'حمض البوريك', desc: 'حمض ضعيف يُستخدم في التخليق الكيميائي والعمليات الصناعية', supply: 'أكياس 25 كغ، براميل، أكياس كبيرة' },
  'butyl-glycol': { name: 'بيوتيل جلايكول', desc: 'مذيب للدهانات والطلاءات وتركيبات التنظيف', supply: 'براميل وحاويات IBC وبالكميات السائبة' },
  'calcium-bromide': { name: 'بروميد الكالسيوم (مسحوق / سائل)', desc: 'محلول ملحي عالي الكثافة لسوائل الحفر والإكمال', supply: 'مسحوق لا مائي، وسائل بتركيز 52%' },
  'calcium-chloride-oil': { name: 'كلوريد الكالسيوم (درجة المحاليل الملحية لحقول النفط)', desc: 'محلول ملحي كثيف لعمليات إكمال الآبار وإصلاحها', supply: 'أكياس 25 كغ، أكياس جامبو؛ المحلول الملحي السائل – اسأل مع طلب عرض السعر' },
  'citric-acid-liquid': { name: 'حمض الستريك السائل (درجة المعالجة الحمضية للآبار)', desc: 'حمض ستريك سائل للتحكم بالحديد في المعالجة الحمضية للآبار ولإزالة الترسبات', supply: 'براميل وحاويات IBC وبالكميات السائبة' },
  'citric-acid-powder': { name: 'حمض الستريك (مسحوق)', desc: 'مسحوق لإزالة الترسبات والمعالجة الحمضية للآبار', supply: 'أكياس 25 كغ، براميل، بالكميات السائبة' },
  cmc: { name: 'كربوكسي ميثيل السليلوز (CMC)', desc: 'عامل للتحكم في فقد السوائل ومُزيد للزوجة في سوائل الحفر', supply: 'درجتا لزوجة منخفضة (LV) وعالية (HV)' },
  'diesel-exhaust-fluid': { name: 'سائل عادم الديزل (DEF)', desc: 'محلول للتحكم في انبعاثات محركات الديزل', supply: 'عبوات 10 و20 لتراً، براميل 200 لتر، حاويات IBC، بالكميات السائبة' },
  'corrosion-inhibitor': { name: 'مثبط التآكل (درجة حقول النفط)', desc: 'مواد كيميائية لحماية خطوط الأنابيب والمعدات', supply: 'مركّز أو مخفّف مسبقاً' },
  dea: { name: 'DEA (ثنائي إيثانول أمين)', desc: 'عامل لتحلية الغاز وإزالة الغازات الحمضية', supply: 'براميل وحاويات IBC وحاويات ISO وبالكميات السائبة' },
  deg: { name: 'DEG (ثنائي إيثيلين جلايكول) — درجة تجفيف الغاز', desc: 'عامل تجفيف ومثبط في معالجة الغاز', supply: 'براميل وحاويات IBC وبالكميات السائبة' },
  'degreaser-hd': { name: 'مزيل الشحوم HD', desc: 'مزيل شحوم صناعي للخدمة الشاقة لتنظيف المعدات', supply: 'بأساس مذيب أو بأساس مائي' },
  descalant: { name: 'مزيل الترسبات', desc: 'مادة كيميائية لإزالة رواسب الترسبات المعدنية', supply: 'مركّز أو جاهز للاستخدام' },
  'formic-acid': { name: 'حمض الفورميك', desc: 'حمض عضوي لسوائل الحفر والمعالجة الحمضية', supply: 'تركيزات 85% و94%' },
  'hydrazine-hydrate': { name: 'هيدرات الهيدرازين (درجة غلايات حقول النفط)', desc: 'كاسح أكسجين لمعالجة مياه الغلايات', supply: 'براميل وحاويات IBC بأغطية أمان' },
  'magnesium-oxide': { name: 'أكسيد المغنيسيوم', desc: 'مادة حرارية (مقاومة للحرارة العالية) ووسيط كيميائي', supply: 'درجتا الحرق الخفيف والحرق الكامل' },
  mdea: { name: 'MDEA (ميثيل ثنائي إيثانول أمين)', desc: 'مذيب انتقائي لمعالجة الغاز وإزالة الغازات الحمضية', supply: 'براميل وحاويات IBC وحاويات ISO وبالكميات السائبة' },
  mea: { name: 'MEA (أحادي إيثانول أمين) — درجة معالجة الغاز في حقول النفط', desc: 'أمين لإزالة CO2 وH2S من تيارات الغاز', supply: 'براميل وحاويات IBC وبالكميات السائبة' },
  meg: { name: 'MEG (أحادي إيثيلين جلايكول) — درجة تثبيط الهيدرات', desc: 'مثبط للهيدرات وعامل تجفيف', supply: 'براميل وحاويات IBC وحاويات ISO وبالكميات السائبة' },
  'methanol-tech': { name: 'الميثانول التقني (مثبط الهيدرات)', desc: 'مثبط للهيدرات ومانع تجمد لأنظمة الغاز', supply: 'براميل وحاويات IBC وحاويات ISO وبالكميات السائبة' },
  'potassium-carbonate': { name: 'كربونات البوتاسيوم', desc: 'ملح قلوي لمعالجة الغاز والعمليات الكيميائية', supply: 'أكياس 25 كغ، أكياس كبيرة' },
  'potassium-chloride': { name: 'كلوريد البوتاسيوم', desc: 'مثبط للطَّفل (السجّيل) في سوائل الحفر المائية', supply: 'أكياس 25 كغ و50 كغ، بالكميات السائبة' },
  'potassium-hydroxide': { name: 'هيدروكسيد البوتاسيوم (درجة سوائل الحفر)', desc: 'قاعدة قوية لضبط الرقم الهيدروجيني والتخليق الكيميائي', supply: 'قشور 90%، سائل 45–50%' },
  'potassium-iodide': { name: 'يوديد البوتاسيوم', desc: 'وسيط كيميائي وكاشف تحليلي', supply: 'عبوات 100 غ و500 غ و1 كغ، براميل 25 كغ' },
  'silica-gel-blue': { name: 'سيليكا جل زرقاء', desc: 'مادة مجففة مؤشِّرة للتحكم في الرطوبة', supply: 'أكياس 1 و5 و25 كغ، براميل' },
  'silica-gel-orange': { name: 'سيليكا جل برتقالية', desc: 'مادة مجففة متغيرة اللون لمراقبة الرطوبة', supply: 'أكياس 1 و5 و25 كغ، براميل' },
  'silica-gel-white': { name: 'سيليكا جل بيضاء', desc: 'مادة مجففة غير مؤشِّرة لامتصاص الرطوبة', supply: 'أكياس 25 كغ، براميل، أكياس كبيرة' },
  'soda-ash-dense': { name: 'رماد الصودا الكثيف (درجة سوائل الحفر)', desc: 'كربونات الصوديوم لضبط الرقم الهيدروجيني ومعالجة المياه', supply: 'أكياس 25 كغ و50 كغ، أكياس كبيرة' },
  'soda-ash-light': { name: 'رماد الصودا الخفيف (درجة صناعية)', desc: 'كربونات صوديوم منخفضة الكثافة لتطبيقات متنوعة', supply: 'أكياس 25 كغ و50 كغ، أكياس كبيرة' },
  'sodium-nitrate': { name: 'نترات الصوديوم', desc: 'عامل مؤكسد للعمليات الصناعية', supply: 'أكياس 25 كغ و50 كغ، بالكميات السائبة' },
  'sodium-nitrite': { name: 'نتريت الصوديوم', desc: 'مثبط تآكل وعامل مؤكسد', supply: 'أكياس 25 كغ، براميل، بالكميات السائبة' },
  'sodium-thiosulphate-liquid': { name: 'ثيوكبريتات الصوديوم السائلة', desc: 'عامل لإزالة الكلور ومعادِل', supply: 'براميل 25 و60 و200 لتر، حاويات IBC' },
  'solvent-naphtha': { name: 'النافثا المذيبة', desc: 'مذيب بترولي للتنظيف والمعالجة الصناعية', supply: 'درجات خفيفة ومتوسطة وثقيلة' },
  'surfactant-sodium-silicate': { name: 'خافض التوتر السطحي وسيليكات الصوديوم القلوية والمتعادلة', desc: 'عوامل نشطة سطحياً وسيليكات لتطبيقات الحفر', supply: 'براميل وحاويات IBC وبالكميات السائبة' },
  'tht-gas-odorant': { name: 'مادة إضافة الرائحة للغاز THT (رباعي هيدرو الثيوفين)', desc: 'رباعي هيدرو الثيوفين (THT) يُضاف إلى الغاز الطبيعي وغاز الوقود ليكشف التسرب برائحته — براميل 208 لترات مع شهادة تحليل، في عُمان والخليج', supply: 'براميل فولاذية 208 لترات مغطاة بالنيتروجين' },
  'demulsifier-oilfield': { name: 'مزيل الاستحلاب (كاسر مستحلبات النفط الخام)', desc: 'تركيبات مزيل استحلاب ذوّابة في الزيت لنزع الماء من النفط الخام وإزالة أملاحه — براميل وحاويات IBC لعمليات حقول النفط في عُمان والخليج', supply: 'براميل 208 لترات، حاويات IBC سعة 1,000 لتر' },
  'reverse-demulsifier': { name: 'مزيل الاستحلاب العكسي (مروِّق المياه المصاحبة)', desc: 'مزيل استحلاب عكسي ذوّاب في الماء لترويق مستحلبات الزيت في الماء في المياه المصاحبة — براميل وحاويات IBC لمشغّلي عُمان والخليج', supply: 'براميل 208 لترات، حاويات IBC سعة 1,000 لتر' },
};

const products = (oilfieldProducts as P[]).filter((p) => !p.details.canonicalOverride);
// A SKU added to oilfield.json without an AR row still gets listed (with its
// English name and description) instead of silently disappearing; add its row.
const rowOf = (id: string): Row => {
  if (AR[id]) return AR[id];
  const p = products.find((x) => x.id === id);
  return { name: p?.title ?? id, desc: p?.description ?? '', supply: 'عند الطلب' };
};
const ids = new Set(products.map((p) => p.id));
const grouped = GROUPS.map((g) => ({ title: g.title, items: g.ids.filter((id) => ids.has(id)) })).filter((g) => g.items.length);
const listed = new Set(GROUPS.flatMap((g) => g.ids));
const others = products.filter((p) => !listed.has(p.id)).map((p) => p.id);
if (others.length) grouped.push({ title: 'كيماويات حقول نفط أخرى', items: others });
const COUNT = products.length;

const faqs = [
  {
    question: 'ما كيماويات حقول النفط التي توردونها في عُمان؟',
    answer: `تورّد جلوبال كيميكالز ذ.م.م ${COUNT} منتجاً من كيماويات حقول النفط من مخزونها في مسقط: إضافات سوائل الحفر (البنتونيت وCMC وكلوريد البوتاسيوم ورماد الصودا وهيدروكسيد البوتاسيوم)، والمحاليل الملحية للإكمال وإصلاح الآبار (كلوريد الكالسيوم وبروميد الكالسيوم)، وأحماض التحفيز وإزالة الترسبات، وأمينات معالجة الغاز (MEA وDEA وMDEA)، والجلايكولات والميثانول للتجفيف والتحكم في الهيدرات، ومادة إضافة الرائحة للغاز THT، ومثبطات التآكل، ومزيلات الاستحلاب، وكواسح الأكسجين، ومذيبات التنظيف. تسرد الجداول في هذه الصفحة كل منتج مع تعبئته أو شكله.`,
  },
  {
    question: 'هل أنتم مسجلون في JSRS لدى PDO والمشغّلين الآخرين؟',
    answer: 'نعم. جلوبال كيميكالز ذ.م.م مسجلة في JSRS، نظام التسجيل المشترك للموردين الذي تعتمده شركات النفط والغاز في عُمان، وحاصلة على شهادة ISO 9001:2015. يرافق كل توريد شهادة تحليل للدفعة وصحيفة بيانات سلامة وفق نظام GHS.',
  },
  {
    question: 'ما الفرق بين MEA وDEA وMDEA في معالجة الغاز؟',
    answer: 'الثلاثة أمينات تزيل الغازات الحمضية من الغاز الطبيعي. MEA هو الأكثر تفاعلاً ويزيل CO2 وH2S معاً؛ وDEA يؤدي المهمة نفسها بطاقة أقل لإعادة التوليد؛ أما MDEA فانتقائي يمتص H2S أسرع من CO2، فيناسب المحطات التي تحتاج إلى إزالة H2S مع السماح بمرور جزء من CO2. نورّد الثلاثة في براميل وحاويات IBC وبالكميات السائبة، وDEA وMDEA أيضاً في حاويات ISO.',
  },
  {
    question: 'ما المحاليل الملحية للإكمال المتوفرة لديكم؟',
    answer: 'كلوريد الكالسيوم بدرجتيه اللامائية (94–97% CaCl2) والرقائق (74–77% CaCl2) لتحضير محاليل ملحية حتى نحو 11.6 رطل/غالون، مع محلول ملحي جاهز عند الطلب، وبروميد الكالسيوم مسحوقاً لا مائياً أو سائلاً بتركيز 52% لسوائل الإكمال وإصلاح الآبار الأعلى كثافة.',
  },
  {
    question: 'ما سرعة التوصيل إلى مواقع حقول النفط؟',
    answer: 'تُشحن الطلبات من مسقط في نفس اليوم داخل مسقط، وفي اليوم التالي إلى صحار، وخلال يومين إلى ثلاثة أيام إلى الدقم وصلالة، ويُجدول التوصيل إلى مناطق الامتياز النائية بالتنسيق مع الموقع. ونوصل أيضاً إلى الإمارات والسعودية وقطر والكويت والبحرين خلال 2–5 أيام عمل عبر شبكتنا اللوجستية الخاصة، مع مستندات المنشأ الخاصة بكل منتج.',
  },
];

const breadcrumbItems = [
  { name: 'الرئيسية', url: 'https://gcoman.com/' },
  { name: 'موردو الكيماويات في عُمان', url: 'https://gcoman.com/chemical-suppliers-oman' },
  { name: 'مورد كيماويات حقول النفط في عُمان', url: URL_AR },
];

const En = () => <span className="text-muted-foreground"> (بالإنجليزية)</span>;

const HubLink = ({ slug, label }: { slug: string; label: string }) => {
  const href = arHubHref(slug);
  return (
    <>
      <Link to={href.to} hrefLang={href.en ? 'en' : undefined} className="text-primary hover:underline">{label}</Link>
      {href.en && <En />}
    </>
  );
};

const OilfieldChemicalsOmanAr = () => (
  <div className="min-h-screen bg-background" dir="rtl" lang="ar">
    <SEO
      title="Oilfield Chemicals Supplier Oman | Drilling, Brines, Gas"
      description={`${COUNT} oilfield chemicals from Muscat stock: drilling fluids, completion brines, amines, glycols, demulsifiers, corrosion inhibitors. JSRS registered.`}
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
            <Badge className="mb-4 text-sm px-4 py-1.5">مسجلون في JSRS • ISO 9001:2015 • مخزون في مسقط • شهادة تحليل وصحيفة بيانات سلامة</Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
              مورد كيماويات حقول النفط في عُمان
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed speakable">
              تورّد جلوبال كيميكالز ذ.م.م {COUNT} منتجاً من كيماويات حقول النفط من مخزونها في مسقط لعمليات الحفر والإكمال
              والإنتاج ومعالجة الغاز في عُمان ودول الخليج: إضافات سوائل الحفر، والمحاليل الملحية من كلوريد الكالسيوم وبروميد
              الكالسيوم، وأحماض التحفيز، وأمينات معالجة الغاز، والجلايكولات والميثانول، ومزيلات الاستحلاب، ومثبطات التآكل،
              وكواسح الأكسجين. نحن مسجلون في JSRS وحاصلون على شهادة ISO 9001:2015، ويرافق كل توريد شهادة تحليل وصحيفة بيانات سلامة.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="gap-2" onClick={() => trackSelectContent('cta_button', 'oilfield_ar_whatsapp')}>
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
        <div className="container mx-auto px-4 max-w-6xl">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3 flex items-center gap-2">
            <Factory className="w-6 h-6 text-primary" /> ما كيماويات حقول النفط المستخدمة في كل عملية؟
          </h2>
          <p className="text-muted-foreground mb-8">يرتبط كل منتج بصفحته الخاصة التي تعرض المواصفات الكاملة.</p>
          <div className="space-y-10">
            {grouped.map((group) => (
              <div key={group.title}>
                <h3 className="text-xl font-semibold text-foreground mb-3">{group.title}</h3>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-sm text-right">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="px-4 py-2 font-semibold">المنتج</th>
                        <th className="px-4 py-2 font-semibold">الاستخدام</th>
                        <th className="px-4 py-2 font-semibold">يُورَّد على شكل</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.items.map((id) => {
                        const r = rowOf(id);
                        return (
                          <tr key={id} className="border-t border-border align-top">
                            <td className="px-4 py-2">
                              <Link to={`/ar/products/oilfield/${id}`} className="text-primary hover:underline font-medium">{r.name}</Link>
                            </td>
                            <td className="px-4 py-2 text-muted-foreground">{r.desc}</td>
                            <td className="px-4 py-2 text-muted-foreground">{r.supply}</td>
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
      </section>

      <section className="py-14 border-t bg-muted/20">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-2xl font-bold text-foreground mb-3 flex items-center gap-2">
            <FileCheck2 className="w-6 h-6 text-primary" /> ما التسجيل والمستندات المرافقة لكيماويات حقول النفط؟
          </h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            تشتري شركات النفط والغاز في عُمان من موردين مسجلين في JSRS؛ ونحن مسجلون وحاصلون على شهادة ISO 9001:2015،
            ونورّد شهادات التحليل وصحائف بيانات السلامة وفق نظام GHS مع كل دفعة. راجع{' '}
            <Link to="/blog/jsrs-chemical-supplier-pdo-oman" hrefLang="en" className="text-primary hover:underline">ماذا يعني التسجيل في JSRS لمشتري الكيماويات</Link>
            <En />.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            التوصيل في نفس اليوم داخل مسقط، وفي اليوم التالي إلى صحار، وخلال يومين إلى ثلاثة أيام إلى الدقم وصلالة، مع جدولة
            التوصيل إلى مناطق الامتياز النائية بالتنسيق مع الموقع، وخلال 2–5 أيام عمل عبر شبكتنا اللوجستية الخاصة إلى الإمارات
            والسعودية وقطر والكويت والبحرين. صفحات ذات صلة:{' '}
            <Link to="/ar/chemicals/duqm" className="text-primary hover:underline">الدقم</Link>،{' '}
            <Link to="/ar/chemicals/sohar" className="text-primary hover:underline">صحار</Link>،{' '}
            <HubLink slug="hydrochloric-acid-oman" label="حمض الهيدروكلوريك" />،{' '}
            <HubLink slug="caustic-soda-oman" label="الصودا الكاوية" />، و
            <Link to="/products/oilfield" hrefLang="en" className="text-primary hover:underline">كتالوج كيماويات حقول النفط الكامل</Link>
            <En />.
          </p>
          <p className="text-sm text-muted-foreground mt-4 flex items-center gap-2">
            <Mail className="w-4 h-4" /> للاستفسارات: <a href="mailto:info@gcoman.com" className="text-primary hover:underline">info@gcoman.com</a>
            — مسقط، سلطنة عُمان
          </p>
        </div>
      </section>

      <FAQSection faqs={faqs} heading="أسئلة شائعة عن كيماويات حقول النفط في عُمان" />
    </main>

    <Footer />
  </div>
);

export default OilfieldChemicalsOmanAr;
