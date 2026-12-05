import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { SEO } from '@/components/SEO';
import { FAQStructuredData, BreadcrumbStructuredData, SpeakableStructuredData } from '@/components/StructuredData';
import { FAQSection } from '@/components/FAQSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { trackSelectContent } from '@/components/GoogleAnalytics';
import { Phone, Mail, Truck, FileCheck2, Droplets, MessageCircle, Factory } from 'lucide-react';
import hubAr from '@/i18n/locales/hub-pages-ar.json';
import { arHubHref } from '@/lib/arHubs';

/**
 * Arabic water treatment chemicals hub —
 * /ar/chemical-supplier/water-treatment-chemicals-gcc (2026-11-27).
 *
 * Why: the /ar render of the English hub was noindex by design (Arabic SEO
 * model, CLAUDE.md) while its body was English. This is a full Arabic body;
 * its meta lives in hub-pages-ar.json, which makes the /ar URL indexable
 * through scripts/sync-ar-sitemap.mjs.
 *
 * Content rule: every fact restates WaterTreatmentChemicalsGcc.tsx — the
 * product table, the full-range list (same canonical SKUs, same order), the
 * GCC delivery table (2–5 business days, no routes), the desalination-train
 * table, documents, buyers and FAQs. Nothing new is claimed and no price is
 * published. When the English PRODUCTS / RANGE / MARKETS change, change these
 * too. Product and location links go to their /ar twins (all indexable);
 * category, umbrella and blog pages have no indexable /ar render, so they link
 * the English page marked "(بالإنجليزية)". Hub links go through arHubHref.
 */

const URL_EN = 'https://gcoman.com/chemical-supplier/water-treatment-chemicals-gcc';
const URL_AR = 'https://gcoman.com/ar/chemical-supplier/water-treatment-chemicals-gcc';
const meta = hubAr.hubPages['water-treatment-chemicals-gcc'];

const WHATSAPP_AR =
  'https://wa.me/96892772305?text=' +
  encodeURIComponent(
    'استفسار عن كيماويات معالجة المياه (gcoman.com). المنتجات: ___. الكمية الشهرية: ___. التعبئة: IBC / براميل / أكياس / بالكميات السائبة. مدينة ودولة التسليم: ___. الشركة: ___'
  );

type ProductRow = { name: string; spec: string; packs: string; link: string };

