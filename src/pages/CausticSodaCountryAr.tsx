import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { SEO } from '@/components/SEO';
import { FAQStructuredData, BreadcrumbStructuredData, SpeakableStructuredData } from '@/components/StructuredData';
import { FAQSection } from '@/components/FAQSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { trackSelectContent } from '@/components/GoogleAnalytics';
import { Phone, Mail, Truck, FileCheck2, Factory, Scale, MessageCircle } from 'lucide-react';
import hubAr from '@/i18n/locales/hub-pages-ar.json';
import type { CausticCountryKey } from '@/pages/CausticSodaCountry';

/**
 * Arabic bodies for the two caustic soda export pages —
 * /ar/chemical-supplier/caustic-soda-<uae|saudi-arabia> (2026-11-27).
 * Same model as NitricAcidCountryAr.tsx / CalciumHypochloriteCountryAr.tsx: a
 * full Arabic body, so the page may pass arTitle / arDescription to <SEO> and
 * the /ar render becomes indexable with reciprocal hreflang (Arabic SEO model,
 * CLAUDE.md).
 *
 * Content rule: every fact restates the English page for the same country
 * (COUNTRIES / COMMON_FAQS / PACKS in CausticSodaCountry.tsx) — lead times,
 * delivery points, industrial areas, buyers, forms, strengths and packs,
 * UN 1823 / UN 1824, documents, FAQs. Nothing new is claimed; no price is
 * published. If an English fact changes, change it here too.
 *
 * Links go to /ar only where the /ar URL is in public/sitemap.xml (indexable);
 * otherwise to the English page, marked (بالإنجليزية).
 *
 * Meta lives in hub-pages-ar.json (`caustic-soda-<country>`), which
 * scripts/sync-ar-sitemap.mjs reads to decide the /ar URL is indexable.
 */

type CountryAr = {
  name: string; // used after في / إلى
  leadTime: string;
  intro: string;
  points: { place: string; time: string }[];
  zones: string[];
  industries: string[];
  documents: string;
  faqs: { question: string; answer: string }[];
  /** Indexable /ar location pages: the country first, then cities this page names. */
  locLinks: { to: string; label: string }[];
  alsoShipped: { to: string; label: string; en?: boolean }[];
  keywords: string;
};

