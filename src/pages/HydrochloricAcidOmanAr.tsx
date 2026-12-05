import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { SEO } from '@/components/SEO';
import { FAQStructuredData, BreadcrumbStructuredData, SpeakableStructuredData } from '@/components/StructuredData';
import { FAQSection } from '@/components/FAQSection';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { trackSelectContent } from '@/components/GoogleAnalytics';
import {
  CheckCircle2, Phone, Mail, MessageCircle, Shield, Package, Beaker, Factory, Droplets, FlaskConical, Wrench, Globe2, Truck,
} from 'lucide-react';
import hubAr from '@/i18n/locales/hub-pages-ar.json';
import { arHubHref } from '@/lib/arHubs';

/**
 * Arabic hydrochloric acid hub — /ar/chemical-supplier/hydrochloric-acid-oman
 * (2026-11-27).
 *
 * Why: the /ar render of the English hub was noindex by design (Arabic SEO
 * model, CLAUDE.md) while its body was English, so the Arabic UAE / Saudi
 * hydrochloric acid pages had no Arabic parent to link. This is a full Arabic
 * body; its meta lives in hub-pages-ar.json, which makes the /ar URL indexable
 * through scripts/sync-ar-sitemap.mjs.
 *
 * Content rule: every fact restates HydrochloricAcidOman.tsx — the two grades,
 * the specification table, applications, the "why" list, the GCC (2–5
 * business days, no routes) and Oman delivery tables and the FAQs. The English
 * page states no UN number or price, so neither appears here. Product links go
 * to the /ar product twins (indexable); hub links go through arHubHref.
 */

const URL_EN = 'https://gcoman.com/chemical-supplier/hydrochloric-acid-oman';
const URL_AR = 'https://gcoman.com/ar/chemical-supplier/hydrochloric-acid-oman';
const meta = hubAr.hubPages['hydrochloric-acid-oman'];

const WHATSAPP_AR =
  'https://wa.me/96892772305?text=' +
  encodeURIComponent(
    'استفسار عن حمض الهيدروكلوريك (gcoman.com). الدرجة: تقنية 30–33% / مخبرية 36–38%. التعبئة: ___. الكمية: ___. موقع التسليم: ___. الشركة: ___'
  );