const products: ProductRow[] = [
  { name: 'بولي كلوريد الألمنيوم (PAC) سائل', spec: 'Al2O3 بنسبة 10–11%، القاعدية 40–90%، يعمل في نطاق رقم هيدروجيني 5–9', packs: 'حاويات IBC سعة 1,000 لتر (الكميات السائبة: اسأل مع طلب عرض السعر)', link: '/ar/products/water-treatment/pac-liquid' },
  { name: 'بولي كلوريد الألمنيوم (PAC) بودرة', spec: 'Al2O3 بنسبة 28–30%، القاعدية 40–90%', packs: 'أكياس 25 كغ', link: '/ar/products/water-treatment/pac-powder' },
  { name: 'كبريتات الألمنيوم (الشبّة)', spec: 'سائلة: Al2O3 بنسبة 8–9%؛ بودرة: Al2O3 بنسبة 17–18%', packs: 'حاويات IBC • بالكميات السائبة؛ أكياس 25 كغ و50 كغ', link: '/ar/products/water-treatment/aluminium-sulphate-liquid' },
  { name: 'كلوريد الحديديك 40%', spec: 'FeCl3 بنسبة 38–42%، يعمل في نطاق رقم هيدروجيني 4–11', packs: 'حاويات IBC • بالكميات السائبة', link: '/ar/products/water-treatment/ferric-chloride-liquid' },
  { name: 'البولي إلكتروليت (مادة مُلبِّدة)', spec: 'أنيوني وكاتيوني وغير أيوني؛ 0.1–10 أجزاء في المليون', packs: 'أكياس 25 كغ • مستحلب', link: '/ar/products/water-treatment/polyelectrolyte' },
  { name: 'هيبوكلوريت الصوديوم', spec: 'كلور متاح 12–15%', packs: 'براميل • حاويات IBC سعة 1,000 لتر • بالكميات السائبة', link: '/ar/products/water-treatment/sodium-hypochlorite' },
  { name: 'هيبوكلوريت الكالسيوم', spec: 'كلور متاح 65–75%، حبيبات', packs: 'براميل 25 كغ و45 كغ', link: '/ar/products/water-treatment/calcium-hypochlorite-water' },
  { name: 'مانع الترسب للتناضح العكسي', spec: '2–5 أجزاء في المليون في مياه تغذية التناضح العكسي؛ درجة الأغشية 3–8 أجزاء في المليون، حتى مؤشر لانجلير للتشبع (LSI) ‎+3.0', packs: 'براميل 25 كغ و200 كغ • حاويات IBC', link: '/ar/products/ro-chemicals/antiscalant-ro' },
  { name: 'منظفات أغشية التناضح العكسي', spec: 'منظف حمض الستريك (محلول جاهز للاستخدام 2–3%، رقم هيدروجيني 3–4)؛ منظف قلوي (محلول 0.5–2%، رقم هيدروجيني 11–12)؛ منظف للترسبات العامة (محلول 1–3%)', packs: 'براميل 25 كغ و200 كغ • حاويات IBC', link: '/ar/products/ro-chemicals/membrane-cleaner-ro' },
  { name: 'ميتابيسلفيت الصوديوم (لإزالة الكلور)', spec: 'Na2S2O5 بنسبة 96% كحد أدنى', packs: 'أكياس 25 كغ', link: '/ar/products/water-treatment/sodium-metabisulphite' },
  { name: 'الصودا الكاوية (سائلة وقشور)', spec: 'سائلة: NaOH بتركيز 32% أو 48% أو 50%؛ قشور 98–99%', packs: 'السائلة: جراكن 25 لتر • براميل 200 لتر • حاويات IBC سعة 1,000 لتر (الكميات السائبة عند الطلب)؛ القشور: أكياس 25 كغ', link: '/ar/products/water-treatment/caustic-soda-liquid' },
  { name: 'الجير المطفأ', spec: 'Ca(OH)2 بنسبة 90–96%', packs: 'أكياس 25 كغ و50 كغ • بالكميات السائبة', link: '/ar/products/water-treatment/hydrated-lime' },
  { name: 'رماد الصودا', spec: 'Na2CO3 بنسبة 99.2% كحد أدنى، كثيف وخفيف', packs: 'أكياس 25 كغ و50 كغ', link: '/ar/products/water-treatment/soda-ash-water' },
  { name: 'مثبط التآكل (للغلايات وأبراج التبريد)', spec: 'برامج الفوسفات والموليبدات والبرامج العضوية؛ 10–50 جزءاً في المليون', packs: 'براميل • حاويات IBC', link: '/ar/products/water-treatment/corrosion-inhibitor-water' },
  { name: 'مبيد حيوي (درجة معالجة المياه)', spec: 'مؤكسد وغير مؤكسد؛ 10–50 جزءاً في المليون', packs: 'براميل', link: '/ar/products/water-treatment/biocide-water' },
  { name: 'مانع الرغوة', spec: 'سيليكوني وغير سيليكوني؛ 10–100 جزء في المليون', packs: 'براميل', link: '/ar/products/water-treatment/antifoam-water' },
];