const COUNTRIES_AR: Record<CausticCountryKey, CountryAr> = {
  uae: {
    name: 'الإمارات',
    leadTime: 'جميع الإمارات 2–5 أيام عمل',
    intro:
      'تورّد جلوبال كيميكالز ذ.م.م الصودا الكاوية (هيدروكسيد الصوديوم، NaOH) للمشترين في جميع أنحاء دولة الإمارات العربية المتحدة من مخزونها في مسقط: قشوراً وحبيبات للمصانع التي تُذيب محلولها بنفسها، وصودا سائلة بتركيز 32–50% للجرعات المستمرة، بالدرجة التقنية والدرجة الغذائية (E524). ونوصل عبر شبكتنا اللوجستية الخاصة إلى كل الإمارات خلال 2–5 أيام عمل.',
    points: [
      { place: 'الفجيرة والساحل الشرقي', time: '2–5 أيام عمل' },
      { place: 'دبي والشارقة', time: '2–5 أيام عمل' },
      { place: 'أبوظبي ومدينة أبوظبي الصناعية (ICAD)', time: '2–5 أيام عمل' },
      { place: 'رأس الخيمة والإمارات الشمالية', time: '2–5 أيام عمل' },
    ],
    zones: [
      'مجموعة كيزاد (KEZAD) بما فيها مدينة أبوظبي الصناعية (ICAD)',
      'المنطقة الحرة لجبل علي (JAFZA)',
      'مدينة دبي الصناعية',
      'المنطقة الحرة لمطار الشارقة الدولي (SAIF Zone)',
      'المنطقة الحرة بالفجيرة',
      'منطقة رأس الخيمة الاقتصادية (RAKEZ)',
    ],
    industries: [
      'مصانع الصابون والمنظفات — تصبين الدهون والزيوت ومعادلة حمض ألكيل بنزين السلفونيك الخطي (LABSA)',
      'محطات المياه والتحلية والصرف الصحي — تصحيح الرقم الهيدروجيني (pH) للمياه النافذة ومعادلة مياه الصرف',
      'خطوط بثق الألمنيوم وأنودته — الحفر الكيميائي والتنظيف',
      'مصانع الألبان والعصائر والمشروبات — المرحلة القلوية من التنظيف في المكان (CIP) بالدرجة الغذائية',
      'شركات إدارة المرافق ومقاولو تنظيف الخزانات — إزالة الشحوم الثقيلة',
    ],
    documents:
      'ترافق كل حمولة شهادة تحليل، وصحيفة بيانات سلامة وفق نظام GHS بالإنجليزية (والعربية عند الطلب)، وفاتورة تجارية مرمّزة بأكواد النظام المنسق (HS)، ومستندات المنشأ الخاصة بالدرجة الموردة (شهادة منشأ خليجية للمنتج المصنوع في دول مجلس التعاون). وللتسليم في المناطق الحرة، أرسل إلينا بيانات المنطقة ورخصة الشركة لنُعدّ مستندات البوابة قبل الإرسال.',
    faqs: [
      {
        question: 'ما مدة توصيل الصودا الكاوية إلى دبي أو أبوظبي؟',
        answer:
          'خلال 2–5 أيام عمل من مسقط إلى دبي والشارقة وأبوظبي والفجيرة والإمارات الشمالية، عبر شبكتنا اللوجستية الخاصة.',
      },
      {
        question: 'هل تورّدون قشور الصودا الكاوية في أكياس 25 كغ لمصانع الصابون والمنظفات في الإمارات؟',
        answer:
          'نعم. تُشحن القشور (98–99% هيدروكسيد الصوديوم) في أكياس 25 كغ وأكياس جامبو 1,000 كغ، والحبيبات (99%) في أكياس 25 كغ وأكياس جامبو 500 كغ. يستخدمها صانعو الصابون في التصبين، وصانعو المنظفات في معادلة حمض LABSA، ويمكن أن تُشحن مع مواد خام أخرى متوافقة على الشاحنة نفسها في حمولة مختلطة، معزولةً كما تشترط صحائف بيانات السلامة.',
      },
      {
        question: 'هل توجد رسوم جمركية على الصودا الكاوية المشحونة من عُمان إلى الإمارات؟',
        answer:
          'عُمان والإمارات عضوتان في الاتحاد الجمركي لدول مجلس التعاون الخليجي. تُخلَّص البضائع ذات المنشأ الخليجي المصحوبة بشهادة منشأ خليجية دون رسوم جمركية، أما الدرجات المستوردة التي سُدِّدت رسومها الجمركية عند دخولها الأول إلى دول المجلس فترافقها مستندات الدخول التي تثبت السداد. وفي الحالتين يتولى المستورد احتساب ضريبة القيمة المضافة على الاستيراد.',
      },
      {
        question: 'هل تورّدون صودا كاوية غذائية للتنظيف في المكان (CIP) في مصانع الألبان والمشروبات بالإمارات؟',
        answer:
          'نعم. تُورَّد الصودا الكاوية السائلة الغذائية (E524) بتركيز 30–50% هيدروكسيد الصوديوم ومعادن ثقيلة أقل من 5 أجزاء في المليون (ppm)، في عبوات 25 لتراً وبراميل 200 لتر وحاويات IBC سعة 1,000 لتر، للمرحلة القلوية من التنظيف في المكان، وتُستخدم عادةً بتركيز 0.5–2%. وترافق كل دفعة شهادة تحليلها.',
      },
    ],
    locLinks: [
      { to: '/ar/chemicals/uae', label: 'توريد الكيماويات إلى الإمارات' },
      { to: '/ar/chemicals/dubai', label: 'دبي' },
      { to: '/ar/chemicals/abu-dhabi', label: 'أبوظبي' },
      { to: '/ar/chemicals/sharjah', label: 'الشارقة' },
      { to: '/ar/chemicals/fujairah', label: 'الفجيرة' },
      { to: '/ar/chemicals/ras-al-khaimah', label: 'رأس الخيمة' },
    ],
    alsoShipped: [
      { to: '/ar/chemical-supplier/hydrochloric-acid-uae', label: 'حمض الهيدروكلوريك' },
      { to: '/ar/chemical-supplier/calcium-hypochlorite-uae', label: 'هيبوكلوريت الكالسيوم' },
      { to: '/ar/chemical-supplier/nitric-acid-uae', label: 'حمض النيتريك 68%' },
    ],
    keywords: 'مورد الصودا الكاوية في الإمارات، صودا كاوية دبي، هيدروكسيد الصوديوم الإمارات، صودا كاوية قشور، صودا كاوية سائلة',
  },
  'saudi-arabia': {
    name: 'السعودية',
    leadTime: 'الدمام والجبيل والرياض وجدة 2–5 أيام عمل',
    intro:
      'تصدّر جلوبال كيميكالز ذ.م.م الصودا الكاوية (هيدروكسيد الصوديوم، NaOH) إلى المملكة العربية السعودية من مخزونها في مسقط: قشوراً وحبيبات وصودا سائلة معبأة، بالدرجة التقنية والدرجة الغذائية (E524). ونوصل عبر شبكتنا اللوجستية الخاصة إلى المنطقة الشرقية والرياض وجدة خلال 2–5 أيام عمل. والمملكة تنتج الصودا الكاوية محلياً، ونحن نخدم المشترين الذين يريدون مصدراً خليجياً ثانياً، أو الأشكال المعبأة، أو الدرجة الغذائية، أو الصودا الكاوية على الشاحنة نفسها مع بقية كيماوياتهم المتوافقة، معزولةً كما تشترط صحائف بيانات السلامة.',
    points: [
      { place: 'الدمام والخبر والجبيل', time: '2–5 أيام عمل' },
      { place: 'الرياض', time: '2–5 أيام عمل' },
      { place: 'جدة وينبع', time: '2–5 أيام عمل' },
    ],
    zones: [
      'مدينة الجبيل الصناعية',
      'المدينتان الصناعيتان الثانية والثالثة بالدمام',
      'المدينة الصناعية الثانية بالرياض',
      'الخرج',
      'المدينة الصناعية بجدة',
      'مدينة ينبع الصناعية',
    ],
    industries: [
      'مصانع الأغذية والألبان وتعبئة التمور — صودا كاوية غذائية للتنظيف في المكان (CIP)، وتقشير الفواكه والخضروات بالمحلول القلوي',
      'مصانع الصابون والمنظفات ومنتجات التنظيف — قشور وحبيبات للتصبين والمعادلة',
      'محطات المياه ومياه الصرف — تصحيح الرقم الهيدروجيني (pH) ومعادلة مياه الصرف',
      'صيانة المصافي ومصانع البتروكيماويات — الغسيل القلوي وتنظيف الخطوط',
      'مصانع تشطيب المعادن والألمنيوم — الحفر الكيميائي وإزالة الشحوم',
    ],
    documents:
      'ترافق كل شحنة شهادة تحليل، وصحيفة بيانات سلامة وفق نظام GHS بالإنجليزية (والعربية عند الطلب)، وفاتورة تجارية مرمّزة بأكواد النظام المنسق (HS)، ومستندات المنشأ الخاصة بالدرجة الموردة (شهادة منشأ خليجية للمنتج المصنوع في دول مجلس التعاون)، وندعم مستندات المطابقة التي يقدّمها المستورد. أخبرنا بالاستخدام النهائي وبيانات المرسَل إليه عند الاستفسار.',
    faqs: [
      {
        question: 'كم تستغرق الصودا الكاوية من عُمان إلى الدمام أو الرياض؟',
        answer:
          'خلال 2–5 أيام عمل من مسقط إلى الدمام والخبر والجبيل والرياض وجدة وينبع، عبر شبكتنا اللوجستية الخاصة.',
      },
      {
        question: 'السعودية تنتج الصودا الكاوية محلياً، فلماذا الشراء من عُمان؟',
        answer:
          'يورّد المنتجون السعوديون الصودا الكاوية سائلةً وصلبةً، ومعظمها لكبار المشترين بعقود. أما نحن فنمنح المصانع مصدراً خليجياً ثانياً: قشوراً وحبيبات في أكياس 25 كغ، وصودا سائلة معبأة في عبوات وبراميل وحاويات IBC، ودرجة غذائية (E524) مع شهادات للدفعات، وحمولات مختلطة تضع الصودا الكاوية على الشاحنة نفسها مع مواد خام أخرى متوافقة، بمعزل عن الأحماض كما تشترط صحائف بيانات السلامة.',
      },
      {
        question: 'هل أحتاج إلى وكيل سعودي لاستيراد الصودا الكاوية من عُمان؟',
        answer:
          'بالنسبة لمعظم الكيماويات الصناعية المتنقلة بين دول مجلس التعاون الخليجي، لا: تنتقل البضائع بين دول المجلس في إطار الاتحاد الجمركي. شركتك هي المستورد المسجَّل، ونحن نُعدّ المستندات التجارية وندعم مستندات المطابقة التي يقدّمها المستورد.',
      },
    ],
    locLinks: [
      { to: '/ar/chemicals/saudi-arabia', label: 'توريد الكيماويات إلى السعودية' },
      { to: '/ar/chemicals/dammam', label: 'الدمام' },
      { to: '/ar/chemicals/jubail', label: 'الجبيل' },
      { to: '/ar/chemicals/riyadh', label: 'الرياض' },
      { to: '/ar/chemicals/jeddah', label: 'جدة' },
      { to: '/ar/chemicals/yanbu', label: 'ينبع' },
    ],
    alsoShipped: [
      { to: '/ar/chemical-supplier/hydrochloric-acid-saudi-arabia', label: 'حمض الهيدروكلوريك' },
      { to: '/ar/chemical-supplier/nitric-acid-saudi-arabia', label: 'حمض النيتريك 68%' },
    ],
    keywords: 'مورد الصودا الكاوية في السعودية، صودا كاوية الدمام، صودا كاوية الرياض، هيدروكسيد الصوديوم السعودية، صودا كاوية قشور',
  },
};