const faqs = [
  {
    question: 'كم سعر حمض الهيدروكلوريك في عُمان؟',
    answer:
      'يعتمد سعر حمض الهيدروكلوريك في عُمان على التركيز (تقني 30–33% أو مخبري 36–38%) وطريقة التعبئة وحجم الطلب؛ فحمولة الصهريج تُسعَّر بشكل مختلف تماماً عن عبوات 35 كغ. تحتفظ جلوبال كيميكالز ذ.م.م بمخزون في مسقط وتقدّم عرض سعر لكل طلب. راسلنا على info@gcoman.com أو اتصل على ‎+968 9277 2305 مع التركيز والكمية وموقع التسليم للحصول على عرض سعر محدّث.',
  },
  {
    question: 'ما التركيزات وأحجام العبوات المتوفرة من حمض الهيدروكلوريك في عُمان؟',
    answer:
      'تورّد جلوبال كيميكالز ذ.م.م حمض الهيدروكلوريك (HCl، رقم CAS ‏7647-01-0) بدرجتين من مخزون مسقط: الدرجة التقنية التجارية بتركيز 30–33% وزناً للاستخدامات الصناعية، في عبوات HDPE سعة 35 كغ وبراميل 200–220 لتراً وحاويات IBC سعة 1,000 لتر وصهاريج؛ والدرجة المخبرية بتركيز 36–38% (مواصفة كاشف ACS عند الطلب)، إضافة إلى محاليل معايَرة 0.1N و1N، في عبوات 500 مل و2.5 لتر و5 لترات.',
  },
  {
    question: 'ما استخدامات حمض الهيدروكلوريك في الصناعة؟',
    answer:
      'حمض الهيدروكلوريك من أكثر الأحماض الصناعية استخداماً في عُمان. تستخدمه محطات المياه والصرف لمعادلة الرقم الهيدروجيني للمياه العادمة القلوية ولتجديد راتنجات التبادل الكاتيوني في محطات إزالة المعادن. ويستخدم مقاولو المرافق والتشغيل والصيانة محاليله المخففة المضاف إليها مثبطات لإزالة الترسبات من الغلايات والمبادلات الحرارية وحشوات أبراج التبريد ودوائر التنظيف في المكان لأنظمة التناضح العكسي. ويستخدمه مصنّعو الفولاذ في التخليل وتحضير الأسطح قبل الجلفنة، ومقاولو خدمات الآبار في معالجات إذابة الترسبات. ويُستخدم أيضاً في تحميض المحاليل الملحية وفي المعالجة الكيميائية العامة.',
  },
  {
    question: 'هل حمض الهيدروكلوريك هو نفسه حمض المورياتيك؟',
    answer:
      'نعم. حمض المورياتيك اسم تجاري قديم لحمض الهيدروكلوريك، وما زال شائعاً في قطاعات البناء وصيانة المسابح ومستلزمات التنظيف في الخليج. والاسمان يشيران إلى محلول مائي من كلوريد الهيدروجين (HCl، رقم CAS ‏7647-01-0). والدرجة التجارية التي تُباع باسم حمض المورياتيك هي عادةً بالتركيز التقني نفسه 30–33% وزناً الذي نورّده؛ أما الدرجة المخبرية بتركيز 36–38% فمواصفة مختلفة أعلى نقاوة.',
  },
  {
    question: 'هل توردون حمض الهيدروكلوريك إلى السعودية والإمارات والبحرين؟',
    answer:
      'نعم. تصدّر جلوبال كيميكالز ذ.م.م حمض الهيدروكلوريك من عُمان إلى دول الخليج: الإمارات (دبي وأبوظبي والشارقة)، والسعودية (الدمام وجدة والرياض)، والبحرين (المنامة)، وقطر (الدوحة)، والكويت، خلال 2–5 أيام عمل. تُسلَّم الشحنات عبر شبكتنا اللوجستية الخاصة مع شهادة منشأ عند الطلب، وترافق كل شحنة صحيفة بيانات سلامة وفق نظام GHS بالإنجليزية، والعربية عند الطلب.',
  },
  {
    question: 'هل يمكنكم توريد حمض الهيدروكلوريك بحمولات الصهاريج؟',
    answer:
      'نعم. إلى جانب عبوات 35 كغ وبراميل 200–220 لتراً وحاويات IBC سعة 1,000 لتر، نورّد حمض الهيدروكلوريك بالصهاريج للمستخدمين على مستوى المحطات، وهم عادةً محطات معالجة المياه ومرافق إزالة المعادن وخطوط تخليل الفولاذ التي يجعل استهلاكها التعامل بالبراميل غير عملي. أخبرنا بترتيبات التفريغ وسعة التخزين لديك عند طلب عرض السعر.',
  },
  {
    question: 'كيف يُستخدم حمض الهيدروكلوريك في تجديد راتنجات التبادل الأيوني؟',
    answer:
      'في محطة إزالة المعادن يستبدل الراتنج الكاتيوني أيونات الهيدروجين بالكاتيونات المعدنية الذائبة حتى يُستنفد. وفي التجديد يُمرَّر محلول مخفف من حمض الهيدروكلوريك عبر طبقة الراتنج، فيُزيح الكاتيونات المحتجزة ويعيد الراتنج إلى صورته الهيدروجينية. ويُحدَّد تركيز الحمض ومعدل التدفق وزمن التلامس وفق صحيفة بيانات الشركة المصنّعة للراتنج؛ ويُخفَّف الحمض التقني 30–33% إلى تركيز التشغيل في الموقع. نورّد الحمض المركّز وشهادة التحليل التي تحتاجها إدارة الجودة في محطتك.',
  },
  {
    question: 'ما مستندات السلامة المرافقة لحمض الهيدروكلوريك؟',
    answer:
      'ترافق كل شحنة صحيفة بيانات سلامة حديثة وفق نظام GHS بالإنجليزية، والعربية عند الطلب، إضافة إلى شهادة تحليل للدفعة وصحيفة بيانات فنية. حمض الهيدروكلوريك أكّال ويطلق أبخرة بالتركيز التجاري: تعامل معه بمعدات الوقاية الكاملة من الأحماض (واقي الوجه، وقفازات مقاومة للأحماض، ومئزر مقاوم للأحماض)، واستخدمه في أماكن جيدة التهوية فقط، وخزّنه بعيداً عن القلويات والمواد المؤكسدة والمعادن، ولا تخزّنه أبداً مع هيبوكلوريت الصوديوم (يطلقان غاز الكلور عند التلامس)، واستخدم أوعية من البولي إيثيلين أو أوعية مبطّنة، ولا تستخدم الفولاذ الكربوني المكشوف أبداً.',
  },
];