// Same canonical SKUs as the English RANGE, so every product keeps a hub link
// in both languages.
type RangeGroup = { title: string; category: string; items: { name: string; link: string }[] };
const range: RangeGroup[] = [
  {
    title: 'معالجة المياه',
    category: '/products/water-treatment',
    items: [
      { name: 'الكربون المنشط (درجة معالجة المياه)', link: '/ar/products/water-treatment/activated-carbon-water' },
      { name: 'مانع الترسب', link: '/ar/products/water-treatment/antiscalant-water' },
      { name: 'كربونات الكالسيوم (درجة معالجة المياه)', link: '/ar/products/water-treatment/calcium-carbonate-water' },
      { name: 'الصودا الكاوية قشور', link: '/ar/products/water-treatment/caustic-soda-flakes' },
      { name: 'الصودا الكاوية حبيبات', link: '/ar/products/water-treatment/caustic-soda-prills' },
      { name: 'حمض الستريك أحادي الهيدرات', link: '/ar/products/water-treatment/citric-acid-monohydrate' },
      { name: 'كبريتات النحاس السائلة', link: '/ar/products/water-treatment/copper-sulphate-liquid' },
      { name: 'إيثانول 99%', link: '/ar/products/water-treatment/ethanol-99' },
      { name: 'كبريتات الحديدوز', link: '/ar/products/water-treatment/ferrous-sulphate' },
      { name: 'حمض الهيدروكلوريك (HCl ‏30–33%)', link: '/ar/products/water-treatment/hydrochloric-acid-industrial' },
      { name: 'الملح الصناعي (كلوريد الصوديوم)', link: '/ar/products/water-treatment/sodium-chloride-industrial' },
      { name: 'شمع البارافين', link: '/ar/products/water-treatment/paraffin-wax' },
      { name: 'الفازلين (الهلام البترولي)', link: '/ar/products/water-treatment/petroleum-jelly' },
      { name: 'بيكربونات الصوديوم', link: '/ar/products/water-treatment/sodium-bicarbonate-water' },
      { name: 'بيسلفات / بيسلفيت الصوديوم', link: '/ar/products/water-treatment/sodium-bisulphate-bisulphite' },
      { name: 'هكساميتافوسفات الصوديوم', link: '/ar/products/water-treatment/sodium-hexametaphosphate' },
      { name: 'ميتاسيليكات الصوديوم', link: '/ar/products/water-treatment/sodium-meta-silicate' },
      { name: 'كبريتيت الصوديوم', link: '/ar/products/water-treatment/sodium-sulphite' },
      { name: 'حمض السلفاميك', link: '/ar/products/water-treatment/sulphamic-acid' },
      { name: 'فوسفات ثلاثي الصوديوم (TSP)', link: '/ar/products/water-treatment/tsp-water' },
    ],
  },
  {
    title: 'كيماويات أغشية التناضح العكسي',
    category: '/products/ro-chemicals',
    items: [
      { name: 'حمض الستريك السائل (درجة تنظيف أغشية التناضح العكسي)', link: '/ar/products/ro-chemicals/citric-acid-liquid-ro' },
      { name: 'منظف الأغشية القلوي (Membrane Alka Cleaner)', link: '/ar/products/ro-chemicals/membrane-alka-cleaner' },
      { name: 'مانع الترسب لأغشية التناضح العكسي', link: '/ar/products/ro-chemicals/membrane-antiscalant-ro' },
      { name: 'مزيل ترسبات أغشية التناضح العكسي (RO 222)', link: '/ar/products/ro-chemicals/ro-222-descaler' },
      { name: 'تخميل أنظمة التناضح العكسي (RO Passivation)', link: '/ar/products/ro-chemicals/ro-passivation' },
      { name: 'منظف قلوي أساسه هيدروكسيد الصوديوم (Alkaleen)', link: '/ar/products/ro-chemicals/sodium-hydroxide-alkaleen' },
    ],
  },
  {
    title: 'معالجة مياه التبريد والغلايات',
    category: '/products/cooling-water',
    items: [
      { name: 'مكافحة الطحالب', link: '/ar/products/cooling-water/algae-control' },
      { name: 'ألتريت 4000 (Altreat 4000)', link: '/ar/products/cooling-water/altreat-4000' },
      { name: 'سائل مانع الحشف', link: '/ar/products/cooling-water/antifouling-liquid' },
      { name: 'مبيد حيوي (درجة أبراج التبريد)', link: '/ar/products/cooling-water/biocide-cooling' },
      { name: 'مبيد حيوي لمياه المبرّدات ذات الدائرة المغلقة', link: '/ar/products/cooling-water/biocide-closed-loop-chiller' },
      { name: 'مبيد حيوي لمكافحة الأغشية الحيوية والليجيونيلا (Biological Guard)', link: '/ar/products/cooling-water/biological-guard-antifouling' },
      { name: 'مثبط الترسب للغلايات وأبراج التبريد (معالجة التحكم في العسر)', link: '/ar/products/cooling-water/hardness-control-boiler' },
      { name: 'مثبط التآكل Cool Water Treat', link: '/ar/products/cooling-water/cool-water-treat-corrosion' },
      { name: 'مانع الحشف لمياه التبريد Corro Guard', link: '/ar/products/cooling-water/corro-guard-antifoulant' },
      { name: 'مثبط التآكل للدائرة المغلقة', link: '/ar/products/cooling-water/corrosion-inhibitor-closed-loop' },
      { name: 'مكافحة الكائنات الدقيقة في أبراج التبريد (Micro Biocid)', link: '/ar/products/cooling-water/micro-biocid-cooling-water' },
    ],
  },
  {
    title: 'مثبطات التآكل وكواسح الأكسجين',
    category: '/products/corrosion-inhibitor',
    items: [
      { name: 'مثبط التآكل (درجة صناعية عامة)', link: '/ar/products/corrosion-inhibitor/corrosion-inhibitor-general' },
      { name: 'مثبط التآكل لأنظمة التبريد المغلقة', link: '/ar/products/corrosion-inhibitor/corrosion-inhibitor-closed-system' },
      { name: 'مثبط التآكل بالموليبدات لأنظمة التبريد المغلقة', link: '/ar/products/corrosion-inhibitor/corrosion-inhibitor-molybdate' },
      { name: 'مثبط التآكل لضواغط الغاز', link: '/ar/products/corrosion-inhibitor/corrosion-inhibitor-gas-compressor' },
      { name: 'مثبط التآكل لمنع صدأ المعادن', link: '/ar/products/corrosion-inhibitor/corrosion-inhibitor-rust-preventive' },
      { name: 'مثبط التآكل لمياه التبريد متعددة المعادن', link: '/ar/products/corrosion-inhibitor/corrosion-inhibitor-multi-metal' },
      { name: 'مثبط التآكل لدرجات الحرارة العالية (Corrosion Inhibitor 2000)', link: '/ar/products/corrosion-inhibitor/corrosion-inhibitor-2000' },
      { name: 'كاسح الأكسجين', link: '/ar/products/corrosion-inhibitor/oxygen-scavenger' },
      { name: 'رافع الرقم الهيدروجيني ومثبط التآكل', link: '/ar/products/corrosion-inhibitor/ph-booster-corrosion-inhibitor' },
      { name: 'موليبدات الصوديوم', link: '/ar/products/corrosion-inhibitor/sodium-molybdate' },
    ],
  },
];