const COUNTRY_ORDER: CausticCountryKey[] = ['uae', 'saudi-arabia'];

const COMMON_FAQS_AR = (name: string) => [
  {
    question: `ما درجات الصودا الكاوية التي يمكنكم توريدها إلى ${name}؟`,
    answer:
      'قشور 98–99% هيدروكسيد الصوديوم (رطوبة أقل من 1%، وكربونات الصوديوم أقل من 0.8%)؛ وحبيبات 99% كحد أدنى على شكل كريات 0.5–1.0 مم؛ وسائلة بتركيز 32% أو 48% أو 50% (وزن نوعي نحو 1.35–1.52)؛ وكلها بالدرجة التقنية، وتتوفر القشور والسائلة أيضاً بالدرجة الغذائية (E524). رقم CAS هو 1310-73-2.',
  },
  {
    question: `كيف تُنقل الصودا الكاوية إلى ${name}؟`,
    answer:
      'تُنقل الصودا الكاوية الصلبة (القشور والحبيبات) تحت رقم الأمم المتحدة UN 1823، ومحلولها تحت UN 1824، وكلاهما من الفئة 8 (مادة أكّالة)، ومجموعة التعبئة الثانية (PG II). تُنقل الأكياس محكمة الإغلاق وجافة، لأن الصودا الكاوية تمتص الرطوبة وثاني أكسيد الكربون من الهواء، أما السائلة فتُنقل في عبوات وبراميل وحاويات IBC من البولي إيثيلين عالي الكثافة (HDPE) معتمدة من الأمم المتحدة. وتُحفظ الصودا الكاوية بمعزل عن الأحماض وعن الألمنيوم والزنك والقصدير، لأنها تهاجم هذه المعادن.',
  },
];