const grades = [
  {
    icon: Factory,
    title: 'حمض الهيدروكلوريك — الدرجة التقنية',
    subtitle: '30–33% وزناً',
    description: 'الدرجة التجارية المعتادة للاستخدامات الصناعية: معادلة الرقم الهيدروجيني وإزالة الترسبات وتجديد الراتنجات وتخليل الفولاذ. وتُباع أيضاً باسمها القديم حمض المورياتيك.',
    specs: ['نسبة HCl: ‏30–33% وزناً', 'الوزن النوعي: 1.15–1.16 عند 25 درجة مئوية', 'سائل مدخّن شفاف إلى أصفر باهت', 'عبوة 35 كغ • برميل 200–220 لتراً • حاوية IBC سعة 1,000 لتر • صهريج'],
    uses: ['معادلة الرقم الهيدروجيني للمياه العادمة', 'إزالة الترسبات من الغلايات والمبادلات الحرارية', 'تجديد راتنجات التبادل الأيوني', 'تخليل الفولاذ قبل الجلفنة'],
    link: '/ar/products/water-treatment/hydrochloric-acid-industrial',
  },
  {
    icon: FlaskConical,
    title: 'حمض الهيدروكلوريك — الدرجة المخبرية',
    subtitle: '36–38%',
    description: 'الدرجة المخبرية المركّزة للمختبرات التحليلية ومرافق مراقبة الجودة ومؤسسات البحث، مع محاليل معايَرة لأعمال المعايرة؛ ومواصفة كاشف ACS عند الطلب.',
    specs: ['التركيز: 36–38% (مركّز)، كثافة نحو 1.18–1.19 غ/مل', 'محاليل معايَرة 0.1N و1N', 'نسبة منخفضة من المتبقي غير المتطاير', 'عبوات 500 مل و2.5 لتر و5 لترات'],
    uses: ['معايرات الأحماض والقواعد', 'إذابة المعادن وهضم العينات', 'تحليل الخامات والمعادن', 'الاختبارات الدوائية ومراقبة الجودة'],
    link: '/ar/products/lab-chemicals/hydrochloric-acid-lab',
  },
];

const specRows: [string, string, string][] = [
  ['الصيغة الكيميائية', 'HCl', 'HCl'],
  ['رقم CAS', '7647-01-0', '7647-01-0'],
  ['يُعرف أيضاً باسم', 'حمض المورياتيك', 'محلول كلوريد الهيدروجين'],
  ['التركيز', '30–33% وزناً', '36–38% مركّز'],
  ['الوزن النوعي', '1.15–1.16 عند 25 درجة مئوية', 'نحو 1.18–1.19'],
  ['المظهر', 'سائل مدخّن شفاف إلى أصفر باهت', 'سائل شفاف عديم اللون'],
  ['المحاليل المعايَرة', '—', '0.1N • 1N'],
  ['التعبئة', 'عبوة 35 كغ • برميل 200–220 لتراً • حاوية IBC سعة 1,000 لتر • صهريج', 'عبوات 500 مل و2.5 لتر و5 لترات'],
  ['المستندات', 'صحيفة بيانات سلامة (GHS) • شهادة تحليل لكل دفعة • صحيفة بيانات فنية', 'صحيفة بيانات سلامة • شهادة تحليل • تحليل معتمد'],
  ['التخزين', 'مكان جيد التهوية؛ أوعية من البولي إيثيلين أو مبطّنة، ولا يُستخدم الفولاذ الكربوني المكشوف أبداً', 'مكان بارد جيد التهوية؛ زجاج أو بولي إيثيلين'],
];

