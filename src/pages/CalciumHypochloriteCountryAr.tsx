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
import { arHubHref } from '@/lib/arHubs';
import type { CalHypoCountryKey } from '@/pages/CalciumHypochloriteCountry';

/**
 * Arabic bodies for the two calcium hypochlorite export pages —
 * /ar/chemical-supplier/calcium-hypochlorite-<uae|bahrain> (2026-11-27).
 * Same model as NitricAcidCountryAr.tsx: a full Arabic body, so the page may
 * pass arTitle / arDescription to <SEO> and the /ar render becomes indexable
 * with reciprocal hreflang (Arabic SEO model, CLAUDE.md).
 *
 * Content rule: every fact restates the English page for the same country
 * (COUNTRIES / COMMON_FAQS / PACKS / DOCUMENTS in CalciumHypochloriteCountry.tsx)
 * — lead times, delivery points, areas, buyers, grades and packs,
 * UN numbers and incompatibilities, documents, FAQs. Nothing new is claimed;
 * no price is published. If an English fact changes, change it here too.
 *
 * Links go to /ar only where the /ar URL is in public/sitemap.xml (indexable);
 * otherwise to the English page, marked (بالإنجليزية).
 *
 * Meta lives in hub-pages-ar.json (`calcium-hypochlorite-<country>`), which
 * scripts/sync-ar-sitemap.mjs reads to decide the /ar URL is indexable.
 */

type CountryAr = {
  name: string; // used after في / إلى
  leadTime: string;
  intro: string;
  points: { place: string; time: string }[];
  zones: string[];
  industries: string[];
  faqs: { question: string; answer: string }[];
  /** Indexable /ar location pages: the country first, then cities this page names. */
  locLinks: { to: string; label: string }[];
  /** Hub slugs under /chemical-supplier/ — linked via arHubHref (the /ar twin when indexable, else English). */
  alsoShipped: { slug: string; label: string }[];
  keywords: string;
};

const DOCUMENTS_AR =
  'ترافق كل حمولة شهادة تحليل تبيّن نسبة الكلور المتاح، وصحيفة بيانات سلامة وفق نظام GHS بالإنجليزية والعربية، وفاتورة تجارية مرمّزة بأكواد النظام المنسق (HS)، ومستندات نقل البضائع الخطرة. والمنتج مستورد إلى دول مجلس التعاون، لذا يرافقه بيان الدخول الجمركي الأول الذي يثبت سداد الرسوم الجمركية، ويتولى المستورد احتساب ضريبة القيمة المضافة على الاستيراد.';