const markets: { market: string; points: string; lead: string; link: string }[] = [
  { market: 'الإمارات', points: 'دبي والشارقة وأبوظبي ورأس الخيمة', lead: '2–5 أيام عمل', link: '/ar/chemicals/uae' },
  { market: 'السعودية', points: 'الدمام والخبر والجبيل؛ الرياض؛ جدة وينبع', lead: '2–5 أيام عمل', link: '/ar/chemicals/saudi-arabia' },
  { market: 'قطر', points: 'الدوحة ومسيعيد وراس لفان', lead: '2–5 أيام عمل', link: '/ar/chemicals/doha' },
  { market: 'الكويت', points: 'مدينة الكويت والشعيبة والأحمدي', lead: '2–5 أيام عمل', link: '/ar/chemicals/kuwait-city' },
  { market: 'البحرين', points: 'المنامة وسترة ومدينة سلمان الصناعية', lead: '2–5 أيام عمل', link: '/ar/chemicals/bahrain' },
  { market: 'عُمان', points: 'مسقط وصحار وصلالة والدقم', lead: 'مسقط في نفس اليوم؛ صحار في اليوم التالي؛ صلالة والدقم خلال يومين إلى ثلاثة أيام', link: '/ar/chemicals/muscat' },
];

const train: { stage: string; purpose: string; chemicals: string }[] = [
  { stage: 'مأخذ مياه البحر', purpose: 'الحد من الحشف الحيوي البحري على المصافي ومرشحات المعالجة الأولية', chemicals: 'هيبوكلوريت الصوديوم (مبيد حيوي مؤكسد)، مبيد حيوي غير مؤكسد' },
  { stage: 'التخثير والترويق', purpose: 'إزالة المواد العالقة والغرويات قبل المرشحات والأغشية', chemicals: 'PAC، كبريتات الألمنيوم، كلوريد الحديديك، البولي إلكتروليت' },
  { stage: 'إزالة الكلور قبل التناضح العكسي', purpose: 'إزالة الكلور الحر الذي يتلف أغشية البولي أميد', chemicals: 'ميتابيسلفيت الصوديوم، بيسلفيت الصوديوم' },
  { stage: 'تغذية التناضح العكسي', purpose: 'إبقاء أملاح الكالسيوم والمغنيسيوم والكبريتات والكربونات ذائبة دون أن تترسب', chemicals: 'مانع الترسب بجرعة 2–5 أجزاء في المليون (درجة الأغشية 3–8 أجزاء في المليون)' },
  { stage: 'تنظيف الأغشية في المكان (CIP)', purpose: 'إزالة الترسبات والأغشية الحيوية والمواد العضوية ضمن دورة الصيانة', chemicals: 'منظف حمض الستريك، المنظف القلوي، منظف الأغشية العام، مزيل ترسبات التناضح العكسي' },
  { stage: 'المعالجة اللاحقة وضبط الرقم الهيدروجيني', purpose: 'تصحيح الرقم الهيدروجيني والقلوية قبل التوزيع', chemicals: 'الصودا الكاوية، الجير المطفأ، رماد الصودا، بيكربونات الصوديوم' },
  { stage: 'أبراج التبريد والغلايات', purpose: 'حماية المعادن والحد من النمو الحيوي حيث يُعاد استخدام المياه المنتجة', chemicals: 'مثبط التآكل، المبيد الحيوي، مانع الرغوة، هكساميتافوسفات الصوديوم (لمياه التبريد فقط؛ يتحلل في الغلايات)، كبريتيت الصوديوم (كاسح الأكسجين في الغلايات)' },
];

const buyers = [
  'محطات تحلية مياه البحر والمياه قليلة الملوحة (التناضح العكسي والتبخير الوميضي متعدد المراحل والتقطير متعدد التأثير) ومقاولو تشغيلها وصيانتها',
  'مرافق المياه والصرف الصحي البلدية ومشغّلو محطات المعالجة',
  'شركات تبريد المناطق والتكييف وإدارة المرافق في دبي وأبوظبي والدوحة ومسقط',
  'مرافق محطات الكهرباء والبتروكيماويات والمصافي التي تشغّل الغلايات وأبراج التبريد',
  'الفنادق والمنتجعات والحدائق المائية التي تعالج المسابح ودوائر التبريد',
  'مصانع الأغذية والمشروبات والألبان التي تعالج مياه تغذية الغلايات ومياه العمليات',
];

