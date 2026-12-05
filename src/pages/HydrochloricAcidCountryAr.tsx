import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { SEO } from '@/components/SEO';
import { FAQStructuredData, BreadcrumbStructuredData, SpeakableStructuredData } from '@/components/StructuredData';
import { FAQSection } from '@/components/FAQSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { trackSelectContent } from '@/components/GoogleAnalytics';
import { Phone, Mail, Truck, FileCheck2, Factory, ShieldAlert, MessageCircle } from 'lucide-react';
import hubAr from '@/i18n/locales/hub-pages-ar.json';
import { arHubHref } from '@/lib/arHubs';
import type { HclCountryKey } from '@/pages/HydrochloricAcidCountry';

/**
 * Arabic bodies for the two hydrochloric acid export pages —
 * /ar/chemical-supplier/hydrochloric-acid-<uae|saudi-arabia> (2026-11-27).
 * Same model as NitricAcidCountryAr.tsx / CalciumHypochloriteCountryAr.tsx: a
 * full Arabic body, so the page may pass arTitle / arDescription to <SEO> and
 * the /ar render becomes indexable with reciprocal hreflang (Arabic SEO model,
 * CLAUDE.md).
 *
 * Content rule: every fact restates the English page for the same country
 * (COUNTRIES / COMMON_FAQS / PACKS in HydrochloricAcidCountry.tsx) — lead
 * times, delivery points, industrial areas, buyers, grades and packs, UN 1789,
 * segregation, documents, FAQs. Nothing new is claimed; no price is published.
 * If an English fact changes, change it here too.
 *
 * Links go to /ar only where the /ar URL is in public/sitemap.xml (indexable);
 * otherwise to the English page, marked (بالإنجليزية). The breadcrumb parent
 * is the country location page; the HCl Oman hub link goes through arHubHref
 * (its /ar twin has been indexable since 2026-11-27).
 *
 * Meta lives in hub-pages-ar.json (`hydrochloric-acid-<country>`), which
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

const COUNTRIES_AR: Record<HclCountryKey, CountryAr> = {
  uae: {
    name: 'الإمارات',
    leadTime: 'جميع الإمارات 2–5 أيام عمل',
    intro:
      'تورّد جلوبال كيميكالز ذ.م.م حمض الهيدروكلوريك (HCl، ويُعرف أيضاً بحمض كلور الماء وبحمض المورياتيك) للمشترين في جميع أنحاء دولة الإمارات العربية المتحدة من مخزونها في مسقط: الدرجة التقنية بتركيز 30–33% وزناً لإزالة الترسبات وتجديد الراتنجات والتخليل وضبط الرقم الهيدروجيني (pH)، والدرجة المخبرية بتركيز 36–38%. ونوصل عبر شبكتنا اللوجستية الخاصة إلى كل الإمارات خلال 2–5 أيام عمل.',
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
      'تبريد المناطق وإدارة المرافق — إزالة الترسبات من المبرّدات (التشيلرات) والمبادلات الحرارية وأبراج التبريد',
      'محطات التحلية والطاقة — تجديد راتنجات التبادل الكاتيوني وتنظيف أغشية التناضح العكسي (RO)',
      'تصنيع الصلب والجلفنة — التخليل قبل الطلاء',
      'محطات المياه ومياه الصرف — معادلة مياه الصرف القلوية',
      'صيانة المسابح والمباني — خفض الرقم الهيدروجيني (pH) وتنظيف أعمال الحجر والطابوق، باسم حمض المورياتيك',
    ],
    documents:
      'ترافق كل حمولة شهادة تحليل، وصحيفة بيانات سلامة وفق نظام GHS بالإنجليزية (والعربية عند الطلب)، وفاتورة تجارية مرمّزة بأكواد النظام المنسق (HS)، ومستندات المنشأ الخاصة بالدرجة الموردة (شهادة منشأ خليجية للمنتج المصنوع في دول مجلس التعاون). وللتسليم في المناطق الحرة، أرسل إلينا بيانات المنطقة ورخصة الشركة لنُعدّ مستندات البوابة قبل الإرسال.',
    faqs: [
      {
        question: 'ما مدة توصيل حمض الهيدروكلوريك إلى دبي أو أبوظبي؟',
        answer:
          'خلال 2–5 أيام عمل من مسقط إلى دبي والشارقة وأبوظبي والفجيرة والإمارات الشمالية، عبر شبكتنا اللوجستية الخاصة.',
      },
      {
        question: 'هل تورّدون حمض الهيدروكلوريك لإزالة الترسبات من المبرّدات وأبراج التبريد في الإمارات؟',
        answer:
          'نعم. يشتري مقاولو إدارة المرافق وتبريد المناطق الدرجة التقنية 30–33% في عبوات 35 كغ أو براميل 200–220 لتراً، ويزيلون الترسبات بمحاليل مخففة بتركيز 5–10% مضاف إليها مثبّط تآكل، إذ يحمي المثبّط الفولاذ بينما يذيب الحمض ترسبات الكربونات. والتزم بحدود التوافق التي يحددها صانع المعدات.',
      },
      {
        question: 'هل توجد رسوم جمركية على حمض الهيدروكلوريك المشحون من عُمان إلى الإمارات؟',
        answer:
          'عُمان والإمارات عضوتان في الاتحاد الجمركي لدول مجلس التعاون الخليجي، لذا تُخلَّص البضائع ذات المنشأ الخليجي المصحوبة بشهادة منشأ خليجية دون رسوم جمركية، مع بقاء ضريبة القيمة المضافة على الاستيراد مسؤولية المستورد. أما المنتج المستورد الذي سُدِّدت رسومه الجمركية عند دخوله الأول إلى دول المجلس فترافقه مستندات الدخول التي تثبت السداد.',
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
      { to: '/ar/chemical-supplier/caustic-soda-uae', label: 'الصودا الكاوية' },
      { to: '/ar/chemical-supplier/calcium-hypochlorite-uae', label: 'هيبوكلوريت الكالسيوم' },
      { to: '/ar/chemical-supplier/nitric-acid-uae', label: 'حمض النيتريك 68%' },
    ],
    keywords: 'مورد حمض الهيدروكلوريك في الإمارات، حمض الهيدروكلوريك دبي، حمض كلور الماء الإمارات، حمض المورياتيك، حمض الهيدروكلوريك 33%',
  },
  'saudi-arabia': {
    name: 'السعودية',
    leadTime: 'الدمام والجبيل والرياض وجدة 2–5 أيام عمل',
    intro:
      'تصدّر جلوبال كيميكالز ذ.م.م حمض الهيدروكلوريك (HCl، حمض كلور الماء) إلى المملكة العربية السعودية من مخزونها في مسقط: الدرجة التقنية بتركيز 30–33% وزناً في عبوات وبراميل وحاويات IBC وبالكميات السائبة، والدرجة المخبرية بتركيز 36–38%. ونوصل عبر شبكتنا اللوجستية الخاصة إلى المنطقة الشرقية والرياض وجدة خلال 2–5 أيام عمل، ويمكن أن يُشحن الحمض على الشاحنة نفسها مع الكيماويات الأخرى التي يشتريها المصنع منا، معزولاً في عبواته المحكمة الخاصة.',
    points: [
      { place: 'الدمام والخبر والجبيل', time: '2–5 أيام عمل' },
      { place: 'الرياض', time: '2–5 أيام عمل' },
      { place: 'جدة وينبع', time: '2–5 أيام عمل' },
    ],
    zones: [
      'مدينة الجبيل الصناعية',
      'المدينتان الصناعيتان الثانية والثالثة بالدمام',
      'المدينة الصناعية الثانية بالرياض',
      'المدينة الصناعية بجدة',
      'مدينة ينبع الصناعية',
    ],
    industries: [
      'محطات الطاقة والتحلية وإزالة المعادن من المياه — تجديد راتنجات التبادل الكاتيوني',
      'مقاولو خدمات حقول النفط — معالجات إذابة الترسبات وخدمة الآبار',
      'تصنيع الصلب والجلفنة — التخليل قبل الطلاء',
      'صيانة المصافي ومصانع البتروكيماويات — إزالة الترسبات من المبادلات والخطوط',
      'محطات المياه ومياه الصرف — معادلة مياه الصرف القلوية',
    ],
    documents:
      'ترافق كل شحنة شهادة تحليل، وصحيفة بيانات سلامة وفق نظام GHS بالإنجليزية (والعربية عند الطلب)، وفاتورة تجارية مرمّزة بأكواد النظام المنسق (HS)، ومستندات المنشأ الخاصة بالدرجة الموردة (شهادة منشأ خليجية للمنتج المصنوع في دول مجلس التعاون)، وندعم مستندات المطابقة التي يقدّمها المستورد. أخبرنا بالاستخدام النهائي وبيانات المرسَل إليه عند الاستفسار.',
    faqs: [
      {
        question: 'كم يستغرق حمض الهيدروكلوريك من عُمان إلى الدمام أو الرياض؟',
        answer:
          'خلال 2–5 أيام عمل من مسقط إلى الدمام والخبر والجبيل والرياض وجدة وينبع، عبر شبكتنا اللوجستية الخاصة.',
      },
      {
        question: 'هل تورّدون حمض الهيدروكلوريك بتركيز 15% أو 28% لمعالجة الآبار؟',
        answer:
          'نورّد الحمض المركّز بتركيز 30–33%، ويخففه مقاولو الخدمات في الموقع إلى التركيز الذي يتطلبه تصميم المعالجة، مع المثبّطات والإضافات التي يحددونها. وشحن المركّز ينقل كمية أكبر من الحمض في كل شاحنة مقارنةً بخليط مخفف مسبقاً.',
      },
      {
        question: 'هل تورّدون حمض الهيدروكلوريك في حاويات IBC أو بالكميات السائبة إلى الجبيل؟',
        answer:
          'نعم. تُشحن الدرجة التقنية في عبوات 35 كغ وبراميل 200–220 لتراً وحاويات IBC سعة 1,000 لتر، ونقدّم عروض أسعار لترتيبات النقل السائب بالصهاريج للمستخدمين على نطاق المصانع في الجبيل والمنطقة الشرقية. أخبرنا بترتيبات التفريغ وسعة التخزين لديك مع الاستفسار.',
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
      { to: '/ar/chemical-supplier/caustic-soda-saudi-arabia', label: 'الصودا الكاوية' },
      { to: '/ar/chemical-supplier/nitric-acid-saudi-arabia', label: 'حمض النيتريك 68%' },
    ],
    keywords: 'مورد حمض الهيدروكلوريك في السعودية، حمض الهيدروكلوريك الدمام، حمض الهيدروكلوريك الجبيل، حمض كلور الماء السعودية، حمض الهيدروكلوريك 33%',
  },
};

const COUNTRY_ORDER: HclCountryKey[] = ['uae', 'saudi-arabia'];

const COMMON_FAQS_AR = (name: string) => [
  {
    question: `ما درجات حمض الهيدروكلوريك التي يمكنكم توريدها إلى ${name}؟`,
    answer:
      'الدرجة التقنية / التجارية بتركيز 30–33% وزناً (وزن نوعي 1.15–1.16 عند 25 °م)، وتُباع أيضاً باسم حمض المورياتيك، للاستخدامات الصناعية؛ والدرجة المخبرية بتركيز 36–38% (مواصفة ACS للكواشف عند الطلب)، مع محاليل معيارية 0.1N و1N، في زجاجات. رقم CAS هو 7647-01-0.',
  },
  {
    question: `كيف يُنقل حمض الهيدروكلوريك إلى ${name}؟`,
    answer:
      'يُنقل تحت رقم الأمم المتحدة UN 1789 (حمض الهيدروكلوريك)، الفئة 8 (مادة أكّالة)، ومجموعة التعبئة الثانية (PG II)، في عبوات وبراميل وحاويات IBC من البولي إيثيلين عالي الكثافة (HDPE) معتمدة من الأمم المتحدة، مع إبقاء الأغطية محكمة، لأن الحمض يطلق أبخرة في الهواء الرطب وهذه الأبخرة تُسبّب تآكل المعادن. وفي الحمولة المختلطة يُرصّ بمعزل عن القلويات وحمض النيتريك والمؤكسدات الأخرى والهيبوكلوريت، كلٌّ في عبوته المحكمة المعتمدة من الأمم المتحدة.',
  },
];

const PACKS_AR = [
  {
    grade: 'تقنية / تجارية',
    strength: '30–33% وزناً، وزن نوعي 1.15–1.16',
    packs: 'عبوات 35 كغ · براميل 200–220 لتراً · حاويات IBC سعة 1,000 لتر · صهاريج للكميات السائبة',
    link: '/ar/products/water-treatment/hydrochloric-acid-industrial',
  },
  {
    grade: 'مخبرية',
    strength: '36–38%؛ محاليل 0.1N و1N',
    packs: 'زجاجات 500 مل · 2.5 لتر · 5 لترات',
    link: '/ar/products/lab-chemicals/hydrochloric-acid-lab',
  },
];

const whatsAppAr = (name: string) =>
  'https://wa.me/96892772305?text=' +
  encodeURIComponent(
    `استفسار عن حمض الهيدروكلوريك إلى ${name} (gcoman.com). الدرجة: تقنية 30–33% / مخبرية ___. الكمية: ___. التعبئة: عبوات / براميل / IBC ___. مدينة التسليم: ___. الشركة: ___`
  );

const HydrochloricAcidCountryAr = ({ country }: { country: HclCountryKey }) => {
  const c = COUNTRIES_AR[country];
  const meta = hubAr.hubPages[`hydrochloric-acid-${country}` as keyof typeof hubAr.hubPages];
  const urlEn = `https://gcoman.com/chemical-supplier/hydrochloric-acid-${country}`;
  const urlAr = `https://gcoman.com/ar/chemical-supplier/hydrochloric-acid-${country}`;
  const faqs = [...c.faqs, ...COMMON_FAQS_AR(c.name)];
  const [countryLink, ...cityLinks] = c.locLinks;
  const breadcrumbItems = [
    { name: 'الرئيسية', url: 'https://gcoman.com/' },
    { name: countryLink.label, url: `https://gcoman.com${countryLink.to}` },
    { name: `مورد حمض الهيدروكلوريك في ${c.name}`, url: urlAr },
  ];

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
              <Badge className="mb-4 text-sm px-4 py-1.5">HCl 30–33% • {c.leadTime} • ISO 9001:2015 • JSRS</Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">مورد حمض الهيدروكلوريك في {c.name}</h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed speakable">{c.intro}</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="gap-2" onClick={() => trackSelectContent('cta_button', `hcl_${country}_ar_whatsapp`)}>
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
                  <Truck className="w-6 h-6 text-primary" /> كيف يصل حمض الهيدروكلوريك إلى {c.name}؟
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
                  <Factory className="w-6 h-6 text-primary" /> من يستخدم حمض الهيدروكلوريك في {c.name}؟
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
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">ما درجات حمض الهيدروكلوريك وأحجام التعبئة المتوفرة للتوريد إلى {c.name}؟</h2>
              <div className="overflow-x-auto rounded-lg border border-border bg-background">
                <table className="w-full text-sm text-right">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-2 font-semibold">الدرجة</th>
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
                <ShieldAlert className="w-6 h-6 text-primary" /> هل يمكن شحن حمض الهيدروكلوريك مع الصودا الكاوية أو حمض النيتريك أو الهيبوكلوريت؟
              </h2>
              <p className="text-muted-foreground leading-relaxed max-w-3xl speakable">
                نعم، على الشاحنة نفسها، لكن دون أي تلامس. فحمض الهيدروكلوريك وهيبوكلوريت الصوديوم يطلقان غاز الكلور إذا اختلطا،
                وحمضا الهيدروكلوريك والنيتريك معاً يطلقان الكلور وكلوريد النتروزيل، والحمض إذا لاقى الصودا الكاوية تفاعل معها بعنف
                وأطلق حرارة. وفي الحمولة المختلطة يبقى كل منتج في عبوته المحكمة المعتمدة من الأمم المتحدة، مرصوصاً ومعزولاً كما تشترط
                صحيفة بيانات سلامته، ولا يُحفظ حمض الهيدروكلوريك في مستودعك أبداً مع الهيبوكلوريت أو الصودا الكاوية أو حمض النيتريك: مناطق وأحواض احتواء منفصلة، ولا تصريف أو مضخة أو خرطوم نقل مشترك
                أبداً. واحفظ حمض الهيدروكلوريك في معدات من البولي إيثيلين أو PVC أو الألياف الزجاجية المقواة (FRP) أو في معدات
                مبطّنة بالمطاط، لأنه يهاجم الفولاذ الطري والفولاذ المقاوم للصدأ ويطلق الهيدروجين.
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
                جدول الدرجات والاستخدامات الصناعية وملاحظات تجديد الراتنجات على صفحة{' '}
                <Link to={arHubHref('hydrochloric-acid-oman').to} hrefLang={arHubHref('hydrochloric-acid-oman').en ? 'en' : undefined} className="text-primary hover:underline">مورد حمض الهيدروكلوريك في عُمان</Link>
                {arHubHref('hydrochloric-acid-oman').en && ' (بالإنجليزية)'}.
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
                .{' '}حمض الهيدروكلوريك إلى{' '}
                {COUNTRY_ORDER.filter((k) => k !== country).map((k) => (
                  <Link key={k} to={`/ar/chemical-supplier/hydrochloric-acid-${k}`} className="text-primary hover:underline">{COUNTRIES_AR[k].name}</Link>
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

        <FAQSection faqs={faqs} heading={`أسئلة شائعة عن حمض الهيدروكلوريك في ${c.name}`} />
      </main>

      <Footer />
    </div>
  );
};

export default HydrochloricAcidCountryAr;