const applications = [
  { icon: Droplets, title: 'معالجة المياه والصرف', desc: 'معادلة الرقم الهيدروجيني للمياه العادمة القلوية قبل التصريف، وتجديد راتنجات التبادل الكاتيوني في محطات إزالة المعادن.' },
  { icon: Wrench, title: 'إزالة الترسبات والتنظيف في المكان (CIP)', desc: 'محاليل مخففة مضاف إليها مثبطات تزيل الترسبات من الغلايات والمبادلات الحرارية وحشوات أبراج التبريد ودوائر التنظيف في المكان لأنظمة التناضح العكسي.' },
  { icon: Shield, title: 'تخليل الفولاذ', desc: 'إزالة قشور الدرفلة والأكاسيد عن أسطح الفولاذ قبل الجلفنة أو الطلاء أو مواصلة التصنيع.' },
  { icon: Factory, title: 'حقول النفط', desc: 'معالجات إذابة الترسبات وخدمات الآبار، وتحميض المحاليل الملحية في سوائل الإكمال وإصلاح الآبار.' },
  { icon: Beaker, title: 'المعالجة الكيميائية', desc: 'مصدر للكلوريد وضبط الرقم الهيدروجيني في الصناعات الكيميائية العامة، ومادة أولية لإنتاج أملاح الكلوريد.' },
  { icon: Package, title: 'المختبرات ومراقبة الجودة', desc: 'المعايرة وهضم العينات وتحليل الخامات ومراقبة الجودة الدوائية باستخدام الدرجة المخبرية والمحاليل المعايَرة.' },
];

const reasons = [
  'مخزون محفوظ في مسقط، لا يُطلب بعد وصول استفسارك',
  'الدرجة التقنية 30–33% والدرجة المخبرية 36–38% من مصدر واحد',
  'عبوات 35 كغ وبراميل 200–220 لتراً وحاويات IBC سعة 1,000 لتر وصهاريج',
  'محاليل معايَرة 0.1N و1N لأعمال المعايرة',
  'إرسال في نفس اليوم داخل مسقط من مستودعنا في غلا',
  'في اليوم التالي إلى صحار، وخلال يومين إلى ثلاثة أيام إلى صلالة والدقم',
  'تصدير إلى دول الخليج مع شهادة منشأ',
  'صحيفة بيانات سلامة وفق نظام GHS بالإنجليزية، والعربية عند الطلب',
  'شهادة تحليل لكل دفعة',
  'مسجلون في JSRS، ومستنداتنا تدعم تأهيل الموردين لدى مشغلي النفط والغاز ومقاولي الهندسة والمشتريات والإنشاء',
  'حاصلون على شهادة ISO 9001:2015 وملتزمون بمتطلبات القيمة المحلية المضافة (ICV)',
  'أسعار الكميات المنتظمة والكبيرة: اسأل عنها مع طلب عرض السعر',
];

// slug → the country export page, linked through arHubHref (the /ar twin when indexable).
const gccDelivery: { country: string; lead: string; notes: string; slug?: string }[] = [
  { country: 'عُمان', lead: 'في نفس اليوم (مسقط) / في اليوم التالي (صحار)', notes: 'السوق المحلية: مخزون في غلا، دون حاجة إلى مستندات تصدير' },
  { country: 'الإمارات', lead: '2–5 أيام عمل', notes: 'دبي وأبوظبي والشارقة؛ شهادة منشأ وصحيفة بيانات سلامة بالإنجليزية، والعربية عند الطلب', slug: 'hydrochloric-acid-uae' },
  { country: 'السعودية', lead: '2–5 أيام عمل', notes: 'الدمام وجدة والرياض؛ دعم مستندات المطابقة التي يقدّمها المستورد', slug: 'hydrochloric-acid-saudi-arabia' },
  { country: 'البحرين', lead: '2–5 أيام عمل', notes: 'المنامة؛ مستندات المنشأ الخاصة بالدرجة الموردة' },
  { country: 'قطر', lead: '2–5 أيام عمل', notes: 'الدوحة؛ مستندات التخليص متوفرة' },
  { country: 'الكويت', lead: '2–5 أيام عمل', notes: 'مستندات الجمارك وشهادة المنشأ كاملة' },
];

const omanDelivery = [
  { city: 'مسقط', note: 'في نفس اليوم' },
  { city: 'الرسيل', note: 'في نفس اليوم' },
  { city: 'صحار', note: 'في اليوم التالي' },
  { city: 'صلالة', note: '2–3 أيام' },
  { city: 'الدقم', note: '2–3 أيام' },
  { city: 'نزوى / صور', note: '2–3 أيام' },
];

const breadcrumbItems = [
  { name: 'الرئيسية', url: 'https://gcoman.com/' },
  { name: 'موردو الكيماويات في عُمان', url: 'https://gcoman.com/chemical-suppliers-oman' },
  { name: 'مورد حمض الهيدروكلوريك في عُمان', url: URL_AR },
];