const faqs = [
  {
    question: 'هل توردون كيماويات معالجة المياه إلى الإمارات؟',
    answer:
      'نعم. نوصل إلى دبي والشارقة وأبوظبي ورأس الخيمة والفجيرة والساحل الشرقي خلال 2–5 أيام عمل من مسقط عبر شبكتنا اللوجستية الخاصة. وللمواقع في المناطق الحرة (جافزا، ومدينة دبي الصناعية، وآيكاد، والمنطقة الحرة لمطار الشارقة الدولي (سيف زون)، وراكز) أرسل اسم المنطقة وبيانات رخصة الشركة مع الطلب، فتُجهَّز مستندات الدخول قبل الإرسال.',
  },
  {
    question: 'أي مادة مخثّرة تستخدمها محطات التحلية والمحطات البلدية في الخليج: PAC أم الشبّة؟',
    answer:
      'بولي كلوريد الألمنيوم هو المخثّر المعتاد في المعالجة الأولية بمحطات الخليج: يعمل في نطاق رقم هيدروجيني من 5 إلى 9، ويُورَّد سائلاً بنسبة Al2O3 ‏10–11% في حاويات IBC أو بودرة بنسبة 28–30%. وتبقى كبريتات الألمنيوم مستخدمة في المحطات التي صُممت أنظمة جرعاتها على أساسها، ويُختار كلوريد الحديديك 40% حين يكون الهدف إزالة الفوسفور أو تكييف الحمأة.',
  },
  {
    question: 'هل يمكن توصيل هيبوكلوريت الصوديوم من عُمان إلى السعودية؟',
    answer:
      'نعم. يُشحن هيبوكلوريت الصوديوم 12–15% في براميل وحاويات IBC سعة 1,000 لتر، ويصل إلى الدمام والخبر والجبيل والرياض خلال 2–5 أيام عمل عبر شبكتنا اللوجستية الخاصة. يفقد الهيبوكلوريت تركيزه بالحرارة، لذلك تُرسل الشحنات من مخزون حديث ويُؤرَّخ الكلور المتاح في شهادة التحليل. أما المواقع التي تخزّن الكلور لأشهر فتختار عادةً حبيبات هيبوكلوريت الكالسيوم 65–75%.',
  },
  {
    question: 'هل تُفرض رسوم استيراد على كيماويات معالجة المياه المشحونة من عُمان داخل الخليج؟',
    answer:
      'تعبر البضائع ذات المنشأ الخليجي المرفقة بشهادة منشأ خليجية في إطار الاتحاد الجمركي دون رسوم استيراد؛ أما البضائع التي نخزّنها من خارج الخليج، والتي سُدِّدت رسومها الجمركية عند دخولها الأول إلى دول الخليج، فترافقها مستندات الدخول التي تثبت السداد. ترافق كل شحنة مستندات المنشأ الخاصة بالدرجة الموردة (شهادة منشأ خليجية للمنتج المصنوع في دول مجلس التعاون) وفاتورة تجارية برموز النظام المنسق، وتكون شركتك هي المستورد المسجّل.',
  },
  {
    question: 'هل لديكم قائمة أسعار لكيماويات معالجة المياه؟',
    answer:
      'لا توجد قائمة أسعار ثابتة منشورة، لأن أسعار المخثّرات والهيبوكلوريت والصودا الكاوية تتغير مع أسواق المواد الخام وتعتمد على التعبئة والكمية. أرسل المنتج والمواصفة والكمية الشهرية وطريقة التعبئة ومدينة التسليم، ويصلك عرض السعر بالطن أو بالعبوة. وأرفق تحليل المياه إن أردت توصية بالجرعة معه.',
  },
  {
    question: 'هل موانع الترسب لأنظمة التناضح العكسي لديكم معتمدة لمياه الشرب؟',
    answer:
      'تُمنح شهادة NSF/ANSI 60 لكل درجة منتج على حدة، لا للمجموعة كلها. لمحطات مياه الشرب، اطلب منا أن نؤكد مع عرض السعر ما إذا كانت الدرجة المعروضة معتمدة وأن نرسل شهادتها. يُجرَّع مانع الترسب للتناضح العكسي بمعدل 2–5 أجزاء في المليون في مياه التغذية، أما درجة الأغشية فبمعدل 3–8 أجزاء في المليون، وتثبّط السيليكا حتى 200 جزء في المليون وتتحمل مؤشر لانجلير للتشبع حتى ‎+3.0. ترافق كل دفعة شهادة التحليل وصحيفة بيانات السلامة.',
  },
];

const breadcrumbItems = [
  { name: 'الرئيسية', url: 'https://gcoman.com/' },
  { name: 'موردو الكيماويات في الشرق الأوسط', url: 'https://gcoman.com/chemical-suppliers-middle-east' },
  { name: 'مورد كيماويات معالجة المياه في الخليج', url: URL_AR },
];