const PACKS_AR = [
  { grade: 'قشور (تقنية وغذائية E524)', strength: '98–99% هيدروكسيد الصوديوم', packs: 'أكياس 25 كغ · أكياس جامبو 1,000 كغ', link: '/ar/products/water-treatment/caustic-soda-flakes' },
  { grade: 'حبيبات (تقنية)', strength: '99% كحد أدنى، 0.5–1.0 مم', packs: 'أكياس PP سعة 25 كغ · أكياس جامبو 500 كغ', link: '/ar/products/water-treatment/caustic-soda-prills' },
  { grade: 'سائلة (تقنية)', strength: '32% · 48% · 50%', packs: 'عبوات 25 لتراً · براميل 200 لتر · حاويات IBC سعة 1,000 لتر · بالكميات السائبة عند الطلب', link: '/ar/products/water-treatment/caustic-soda-liquid' },
  { grade: 'سائلة (غذائية E524)', strength: '30–50%', packs: 'عبوات 25 لتراً · براميل 200 لتر · حاويات IBC سعة 1,000 لتر', link: '/ar/products/food-beverage/caustic-soda-liquid-food' },
];

const whatsAppAr = (name: string) =>
  'https://wa.me/96892772305?text=' +
  encodeURIComponent(
    `استفسار عن الصودا الكاوية إلى ${name} (gcoman.com). الشكل: قشور / حبيبات / سائلة ___. الدرجة: تقنية / غذائية ___. الكمية: ___. مدينة التسليم: ___. الشركة: ___`
  );