const COUNTRIES_AR: Record<CalHypoCountryKey, CountryAr> = {
  uae: {
    name: 'الإمارات',
    leadTime: 'جميع الإمارات 2–5 أيام عمل',
    intro:
      'تورّد جلوبال كيميكالز ذ.م.م حبيبات هيبوكلوريت الكالسيوم (Ca(OCl)2) بنسبة كلور متاح 65–70% للمشترين في جميع أنحاء دولة الإمارات العربية المتحدة من مخزونها في مسقط، في براميل 45 كغ و25 كغ وعبوات أصغر، لصدمة المسابح وتعقيمها، وتطهير خزانات المياه ومياه الشرب، ومعالجة مياه الصرف. ونوصل عبر شبكتنا اللوجستية الخاصة إلى أبوظبي ودبي والشارقة والفجيرة والساحل الشرقي خلال 2–5 أيام عمل.',
    points: [
      { place: 'الفجيرة والساحل الشرقي', time: '2–5 أيام عمل' },
      { place: 'دبي والشارقة', time: '2–5 أيام عمل' },
      { place: 'أبوظبي والعين', time: '2–5 أيام عمل' },
      { place: 'رأس الخيمة والإمارات الشمالية', time: '2–5 أيام عمل' },
    ],
    zones: [
      'مجمع دبي للاستثمار',
      'القوز',
      'المنطقة الصناعية بالشارقة',
      'مصفح',
      'مجموعة كيزاد (KEZAD)',
      'المنطقة الحرة بالفجيرة',
      'منطقة رأس الخيمة الاقتصادية (RAKEZ)',
    ],
    industries: [
      'شركات صيانة المسابح وإدارة المرافق — الصدمة الأسبوعية والتعقيم',
      'الفنادق والمجمعات السكنية والأندية — كلورة المسابح دون مضخة جرعات',
      'مقاولو تنظيف خزانات المياه وتطهيرها',
      'موزعو كيماويات المسابح وتجار التجزئة — براميل 45 كغ لإعادة التعبئة',
      'مشغلو المرافق ومحطات مياه الصرف — التطهير الاحتياطي وفي حالات الطوارئ',
    ],
    faqs: [
      {
        question: 'ما مدة توصيل هيبوكلوريت الكالسيوم إلى دبي أو أبوظبي؟',
        answer:
          'خلال 2–5 أيام عمل من مسقط إلى دبي والشارقة وأبوظبي والفجيرة والإمارات الشمالية، عبر شبكتنا اللوجستية الخاصة.',
      },
      {
        question: 'هل تورّدون هيبوكلوريت الكالسيوم في براميل 45 كغ للموزعين في الإمارات؟',
        answer:
          'نعم. يُشحن المنتج بتركيز 65–70% في براميل 45 كغ، وهي العبوة المعتادة لدى الموزعين وشركات المسابح ومقاولي تنظيف الخزانات، وكذلك في براميل 25 كغ، وتتوفر حبيبات المسابح أيضاً في عبوات من 1 إلى 50 كغ. ويمكن أن تُشحن كيماويات مسابح أخرى في التوصيلة نفسها، لكن أقراص TCCA والمنتجات الحمضية مثل مخفّض الرقم الهيدروجيني (pH) لا تُنقل أبداً في حمولة واحدة مع هيبوكلوريت الكالسيوم.',
      },
      {
        question: 'هل توجد رسوم جمركية على هيبوكلوريت الكالسيوم المشحون من عُمان إلى الإمارات؟',
        answer:
          'لا تُستحق رسوم جمركية إضافية، بشرط أن يرافق الحمولةَ بيانُ الدخول الجمركي الأول الذي يثبت سداد الرسوم عند استيراد المنتج إلى دول مجلس التعاون. ويبقى على المستورد في الإمارات احتساب ضريبة القيمة المضافة على الاستيراد، وتتبع التوريدات إلى المناطق الحرة إجراءات المنطقة نفسها. ونُعِدّ الفاتورة التجارية ومستندات الدخول مع كل حمولة.',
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
      { slug: 'caustic-soda-uae', label: 'الصودا الكاوية' },
      { slug: 'hydrochloric-acid-uae', label: 'حمض الهيدروكلوريك' },
      { slug: 'nitric-acid-uae', label: 'حمض النيتريك 68%' },
    ],
    keywords: 'مورد هيبوكلوريت الكالسيوم في الإمارات، هيبوكلوريت الكالسيوم دبي، هيبوكلوريت الكالسيوم 70%، كلور حبيبات للمسابح، كلور بودرة الإمارات',
  },
  bahrain: {
    name: 'البحرين',
    leadTime: 'المنامة وسترة وأمواج 2–5 أيام عمل',
    intro:
      'تورّد جلوبال كيميكالز ذ.م.م حبيبات هيبوكلوريت الكالسيوم (Ca(OCl)2) بنسبة كلور متاح 65–70% إلى مملكة البحرين من مخزونها في مسقط، فتصل إلى المنامة وسترة والجزر خلال 2–5 أيام عمل عبر شبكتنا اللوجستية الخاصة، في براميل 45 كغ و25 كغ للمسابح وخزانات المياه والتطهير.',
    points: [
      { place: 'المنامة والجفير', time: '2–5 أيام عمل' },
      { place: 'سترة ومدينة سلمان الصناعية', time: '2–5 أيام عمل' },
      { place: 'أمواج والمحرق والرفاع', time: '2–5 أيام عمل' },
    ],
    zones: [
      'المنطقة الصناعية بسترة',
      'حديقة البحرين الدولية للاستثمار (الحد)',
      'مدينة سلمان الصناعية',
      'عسكر',
    ],
    industries: [
      'الفنادق والمنتجعات والأبراج السكنية — صدمة المسابح وتعقيمها',
      'شركات صيانة المسابح وإدارة المرافق',
      'موزعو كيماويات المسابح — براميل 45 كغ لإعادة التعبئة',
      'مقاولو تنظيف خزانات المياه وتطهيرها',
      'مشغلو محطات مياه الصرف والمرافق — التطهير الاحتياطي',
    ],
    faqs: [
      {
        question: 'كم يستغرق شحن هيبوكلوريت الكالسيوم من عُمان إلى البحرين؟',
        answer:
          'خلال 2–5 أيام عمل من مسقط إلى المنامة وسترة والجزر، عبر شبكتنا اللوجستية الخاصة.',
      },
      {
        question: 'أيّ كلور تستخدمه مسابح الفنادق في البحرين: هيبوكلوريت الكالسيوم أم أقراص TCCA؟',
        answer:
          'كثير منها يستخدم الاثنين. فأقراص TCCA في جهاز التغذية تعقّم المسبح يومياً، لأن مثبّت حمض السيانوريك فيها يبطئ فقدان الكلور تحت أشعة الشمس، أما حبيبات هيبوكلوريت الكالسيوم فتُستخدم لصدمة المسبح أسبوعياً أو بعد الاستخدام الكثيف، لأنها لا تضيف أي مثبّت. وكثيراً ما تعمل المسابح المجهزة بمضخة جرعات بهيبوكلوريت الصوديوم بدلاً منهما.',
      },
      {
        question: 'ما المستندات المرافقة لهيبوكلوريت الكالسيوم المشحون إلى البحرين؟',
        answer:
          'شهادة تحليل تبيّن نسبة الكلور المتاح، وصحيفة بيانات سلامة وفق نظام GHS بالإنجليزية والعربية، وفاتورة تجارية مرمّزة بأكواد النظام المنسق (HS)، ومستندات نقل البضائع الخطرة، والمستندات التي تثبت سداد الرسوم الجمركية عند الدخول الأول إلى دول مجلس التعاون.',
      },
    ],
    locLinks: [{ to: '/ar/chemicals/bahrain', label: 'توريد الكيماويات إلى البحرين' }],
    alsoShipped: [{ slug: 'nitric-acid-bahrain', label: 'حمض النيتريك 68%' }],
    keywords: 'مورد هيبوكلوريت الكالسيوم في البحرين، هيبوكلوريت الكالسيوم المنامة، هيبوكلوريت الكالسيوم 70%، كلور حبيبات للمسابح، كلور بودرة البحرين',
  },
};

const COUNTRY_ORDER: CalHypoCountryKey[] = ['uae', 'bahrain'];

const COMMON_FAQS_AR = (name: string) => [
  {
    question: `ما درجات هيبوكلوريت الكالسيوم التي يمكنكم توريدها إلى ${name}؟`,
    answer:
      'حبيبات هيبوكلوريت الكالسيوم بنسبة كلور متاح 65–70%، غير مثبّتة، لصدمة المسابح والتطهير، ودرجة معالجة المياه بنسبة كلور متاح 65–75% ورطوبة أقل من 10%. رقم CAS هو 7778-54-3، وتبيّن شهادة التحليل نسبة الكلور المتاح لكل دفعة.',
  },
  {
    question: `كيف يُنقل هيبوكلوريت الكالسيوم إلى ${name}؟`,
    answer:
      'بوصفه مادة مؤكسدة من الفئة 5.1، تحت رقم الأمم المتحدة UN 2880 (المُميَّأ) أو UN 1748 (الجاف)، أو UN 3487 / UN 3485 حين يُصنَّف أيضاً مادة أكّالة (الفئة 8)، وفق ما يرد في القسم 14 من صحيفة بيانات السلامة، وذلك في براميل محكمة الإغلاق معتمدة من الأمم المتحدة تُحفظ جافة وبعيدة عن الشمس. ويتفاعل بعنف مع الأحماض وأقراص TCCA والأمونيا والوقود والمواد العضوية، لذا يُرصّ في الحمولة المختلطة بمعزل عنها جميعاً.',
  },
];

const PACKS_AR = [
  {
    grade: 'حبيبات (صدمة المسابح والتطهير)',
    strength: '65–70% كلور متاح',
    packs: '1 و5 و25 و50 كغ',
    link: '/ar/products/swimming-pool/calcium-hypochlorite-granules',
  },
  {
    grade: 'درجة معالجة المياه',
    strength: '65–75% كلور متاح',
    packs: 'براميل 25 كغ و45 كغ',
    link: '/ar/products/water-treatment/calcium-hypochlorite-water',
  },
  {
    grade: 'أقراص TCCA (التعقيم اليومي)',
    strength: '90% كحد أدنى كلور متاح، مثبّت',
    packs: 'أقراص 20 غ و200 غ في دلاء 1 و5 و10 و25 كغ',
    link: '/ar/products/swimming-pool/tcca-tablet-pool',
  },
];

const whatsAppAr = (name: string) =>
  'https://wa.me/96892772305?text=' +
  encodeURIComponent(
    `استفسار عن هيبوكلوريت الكالسيوم إلى ${name} (gcoman.com). الدرجة: 65–70% ___. الكمية: ___. التعبئة: براميل 45 كغ / 25 كغ ___. مدينة التسليم: ___. الشركة: ___`
  );

const CalciumHypochloriteCountryAr = ({ country }: { country: CalHypoCountryKey }) => {
  const c = COUNTRIES_AR[country];
  const meta = hubAr.hubPages[`calcium-hypochlorite-${country}` as keyof typeof hubAr.hubPages];
  const urlEn = `https://gcoman.com/chemical-supplier/calcium-hypochlorite-${country}`;
  const urlAr = `https://gcoman.com/ar/chemical-supplier/calcium-hypochlorite-${country}`;
  const faqs = [...c.faqs, ...COMMON_FAQS_AR(c.name)];
  const breadcrumbItems = [
    { name: 'الرئيسية', url: 'https://gcoman.com/' },
    { name: 'كلور المسابح وهيبوكلوريت الكالسيوم للخليج', url: 'https://gcoman.com/ar/chemical-supplier/pool-chlorine-gcc' },
    { name: `مورد هيبوكلوريت الكالسيوم في ${c.name}`, url: urlAr },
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
              <Badge className="mb-4 text-sm px-4 py-1.5">Ca(OCl)2 65–70% • {c.leadTime} • ISO 9001:2015 • JSRS</Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">مورد هيبوكلوريت الكالسيوم في {c.name}</h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed speakable">{c.intro}</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="gap-2" onClick={() => trackSelectContent('cta_button', `calhypo_${country}_ar_whatsapp`)}>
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
                  <Truck className="w-6 h-6 text-primary" /> كيف يصل هيبوكلوريت الكالسيوم إلى {c.name}؟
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
                <p className="text-sm text-muted-foreground mt-4">المناطق المخدومة: {c.zones.join('، ')}.</p>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-3 flex items-center gap-2">
                  <Factory className="w-6 h-6 text-primary" /> من يشتري هيبوكلوريت الكالسيوم في {c.name}؟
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
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">ما درجات هيبوكلوريت الكالسيوم وأحجام التعبئة المتوفرة للتوريد إلى {c.name}؟</h2>
              <div className="overflow-x-auto rounded-lg border border-border bg-background">
                <table className="w-full text-sm text-right">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-2 font-semibold">المنتج</th>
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
                        <td className="px-4 py-2 text-muted-foreground whitespace-nowrap">{p.strength}</td>
                        <td className="px-4 py-2 text-muted-foreground">{p.packs}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h2 className="text-2xl font-bold text-foreground mt-10 mb-3 flex items-center gap-2">
                <Scale className="w-6 h-6 text-primary" /> لماذا هيبوكلوريت الكالسيوم بدلاً من الهيبوكلوريت السائل في شحنات التصدير؟
              </h2>
              <p className="text-muted-foreground leading-relaxed max-w-3xl speakable">
                يحمل الكيلوغرام الواحد من هيبوكلوريت الكالسيوم 65–70% نحو خمسة أضعاف الكلور المتاح في كيلوغرام من هيبوكلوريت
                الصوديوم 12–15%، فتنقل الشاحنة كمية أكبر بكثير من الكلور لكل طن. ولأنه مادة صلبة جافة في براميل محكمة الإغلاق،
                فإنه يحتفظ بقوته مدة أطول بكثير من الهيبوكلوريت السائل الذي يفقد قوته تدريجياً أثناء التخزين، وبسرعة أكبر في حرارة صيف الخليج. أما المقابل فهو
                اشتراطات المناولة، إذ إنه مادة مؤكسدة يجب حفظها محكمة الإغلاق وجافة وبعيدة عن الشمس ومعزولة عن الأحماض وأقراص TCCA والوقود
                والمواد العضوية، ويُضاف دائماً إلى الماء، ولا يُضاف الماء إليه أبداً.
              </p>
              <h2 className="text-2xl font-bold text-foreground mt-10 mb-3 flex items-center gap-2">
                <FileCheck2 className="w-6 h-6 text-primary" /> ما المستندات المرافقة لكل شحنة؟
              </h2>
              <p className="text-muted-foreground leading-relaxed max-w-3xl">{DOCUMENTS_AR}</p>
            </div>
          </div>
        </section>

        <section className="py-14 border-t">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold text-foreground mb-3">كلور المسابح والجرعات وصفحات ذات صلة</h2>
              <p className="text-muted-foreground leading-relaxed">
                جرعات الصدمة، وأيّ كلور يناسب أيّ مسبح، وجدول التوصيل الكامل إلى دول الخليج على صفحة{' '}
                <Link to="/ar/chemical-supplier/pool-chlorine-gcc" className="text-primary hover:underline">كلور المسابح وهيبوكلوريت الكالسيوم للخليج</Link>،
                والكلور السائل على صفحة{' '}
                <Link to="/ar/chemical-supplier/sodium-hypochlorite-oman" className="text-primary hover:underline">هيبوكلوريت الصوديوم</Link>.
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
                .{' '}هيبوكلوريت الكالسيوم إلى{' '}
                {COUNTRY_ORDER.filter((k) => k !== country).map((k) => (
                  <Link key={k} to={`/ar/chemical-supplier/calcium-hypochlorite-${k}`} className="text-primary hover:underline">{COUNTRIES_AR[k].name}</Link>
                ))}
                .{' '}ونشحن أيضاً إلى {c.name}:{' '}
                {c.alsoShipped.map((s, i) => {
                  const href = arHubHref(s.slug);
                  return (
                    <span key={s.slug}>
                      {i > 0 && '، '}
                      <Link to={href.to} className="text-primary hover:underline" hrefLang={href.en ? 'en' : undefined}>{s.label}</Link>
                      {href.en && ' (بالإنجليزية)'}
                    </span>
                  );
                })}
                .
              </p>
              <p className="text-sm text-muted-foreground mt-4 flex items-center gap-2">
                <Mail className="w-4 h-4" /> للاستفسارات: <a href="mailto:info@gcoman.com" className="text-primary hover:underline">info@gcoman.com</a>
                — <span dir="ltr">+968 9277 2305</span> — مسقط، سلطنة عُمان
              </p>
            </div>
          </div>
        </section>

        <FAQSection faqs={faqs} heading={`أسئلة شائعة عن هيبوكلوريت الكالسيوم في ${c.name}`} />
      </main>

      <Footer />
    </div>
  );
};

export default CalciumHypochloriteCountryAr;