const relatedHubs = [
  { slug: 'poly-aluminium-chloride-oman', label: 'مخثّر PAC' },
  { slug: 'sodium-hypochlorite-oman', label: 'هيبوكلوريت الصوديوم' },
  { slug: 'caustic-soda-oman', label: 'الصودا الكاوية' },
  { slug: 'hydrochloric-acid-oman', label: 'حمض الهيدروكلوريك' },
];

const En = () => <span className="text-muted-foreground"> (بالإنجليزية)</span>;

const WaterTreatmentChemicalsGccAr = () => (
  <div className="min-h-screen bg-background" dir="rtl" lang="ar">
    <SEO
      title="Water Treatment Chemicals Supplier UAE, Saudi Arabia & GCC"
      description="PAC, ferric chloride, sodium & calcium hypochlorite, RO antiscalants, membrane cleaners and caustic soda from Muscat stock, delivered across the GCC in 2–5 business days. CoA, SDS, GCC CoO."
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
            <Badge className="mb-4 text-sm px-4 py-1.5">مخثّرات • هيبوكلوريت • موانع ترسب التناضح العكسي • مخزون في مسقط • ISO 9001:2015 • JSRS</Badge>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
              مورد كيماويات معالجة المياه للإمارات والسعودية ودول الخليج
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed speakable">
              تورّد جلوبال كيميكالز ذ.م.م كيماويات معالجة المياه من مخزونها في مسقط إلى محطات التحلية ومرافق المياه وشركات
              تبريد المناطق والفنادق والمواقع الصناعية في الإمارات والسعودية وقطر والكويت والبحرين وعُمان: مخثّرات PAC
              وكلوريد الحديديك، ومُلبِّدات البولي إلكتروليت، وهيبوكلوريت الصوديوم والكالسيوم، وموانع الترسب ومنظفات الأغشية لأنظمة
              التناضح العكسي، وميتابيسلفيت الصوديوم، والصودا الكاوية، والجير، ومثبطات التآكل. نوصل عبر شبكتنا اللوجستية الخاصة
              إلى جميع دول الخليج خلال 2–5 أيام عمل، وترافق كل شحنة شهادة تحليل، وصحيفة بيانات سلامة وفق نظام GHS (العربية عند
              الطلب)، ومستندات المنشأ الخاصة بكل منتج.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="gap-2" onClick={() => trackSelectContent('cta_button', 'wt_gcc_ar_whatsapp')}>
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
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3 flex items-center gap-2">
            <Droplets className="w-6 h-6 text-primary" /> ما كيماويات معالجة المياه التي توردونها إلى الخليج؟
          </h2>
          <p className="text-muted-foreground leading-relaxed mb-6">
            هذه المنتجات التي تطلبها محطات الخليج بكميات كبيرة، والمواصفات منقولة من صفحة كل منتج. المجموعة الكاملة في فئتي{' '}
            <Link to="/products/water-treatment" hrefLang="en" className="text-primary hover:underline">كيماويات معالجة المياه</Link>
            <En /> و
            <Link to="/products/ro-chemicals" hrefLang="en" className="text-primary hover:underline">كيماويات أغشية التناضح العكسي</Link>
            <En />.
          </p>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm text-right">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-2 font-semibold">المادة</th>
                  <th className="px-4 py-2 font-semibold">المواصفات</th>
                  <th className="px-4 py-2 font-semibold">التعبئة</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.link + p.name} className="border-t border-border align-top">
                    <td className="px-4 py-2">
                      <Link to={p.link} className="text-primary hover:underline font-medium">{p.name}</Link>
                    </td>
                    <td className="px-4 py-2 text-muted-foreground">{p.spec}</td>
                    <td className="px-4 py-2 text-muted-foreground">{p.packs}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            صفحات المنتجات مع إرشادات المناولة والجرعات والتسعير:{' '}
            {relatedHubs.map((h, i) => {
              const href = arHubHref(h.slug);
              return (
                <span key={h.slug}>
                  <Link to={href.to} hrefLang={href.en ? 'en' : undefined} className="text-primary hover:underline">{h.label}</Link>
                  {href.en && <En />}
                  {i < relatedHubs.length - 1 ? '، ' : '.'}
                </span>
              );
            })}{' '}
            الجرعات:{' '}
            <Link to="/tools/dosing-calculator" hrefLang="en" className="text-primary hover:underline">حاسبة جرعات الكلور وإزالة الكلور</Link>
            <En />.
          </p>

          <h3 className="text-xl font-semibold text-foreground mt-10 mb-3">مجموعة معالجة المياه الكاملة</h3>
          <p className="text-muted-foreground mb-4">
            جميع منتجات معالجة المياه والتناضح العكسي ومياه التبريد ومكافحة التآكل الأخرى التي نوردها من مخزون مسقط، مرتبة حسب الفئة.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            {range.map((g) => (
              <div key={g.title}>
                <h4 className="font-semibold text-foreground mb-2">
                  <Link to={g.category} hrefLang="en" className="hover:underline">{g.title}</Link>
                  <En />
                </h4>
                <ul className="space-y-1 text-sm">
                  {g.items.map((i) => (
                    <li key={i.link}>
                      <Link to={i.link} className="text-primary hover:underline">{i.name}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 border-t bg-muted/20">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3 flex items-center gap-2">
            <Truck className="w-6 h-6 text-primary" /> إلى أين توصلون كيماويات معالجة المياه في الخليج؟
          </h2>
          <p className="text-muted-foreground leading-relaxed mb-6 speakable">
            نخدم كل الأسواق من مستودع مسقط عبر شبكتنا اللوجستية الخاصة خلال 2–5 أيام عمل في أنحاء الخليج، مع تجميع حمولات
            البراميل وحاويات IBC والحاويات الكاملة لكل وجهة.
          </p>
          <div className="overflow-x-auto rounded-lg border border-border bg-background">
            <table className="w-full text-sm text-right">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-2 font-semibold">السوق</th>
                  <th className="px-4 py-2 font-semibold">نقاط التسليم</th>
                  <th className="px-4 py-2 font-semibold">مهلة التسليم من مسقط</th>
                </tr>
              </thead>
              <tbody>
                {markets.map((m) => (
                  <tr key={m.market} className="border-t border-border align-top">
                    <td className="px-4 py-2">
                      <Link to={m.link} className="text-primary hover:underline font-medium">{m.market}</Link>
                    </td>
                    <td className="px-4 py-2 text-muted-foreground">{m.points}</td>
                    <td className="px-4 py-2 text-muted-foreground">{m.lead}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="py-14 border-t">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3 flex items-center gap-2">
            <Factory className="w-6 h-6 text-primary" /> أي مادة كيميائية في أي مرحلة من محطة التحلية؟
          </h2>
          <p className="text-muted-foreground leading-relaxed mb-6">
            تبلغ ملوحة مياه التغذية في الخليج العربي عادةً 45,000–50,000 جزء في المليون من المواد الصلبة الذائبة الكلية، وهي أعلى
            من متوسط مياه البحر عالمياً، وتتجاوز حرارة مياه التغذية صيفاً 35 درجة مئوية بانتظام، فتتكوّن الترسبات وينمو
            الحشف الحيوي أسرع مما تفترضه البرامج المصممة لمحطات المحيط الأطلسي أو البحر المتوسط، ولذلك تُحدَّد جرعات مانع
            الترسب والمبيد الحيوي على هذا الأساس. تنطبق المراحل أدناه على محطات التناضح العكسي؛ أما محطات التبخير الوميضي
            متعدد المراحل (MSF) والتقطير متعدد التأثير (MED) فتستخدم كيمياء الكلورة عند المأخذ ومانع الترسب نفسها عند درجات
            حرارة أعلى، مع تخثير قليل أو من دونه.
          </p>
          <div className="overflow-x-auto rounded-lg border border-border bg-background">
            <table className="w-full text-sm text-right">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-2 font-semibold">المرحلة</th>
                  <th className="px-4 py-2 font-semibold">الغرض</th>
                  <th className="px-4 py-2 font-semibold">الكيماويات</th>
                </tr>
              </thead>
              <tbody>
                {train.map((s) => (
                  <tr key={s.stage} className="border-t border-border align-top">
                    <td className="px-4 py-2 font-medium text-foreground">{s.stage}</td>
                    <td className="px-4 py-2 text-muted-foreground">{s.purpose}</td>
                    <td className="px-4 py-2 text-muted-foreground">{s.chemicals}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            خلفية عن محطات المنطقة وكيميائها:{' '}
            <Link to="/blog/gcc-desalination-water-treatment-chemicals" hrefLang="en" className="text-primary hover:underline">
              كيماويات التحلية ومعالجة المياه في دول الخليج
            </Link>
            <En />.
          </p>
        </div>
      </section>

      <section className="py-14 border-t bg-muted/20">
        <div className="container mx-auto px-4 max-w-5xl grid md:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-3 flex items-center gap-2">
              <FileCheck2 className="w-6 h-6 text-primary" /> ما المستندات المرافقة لكل شحنة؟
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              شهادة تحليل للدفعة، وصحيفة بيانات سلامة وفق نظام GHS (العربية عند الطلب)، وصحيفة بيانات فنية، ومستندات المنشأ الخاصة بالدرجة الموردة
              (شهادة منشأ خليجية للمنتج المصنوع في دول مجلس التعاون)، وفاتورة تجارية برموز النظام المنسق. لمحطات مياه الشرب، اطلب منا أن نؤكد مع
              عرض السعر ما إذا كانت درجة مانع الترسب المعروضة حاصلة على شهادة NSF/ANSI 60. وللسعودية، اسأل مع طلب عرض السعر عن مستندات المطابقة
              (SASO) التي يقدّمها المستورد، وعن التصاريح التي تشترطها كل وجهة للمنتجات المصنفة بضائع خطرة (مثل الهيبوكلوريت
              والصودا الكاوية وكلوريد الحديديك). وتتوفر مستندات شهادة ISO 9001:2015 والتسجيل في JSRS لتأهيل الموردين.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-3">من يشتري منا كيماويات معالجة المياه في الخليج؟</h2>
            <ul className="space-y-2 text-muted-foreground list-disc pr-5">
              {buyers.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-14 border-t" id="bulk-supply">
        <div className="container mx-auto px-4 max-w-5xl">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">هل تنشرون قائمة أسعار لكيماويات معالجة المياه؟</h2>
          <p className="text-muted-foreground leading-relaxed mb-6 speakable">
            لا توجد قائمة ثابتة: أسعار المخثّرات والهيبوكلوريت والصودا الكاوية تتغير مع أسواق المواد الخام وتعتمد على التعبئة
            والكمية الشهرية. يصلك عرض السعر بالطن أو بالعبوة بعد استفسار يذكر المنتج والمواصفة والكمية الشهرية
            وطريقة التعبئة ومدينة التسليم. وللطلبات الشهرية الثابتة لبرامج المحطات، اسأل مع طلب عرض السعر عن تسعير الكميات.
          </p>
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="rounded-lg border border-border p-5">
              <h3 className="font-semibold text-foreground mb-2">التعبئة بالجملة</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                كلوريد الحديديك وهيبوكلوريت الصوديوم في حاويات IBC سعة 1,000 لتر أو بالكميات السائبة؛ وPAC السائل والصودا
                الكاوية السائلة في حاويات IBC سعة 1,000 لتر، والكميات السائبة عند الطلب (اسأل مع طلب عرض السعر)؛ والبودرة والحبيبات في أكياس 25 كغ و50 كغ على طبليات؛ وموانع الترسب ومنظفات الأغشية في
                براميل 25 كغ و200 كغ أو حاويات IBC. وتُنقل الحمولات المختلطة من المجموعة على الشاحنة نفسها.
              </p>
            </div>
            <div className="rounded-lg border border-border p-5">
              <h3 className="font-semibold text-foreground mb-2">ما المطلوب للحصول على توصية بالجرعة</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                تحليل مياه التغذية (المواد الصلبة الذائبة الكلية، والعسر، والقلوية، والسيليكا، والرقم الهيدروجيني)، وسعة
                المحطة، ونوع الأغشية أو النظام. ويرسل فريقنا الفني معدل الجرعة مع عرض السعر.
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button asChild size="lg" className="gap-2" onClick={() => trackSelectContent('cta_button', 'wt_gcc_ar_bulk_whatsapp')}>
              <a href={WHATSAPP_AR} target="_blank" rel="noopener noreferrer nofollow">
                <MessageCircle className="w-5 h-5" /> أرسل استفسارك عبر واتساب
              </a>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground mt-4 flex items-center gap-2">
            <Mail className="w-4 h-4" /> للاستفسارات: <a href="mailto:info@gcoman.com" className="text-primary hover:underline">info@gcoman.com</a>
            — مسقط، سلطنة عُمان
          </p>
        </div>
      </section>

      <section className="py-14 border-t">
        <div className="container mx-auto px-4 max-w-4xl">
          <h2 className="text-2xl font-bold text-foreground mb-3">توريد الكيماويات في الشرق الأوسط</h2>
          <p className="text-muted-foreground leading-relaxed">
            مهل التسليم والمستندات وبقية الكتالوج لكل سوق في صفحة{' '}
            <Link to="/chemical-suppliers-middle-east" hrefLang="en" className="text-primary hover:underline">موردو الكيماويات في الشرق الأوسط</Link>
            <En /> وصفحتي{' '}
            <Link to="/ar/chemicals/uae" className="text-primary hover:underline">الإمارات</Link> و
            <Link to="/ar/chemicals/saudi-arabia" className="text-primary hover:underline">السعودية</Link>. أما التوريد داخل
            عُمان ففي صفحة{' '}
            <Link to="/chemical-suppliers-oman" hrefLang="en" className="text-primary hover:underline">موردو الكيماويات في عُمان</Link>
            <En />.
          </p>
        </div>
      </section>

      <FAQSection faqs={faqs} heading="أسئلة شائعة عن كيماويات معالجة المياه في الخليج" />
    </main>

    <Footer />
  </div>
);

export default WaterTreatmentChemicalsGccAr;