const En = () => <span className="text-muted-foreground"> (بالإنجليزية)</span>;

const HydrochloricAcidOmanAr = () => {
  const related: { label: string; to: string; en: boolean }[] = [
    { label: 'الصودا الكاوية (NaOH)', ...arHubHref('caustic-soda-oman') },
    { label: 'حمض النيتريك 68%', ...arHubHref('nitric-acid-oman') },
    { label: 'هيبوكلوريت الصوديوم', to: '/ar/products/water-treatment/sodium-hypochlorite', en: false },
    { label: 'كلوريد الكالسيوم', to: '/ar/products/oilfield/calcium-chloride-oil', en: false },
  ];

  return (
    <div className="min-h-screen bg-background" dir="rtl" lang="ar">
      <SEO
        title="Hydrochloric Acid Supplier Oman | HCl 30-33% & Muriatic"
        description="Hydrochloric acid (HCl) supplier in Oman. Technical 30–33% and ACS lab grade. 35kg carboys, drums, IBC and bulk tanker. Stock held in Muscat. JSRS certified. GCC export."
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
              <Badge className="mb-4 text-sm px-4 py-1.5">مخزون في مسقط • توريد بالصهاريج • JSRS • ISO 9001:2015 • ICV</Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
                مورد حمض الهيدروكلوريك في عُمان
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-4 leading-relaxed speakable">
                حمض الهيدروكلوريك (HCl، رقم CAS ‏7647-01-0)، ويُعرف أيضاً بحمض المورياتيك، حمض معدني قوي يُورَّد بتركيز
                30–33% وزناً لمعادلة الرقم الهيدروجيني وإزالة الترسبات وتجديد راتنجات التبادل الأيوني وتخليل الفولاذ. تحتفظ
                جلوبال كيميكالز ذ.م.م بمخزون في مسقط بالدرجتين التقنية والمخبرية، من عبوات 35 كغ وبراميل 200–220 لتراً
                إلى حاويات IBC سعة 1,000 لتر وحمولات الصهاريج، مع الإرسال في نفس اليوم داخل مسقط والتصدير إلى دول الخليج.
              </p>
              <p className="text-base text-muted-foreground mb-8">
                <strong>رقم CAS:</strong> <span dir="ltr">7647-01-0</span> &nbsp;|&nbsp; <strong>الصيغة:</strong> HCl &nbsp;|&nbsp;{' '}
                <strong>التركيز:</strong> 30–33% وزناً (36–38% للدرجة المخبرية)
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="gap-2" onClick={() => trackSelectContent('cta_button', 'hcl_ar_whatsapp')}>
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

        <section className="py-12">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-2 flex items-center gap-2">
              <Globe2 className="w-6 h-6 text-primary" /> توريد حمض الهيدروكلوريك إلى دول الخليج
            </h2>
            <p className="text-muted-foreground mb-8">
              نصدّر حمض الهيدروكلوريك من عُمان إلى كل أسواق الخليج، مع مستندات جمركية كاملة لكل وجهة.
            </p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gccDelivery.map((d) => {
                const href = d.slug ? arHubHref(d.slug) : null;
                return (
                  <Card key={d.country} className="p-4 border-border">
                    <p className="font-semibold text-foreground mb-1">{d.country}</p>
                    <p className="text-sm text-primary font-medium mb-2">{d.lead}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{d.notes}</p>
                    {href && (
                      <p className="text-xs mt-2">
                        <Link to={href.to} hrefLang={href.en ? 'en' : undefined} className="text-primary hover:underline">
                          توريد حمض الهيدروكلوريك إلى {d.country}
                        </Link>
                        {href.en && <En />}
                      </p>
                    )}
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-14 border-t bg-muted/20">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">ما درجات حمض الهيدروكلوريك المتوفرة في عُمان؟</h2>
            <p className="text-muted-foreground mb-8">الدرجة التقنية لأعمال المحطات، والدرجة المخبرية 36–38% للتحليل، وكلتاهما من مخزون مسقط.</p>
            <div className="grid md:grid-cols-2 gap-8">
              {grades.map((g) => {
                const Icon = g.icon;
                return (
                  <Card key={g.link} className="p-6 border-border bg-background">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-1">
                      <Link to={g.link} className="hover:underline">{g.title}</Link>
                    </h3>
                    <Badge variant="secondary" className="mb-3 text-xs">{g.subtitle}</Badge>
                    <p className="text-muted-foreground text-sm mb-4 leading-relaxed">{g.description}</p>
                    <p className="text-xs font-semibold text-foreground mb-1">المواصفات الرئيسية</p>
                    <ul className="space-y-1 mb-3">
                      {g.specs.map((s) => (
                        <li key={s} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                          <CheckCircle2 className="w-3 h-3 text-primary flex-shrink-0 mt-0.5" />
                          {s}
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs font-semibold text-foreground mb-1">الاستخدامات</p>
                    <ul className="space-y-1">
                      {g.uses.map((u) => (
                        <li key={u} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                          <CheckCircle2 className="w-3 h-3 text-primary flex-shrink-0 mt-0.5" />
                          {u}
                        </li>
                      ))}
                    </ul>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-14 border-t">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">المواصفات الفنية لحمض الهيدروكلوريك</h2>
            <p className="text-muted-foreground mb-6">
              الخصائص النموذجية للدرجتين الموردتين في عُمان، وترافق كل شحنة شهادة تحليل للدفعة المحددة.
            </p>
            <div className="overflow-x-auto rounded-lg border border-border bg-background">
              <table className="w-full text-sm text-right">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 font-semibold text-foreground">الخاصية</th>
                    <th className="px-4 py-3 font-semibold text-foreground">التقنية 30–33%</th>
                    <th className="px-4 py-3 font-semibold text-foreground">المخبرية 36–38%</th>
                  </tr>
                </thead>
                <tbody>
                  {specRows.map((row) => (
                    <tr key={row[0]} className="border-t border-border align-top">
                      <td className="px-4 py-3 font-medium text-foreground">{row[0]}</td>
                      <td className="px-4 py-3 text-muted-foreground">{row[1]}</td>
                      <td className="px-4 py-3 text-muted-foreground">{row[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="py-14 border-t bg-muted/20">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">ما استخدامات حمض الهيدروكلوريك في عُمان والخليج؟</h2>
            <p className="text-muted-foreground mb-8">
              حمض الهيدروكلوريك من أكثر الأحماض الصناعية استخداماً في السلطنة، ونورّد الدرجة والتعبئة المناسبتين لكل استخدام.
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {applications.map((a) => {
                const Icon = a.icon;
                return (
                  <div key={a.title} className="flex items-start gap-4 p-5 bg-background rounded-xl border border-border">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">{a.title}</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">{a.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-14 border-t">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-8">لماذا تشتري حمض الهيدروكلوريك من جلوبال كيميكالز ذ.م.م؟</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {reasons.map((r) => (
                <div key={r} className="flex items-start gap-3 p-4 bg-background rounded-lg border border-border">
                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-foreground">{r}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 border-t bg-muted/20">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center gap-2">
              <Truck className="w-6 h-6 text-primary" /> ما سرعة توصيل حمض الهيدروكلوريك داخل عُمان؟
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {omanDelivery.map((l) => (
                <div key={l.city} className="p-4 border rounded-lg text-center bg-background">
                  <p className="font-semibold text-foreground text-sm">{l.city}</p>
                  <p className="text-xs text-muted-foreground mt-1">{l.note}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-12 border-t">
          <div className="container mx-auto px-4 max-w-4xl">
            <h2 className="text-2xl font-bold text-foreground mb-4">كيماويات أخرى نوردها في عُمان</h2>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {related.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} hrefLang={l.en ? 'en' : undefined} className="text-primary hover:underline">{l.label}</Link>
                  {l.en && <En />}
                </li>
              ))}
            </ul>
            <p className="text-muted-foreground mt-6">
              اطلب عرض سعر: أخبرنا بالتركيز (تقني 30–33% أو مخبري 36–38%) وطريقة التعبئة والكمية وموقع التسليم، ويرد فريقنا بعرض سعر.
            </p>
            <p className="text-sm text-muted-foreground mt-4 flex items-center gap-2">
              <Mail className="w-4 h-4" /> للاستفسارات: <a href="mailto:info@gcoman.com" className="text-primary hover:underline">info@gcoman.com</a>
              — غلا، مسقط، سلطنة عُمان
            </p>
          </div>
        </section>

        <FAQSection faqs={faqs} heading="أسئلة شائعة عن حمض الهيدروكلوريك في عُمان" />
      </main>

      <Footer />
    </div>
  );
};

export default HydrochloricAcidOmanAr;