const CausticSodaCountryAr = ({ country }: { country: CausticCountryKey }) => {
  const c = COUNTRIES_AR[country];
  const meta = hubAr.hubPages[`caustic-soda-${country}` as keyof typeof hubAr.hubPages];
  const urlEn = `https://gcoman.com/chemical-supplier/caustic-soda-${country}`;
  const urlAr = `https://gcoman.com/ar/chemical-supplier/caustic-soda-${country}`;
  const faqs = [...c.faqs, ...COMMON_FAQS_AR(c.name)];
  const breadcrumbItems = [
    { name: 'الرئيسية', url: 'https://gcoman.com/' },
    { name: 'مورد الصودا الكاوية في عُمان', url: 'https://gcoman.com/ar/chemical-supplier/caustic-soda-oman' },
    { name: `مورد الصودا الكاوية في ${c.name}`, url: urlAr },
  ];
  const [countryLink, ...cityLinks] = c.locLinks;

  return (
    <div className="min-h-screen bg-background" dir="rtl" lang="ar">
      {/* canonical/ogUrl are authored as the English URL; on /ar the SEO
          component self-canonicalises and emits en/ar/x-default hreflang. */}
      <SEO
        title={meta.metaTitle}
        description={meta.metaDescription}
        arTitle={meta.metaTitle}
        arDescription={meta.metaDescription}
        keywords={c.keywords}
        ogUrl={urlEn}
        canonical={urlEn}
      />
      <FAQStructuredData faqs={faqs} />
      <BreadcrumbStructuredData items={breadcrumbItems} />
      <SpeakableStructuredData url={urlAr} cssSelector={['h1', 'h2', '.speakable']} />
      <Navigation />

      <main id="main-content">
        <section className="pt-28 md:pt-36 pb-14 bg-gradient-to-br from-primary/10 via-background to-secondary/5">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <Badge className="mb-4 text-sm px-4 py-1.5">NaOH قشور · حبيبات · سائلة • {c.leadTime} • ISO 9001:2015 • JSRS</Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">مورد الصودا الكاوية في {c.name}</h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed speakable">{c.intro}</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="gap-2" onClick={() => trackSelectContent('cta_button', `caustic_${country}_ar_whatsapp`)}>
                  <a href={whatsAppAr(c.name)} target="_blank" rel="noopener noreferrer nofollow">
                    <MessageCircle className="w-5 h-5" /> اطلب عرض سعر عبر واتساب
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
            <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-3 flex items-center gap-2">
                  <Truck className="w-6 h-6 text-primary" /> كيف تصل الصودا الكاوية إلى {c.name}؟
                </h2>
                <p className="text-muted-foreground mb-4">نوصل عبر شبكتنا اللوجستية الخاصة إلى جميع دول الخليج خلال 2–5 أيام عمل.</p>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-sm text-right">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="px-4 py-2 font-semibold">نقطة التسليم</th>
                        <th className="px-4 py-2 font-semibold">مهلة التسليم من مسقط</th>
                      </tr>
                    </thead>
                    <tbody>
                      {c.points.map((p) => (
                        <tr key={p.place} className="border-t border-border">
                          <td className="px-4 py-2 font-medium text-foreground">{p.place}</td>
                          <td className="px-4 py-2 text-muted-foreground">{p.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-sm text-muted-foreground mt-4">المناطق الصناعية المخدومة: {c.zones.join('، ')}.</p>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-3 flex items-center gap-2">
                  <Factory className="w-6 h-6 text-primary" /> من يستخدم الصودا الكاوية في {c.name}؟
                </h2>
                <ul className="space-y-2 text-muted-foreground list-disc pr-5">
                  {c.industries.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 border-t bg-muted/20">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">ما أشكال الصودا الكاوية وأحجام التعبئة المتوفرة للتوريد إلى {c.name}؟</h2>
              <div className="overflow-x-auto rounded-lg border border-border bg-background">
                <table className="w-full text-sm text-right">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-2 font-semibold">الشكل</th>
                      <th className="px-4 py-2 font-semibold">التركيز</th>
                      <th className="px-4 py-2 font-semibold">التعبئة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PACKS_AR.map((p) => (
                      <tr key={p.grade} className="border-t border-border align-top">
                        <td className="px-4 py-2">
                          <Link to={p.link} className="text-primary hover:underline font-medium">{p.grade}</Link>
                        </td>
                        <td className="px-4 py-2 text-muted-foreground">{p.strength}</td>
                        <td className="px-4 py-2 text-muted-foreground">{p.packs}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h2 className="text-2xl font-bold text-foreground mt-10 mb-3 flex items-center gap-2">
                <Scale className="w-6 h-6 text-primary" /> قشور أم سائلة لشحنة التصدير؟
              </h2>
              <p className="text-muted-foreground leading-relaxed max-w-3xl speakable">
                الكيلوغرام الواحد من القشور أو الحبيبات يعطي كيلوغرامين من محلول 50%، فشاحنة الصودا الصلبة تحمل نحو ضعف كمية
                هيدروكسيد الصوديوم التي يحملها الوزن نفسه من السائلة 50%، وثلاثة أضعاف ما تحمله السائلة 32%. وتناسب الصودا
                الصلبة المصانع المجهزة بخزان إذابة، والمشترين الذين يريدون مخزوناً يبقى صالحاً شهوراً إذا حُفظ محكم الإغلاق وجافاً.
                أما السائلة فتناسب الجرعات المستمرة بمضخة قياس، فلا أكياس ولا خزان إذابة، وإن كان تخفيف السائلة 48–50% يطلق حرارة
                هو الآخر. وتطلق إذابة هيدروكسيد الصوديوم حرارة تكفي لغليان كمية صغيرة من الماء، لذا تُضاف المادة الصلبة ببطء إلى ماء
                بارد، وتُضاف الصودا الكاوية إلى الماء، ولا يُضاف الماء إليها أبداً.
              </p>
              <h2 className="text-2xl font-bold text-foreground mt-10 mb-3 flex items-center gap-2">
                <FileCheck2 className="w-6 h-6 text-primary" /> ما المستندات المرافقة لكل شحنة؟
              </h2>
              <p className="text-muted-foreground leading-relaxed max-w-3xl">{c.documents}</p>
            </div>
          </div>
        </section>

        <section className="py-14 border-t">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold text-foreground mb-3">المواصفات والدرجات وصفحات ذات صلة</h2>
              <p className="text-muted-foreground leading-relaxed">
                المقارنة الكاملة بين القشور والحبيبات والسائلة، مع الاستخدامات حسب القطاع، على صفحة{' '}
                <Link to="/ar/chemical-supplier/caustic-soda-oman" className="text-primary hover:underline">مورد الصودا الكاوية في عُمان</Link>.
                {' '}لبقية الكيماويات المشحونة إلى {c.name}، راجع صفحة{' '}
                <Link to={countryLink.to} className="text-primary hover:underline">{countryLink.label}</Link>
                {cityLinks.length > 0 && (
                  <>
                    {' '}وصفحات المدن:{' '}
                    {cityLinks.map((l, i) => (
                      <span key={l.to}>
                        <Link to={l.to} className="text-primary hover:underline">{l.label}</Link>
                        {i < cityLinks.length - 1 ? '، ' : ''}
                      </span>
                    ))}
                  </>
                )}
                .{' '}الصودا الكاوية إلى{' '}
                {COUNTRY_ORDER.filter((k) => k !== country).map((k) => (
                  <Link key={k} to={`/ar/chemical-supplier/caustic-soda-${k}`} className="text-primary hover:underline">{COUNTRIES_AR[k].name}</Link>
                ))}
                .{' '}ونشحن أيضاً إلى {c.name}:{' '}
                {c.alsoShipped.map((s, i) => (
                  <span key={s.to}>
                    {i > 0 && '، '}
                    <Link to={s.to} className="text-primary hover:underline">{s.label}</Link>
                    {s.en && ' (بالإنجليزية)'}
                  </span>
                ))}
                .
              </p>
              <p className="text-sm text-muted-foreground mt-4 flex items-center gap-2">
                <Mail className="w-4 h-4" /> للاستفسارات: <a href="mailto:info@gcoman.com" className="text-primary hover:underline">info@gcoman.com</a>
                — <span dir="ltr">+968 9277 2305</span> — مسقط، سلطنة عُمان
              </p>
            </div>
          </div>
        </section>

        <FAQSection faqs={faqs} heading={`أسئلة شائعة عن الصودا الكاوية في ${c.name}`} />
      </main>

      <Footer />
    </div>
  );
};

export default CausticSodaCountryAr;
