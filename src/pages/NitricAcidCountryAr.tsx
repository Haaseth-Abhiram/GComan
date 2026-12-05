import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { SEO } from '@/components/SEO';
import { FAQStructuredData, BreadcrumbStructuredData, SpeakableStructuredData } from '@/components/StructuredData';
import { FAQSection } from '@/components/FAQSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { trackSelectContent } from '@/components/GoogleAnalytics';
import { Phone, Mail, Truck, FileCheck2, Factory, MessageCircle } from 'lucide-react';
import hubAr from '@/i18n/locales/hub-pages-ar.json';
import { arHubHref } from '@/lib/arHubs';
import type { NitricCountryKey } from '@/pages/NitricAcidCountry';

/**
 * Arabic bodies for the five GCC nitric acid pages —
 * /ar/chemical-supplier/nitric-acid-<uae|saudi-arabia|qatar|kuwait|bahrain>
 * (2026-11-27). Same model as NitricAcidOmanAr.tsx: a full Arabic body, so the
 * page may pass arTitle / arDescription to <SEO> and the /ar render becomes
 * indexable with reciprocal hreflang (Arabic SEO model, CLAUDE.md).
 *
 * Content rule: every fact restates the English page for the same country
 * (COUNTRIES / COMMON_FAQS / PACKS in NitricAcidCountry.tsx) — lead times,
 * delivery points, industrial areas, industries,
 * documents, FAQs, packs, UN 2031. Nothing new is claimed; no price is
 * published. If an English fact changes, change it here too.
 *
 * Meta lives in hub-pages-ar.json (`nitric-acid-<country>`), which
 * scripts/sync-ar-sitemap.mjs reads to decide the /ar URL is indexable.
 */

type CountryAr = {
  name: string; // used after في / إلى
  leadTime: string;
  intro: string;
  /** Saudi only: the phrasing Arabic buyers search, restating the page's own lead times. */
  searchLine?: string;
  points: { place: string; time: string }[];
  zones: string[];
  industries: string[];
  documents: string;
  faqs: { question: string; answer: string }[];
  /** Indexable /ar location pages for the country and the cities this page names. */
  locLinks: { to: string; label: string }[];
  keywords: string;
};

const COUNTRIES_AR: Record<NitricCountryKey, CountryAr> = {
  uae: {
    name: 'الإمارات',
    leadTime: 'جميع الإمارات 2–5 أيام عمل',
    intro:
      'تورّد جلوبال كيميكالز ذ.م.م حمض النيتريك 68% (HNO3) للمشترين في جميع أنحاء دولة الإمارات العربية المتحدة من مخزونها في مسقط. نوصل عبر شبكتنا اللوجستية الخاصة إلى دبي والشارقة وأبوظبي والفجيرة ورأس الخيمة خلال 2–5 أيام عمل، لتحصل مصانع الإمارات على مصدر توريد ثانٍ.',
    points: [
      { place: 'الفجيرة والساحل الشرقي', time: '2–5 أيام عمل' },
      { place: 'دبي والشارقة', time: '2–5 أيام عمل' },
      { place: 'أبوظبي ومدينة أبوظبي الصناعية (ICAD)', time: '2–5 أيام عمل' },
      { place: 'رأس الخيمة والإمارات الشمالية', time: '2–5 أيام عمل' },
    ],
    zones: [
      'المنطقة الحرة لجبل علي (JAFZA)',
      'مدينة دبي الصناعية',
      'مدينة أبوظبي الصناعية (ICAD)',
      'المنطقة الحرة لمطار الشارقة (SAIF Zone)',
      'المنطقة الحرة بالفجيرة',
      'منطقة رأس الخيمة الاقتصادية (RAKEZ)',
    ],
    industries: [
      'تصنيع الفولاذ المقاوم للصدأ — التخليل والتخميل قبل التسليم',
      'محطات التحلية والتناضح العكسي — التنظيف الحمضي للأغشية والمبادلات الحرارية',
      'مصانع الألبان والعصائر والمشروبات — المرحلة الحمضية في التنظيف في المكان (CIP)',
      'خطوط تشطيب المعادن والجلفنة',
      'مختبرات مراقبة الجودة والاختبار — هضم العينات لأجهزة ICP وAAS',
    ],
    documents:
      'ترافق كل حمولة شهادة تحليل، وصحيفة بيانات سلامة وفق نظام GHS بالإنجليزية والعربية، وفاتورة تجارية مرمّزة بأكواد النظام المنسق (HS)، ومستندات المنشأ الخاصة بالدرجة الموردة. للتسليم في المناطق الحرة، أرسل اسم المنطقة وبيانات الرخصة التجارية لشركتك، وتُجهَّز مستندات بوابة المنطقة الحرة قبل الإرسال.',
    faqs: [
      {
        question: 'ما مدة توصيل حمض النيتريك إلى دبي؟',
        answer:
          'خلال 2–5 أيام عمل من مسقط إلى دبي والشارقة وأبوظبي والفجيرة والإمارات الشمالية، عبر شبكتنا اللوجستية الخاصة.',
      },
      {
        question: 'هل توصلون حمض النيتريك إلى المناطق الحرة في الإمارات؟',
        answer:
          'نعم: المنطقة الحرة لجبل علي (JAFZA)، ومدينة دبي الصناعية، ومدينة أبوظبي الصناعية (ICAD)، والمنطقة الحرة لمطار الشارقة (SAIF Zone)، ومنطقة رأس الخيمة الاقتصادية (RAKEZ)، والمنطقة الحرة بالفجيرة. أرسل اسم المنطقة وبيانات رخصة شركتك مع الاستفسار، وتُجهَّز مستندات بوابة المنطقة الحرة قبل الإرسال.',
      },
      {
        question: 'هل توجد رسوم جمركية على حمض النيتريك المشحون من عُمان إلى الإمارات؟',
        answer:
          'عُمان والإمارات عضوتان في الاتحاد الجمركي لدول مجلس التعاون الخليجي. والمنتج الذي سُدِّدت رسومه الجمركية عند دخوله الأول إلى دول المجلس ترافقه مستندات الدخول التي تثبت السداد ومستندات المنشأ الخاصة بالدرجة الموردة، مع بقاء ضريبة القيمة المضافة على الاستيراد مسؤولية المستورد. اسأل مع طلب عرض السعر عن مجموعة المستندات التي يحتاجها مخلّصك الجمركي.',
      },
      {
        question: 'ما درجة حمض النيتريك التي يستخدمها مصنّعو الفولاذ المقاوم للصدأ في الإمارات؟',
        answer:
          'حمض النيتريك الصناعي 68%، ويُخفَّف في الموقع للتخليل والتخميل. وتستخدم مصانع الأغذية والمشروبات الدرجة الغذائية 68% لتنظيف CIP بتركيز 0.5–1.5% وعند 50–70 درجة مئوية، وتستخدم المختبرات الدرجة 68–70% (ACS أو المعادن النزرة) في زجاجات 500 مل أو 2.5 لتر.',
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
    keywords: 'مورد حمض النيتريك في الإمارات، حمض النيتريك دبي، حمض النيتريك أبوظبي، حمض النيتريك 68%، حمض النيتريك من عُمان',
  },
  'saudi-arabia': {
    name: 'السعودية',
    leadTime: 'الدمام والجبيل والرياض وجدة وينبع 2–5 أيام عمل',
    intro:
      'تصدّر جلوبال كيميكالز ذ.م.م حمض النيتريك 68% (HNO3) إلى المملكة العربية السعودية من مخزونها في مسقط. نوصل عبر شبكتنا اللوجستية الخاصة إلى المنطقة الشرقية والرياض وجدة وينبع خلال 2–5 أيام عمل. ولا تحتاج معظم الواردات الصناعية إلى وكيل سعودي في إطار الاتحاد الجمركي الخليجي.',
    searchLine:
      'نورّد حمض النيتريك إلى الدمام والخبر والجبيل والرياض وجدة وينبع خلال 2–5 أيام عمل من مسقط.',
    points: [
      { place: 'الدمام والخبر والجبيل', time: '2–5 أيام عمل' },
      { place: 'الرياض', time: '2–5 أيام عمل' },
      { place: 'جدة وينبع', time: '2–5 أيام عمل' },
    ],
    zones: [
      'مدينة الجبيل الصناعية',
      'مدينة ينبع الصناعية',
      'المدينتان الصناعيتان الثانية والثالثة بالدمام',
      'المدينة الصناعية الثانية بالرياض',
      'المدينة الصناعية بجدة',
    ],
    industries: [
      'صيانة مصانع البتروكيماويات والمصافي — إزالة الترسبات وتنظيف الخطوط',
      'تصنيع المعادن وتخميل الفولاذ المقاوم للصدأ',
      'معالجة المياه والتحلية — تنظيف الأغشية والمبادلات',
      'مصانع الأغذية والألبان والمشروبات — دورات الحمض في التنظيف في المكان (CIP)',
      'المختبرات الصناعية والجامعية — هضم العينات',
    ],
    documents:
      'ترافق كل شحنة شهادة تحليل، وصحيفة بيانات سلامة وفق نظام GHS بالإنجليزية والعربية، وفاتورة تجارية مرمّزة بأكواد النظام المنسق (HS)، ومستندات المنشأ الخاصة بالدرجة الموردة، وندعم مستندات SASO التي يقدّمها المستورد. أخبرنا بالاستخدام النهائي وبيانات المرسَل إليه عند الاستفسار.',
    faqs: [
      {
        question: 'كم تستغرق شحنة حمض النيتريك من عُمان إلى الدمام أو الرياض؟',
        answer:
          'نوصل عبر شبكتنا اللوجستية الخاصة إلى الدمام والخبر والجبيل والرياض وجدة وينبع خلال 2–5 أيام عمل من مسقط.',
      },
      {
        question: 'هل أحتاج إلى وكيل سعودي لاستيراد حمض النيتريك من عُمان؟',
        answer:
          'بالنسبة لمعظم الكيماويات الصناعية المتنقلة بين دول مجلس التعاون الخليجي، لا: تنتقل البضائع بين دول المجلس في إطار الاتحاد الجمركي. شركتك هي المستورد المسجَّل، ونحن نُعدّ المستندات التجارية وندعم مستندات SASO.',
      },
      {
        question: 'هل يمكنكم توريد حمض النيتريك في حاويات IBC أو بالجملة إلى الجبيل؟',
        answer:
          'نعم. يُشحن حمض النيتريك الصناعي 68% في عبوات 35 كغ وبراميل 60 كغ وحاويات IBC سعة 1,000 لتر، وتُسعَّر ترتيبات التوريد بالجملة لمستخدمي المصانع في الجبيل والمنطقة الشرقية.',
      },
      {
        question: 'هل تورّدون حمض النيتريك لمصانع الأغذية والأعلاف في السعودية؟',
        answer:
          'نعم. تستخدم مصانع الأغذية والأعلاف الدرجة الغذائية 68% للمرحلة الحمضية في التنظيف في المكان، مع شهادة تحليل لكل دفعة. ويمكن شحن طلبات الشاحنة الكاملة في براميل سعة 200 لتر، إلى جانب عبوات 35 كغ وبراميل 60 كغ وحاويات IBC سعة 1,000 لتر؛ أخبرنا بكميتك الشهرية ونخطّط الحمولات.',
      },
      {
        question: 'ما المستندات التي تحصل عليها فرق المشتريات السعودية لتسجيل الموردين ومنصة سابر؟',
        answer:
          'تتوفر لتأهيل الموردين شهادة ISO 9001:2015، وتسجيل JSRS، والسجل التجاري، ونماذج من شهادات التحليل، وصحيفة بيانات السلامة وفق نظام GHS بالإنجليزية والعربية. وعندما تحتاج الشحنة إلى شهادة مطابقة من سابر (SABER)، يتقدّم المستورد بالطلب على منصة سابر التابعة للهيئة السعودية للمواصفات والمقاييس والجودة (SASO)، ونزوّده بشهادات التحليل للدفعات وبيانات المنتج؛ واسأل مع طلب عرض السعر عن أي متطلبات إضافية.',
      },
    ],
    locLinks: [
      { to: '/ar/chemicals/saudi-arabia', label: 'توريد الكيماويات إلى السعودية' },
      { to: '/ar/chemicals/riyadh', label: 'الرياض' },
      { to: '/ar/chemicals/dammam', label: 'الدمام' },
      { to: '/ar/chemicals/jubail', label: 'الجبيل' },
      { to: '/ar/chemicals/jeddah', label: 'جدة' },
      { to: '/ar/chemicals/yanbu', label: 'ينبع' },
    ],
    keywords:
      'حمض النيتريك في السعودية، مورد حمض النيتريك الرياض، مورد حمض النيتريك الدمام، مورد حمض النيتريك الجبيل، حمض النيتريك 68%، حمض النيتريك من عُمان',
  },
  qatar: {
    name: 'قطر',
    leadTime: 'الدوحة ومسيعيد وراس لفان 2–5 أيام عمل',
    intro:
      'تورّد جلوبال كيميكالز ذ.م.م حمض النيتريك 68% (HNO3) إلى قطر من مخزونها في مسقط، خلال 2–5 أيام عمل إلى الدوحة ومسيعيد وراس لفان عبر شبكتنا اللوجستية الخاصة.',
    points: [
      { place: 'الدوحة والمنطقة الصناعية بالدوحة', time: '2–5 أيام عمل' },
      { place: 'مدينة مسيعيد الصناعية', time: '2–5 أيام عمل' },
      { place: 'راس لفان', time: '2–5 أيام عمل' },
    ],
    zones: ['المنطقة الصناعية بالدوحة', 'مدينة مسيعيد الصناعية', 'مدينة راس لفان الصناعية', 'المناطق الحرة في قطر'],
    industries: [
      'معالجة الغاز وصيانة البتروكيماويات — إزالة الترسبات والتنظيف',
      'تصنيع الصلب والمعادن — التخليل والتخميل',
      'التحلية وتبريد المناطق — تنظيف المبادلات والأغشية',
      'مصانع الأغذية والمشروبات — المرحلة الحمضية في التنظيف في المكان (CIP)',
      'المختبرات — الهضم لأجهزة ICP وAAS',
    ],
    documents:
      'تُورَّد كل حمولة مع شهادة تحليل، وصحيفة بيانات سلامة وفق نظام GHS بالإنجليزية والعربية، وفاتورة تجارية مرمّزة بأكواد النظام المنسق (HS)، ومستندات المنشأ الخاصة بالدرجة الموردة، إضافة إلى مستندات التخليص الجمركي.',
    faqs: [
      {
        question: 'كم تستغرق شحنة حمض النيتريك من عُمان إلى الدوحة؟',
        answer:
          'خلال 2–5 أيام عمل إلى الدوحة ومسيعيد وراس لفان عبر شبكتنا اللوجستية الخاصة. وللتسليم إلى راس لفان، أرسل متطلبات الدخول إلى الموقع مع الطلب.',
      },
      {
        question: 'ما المستندات المرافقة لحمض النيتريك المشحون إلى قطر؟',
        answer:
          'شهادة تحليل للدفعة، وصحيفة بيانات سلامة وفق نظام GHS بالإنجليزية والعربية، وفاتورة تجارية مرمّزة بأكواد HS، ومستندات المنشأ الخاصة بالدرجة الموردة، مع مستندات التخليص الجمركي.',
      },
      {
        question: 'ما أحجام التعبئة التي يمكن توصيلها إلى قطر؟',
        answer:
          'حمض النيتريك الصناعي والغذائي 68% في عبوات 35 كغ وبراميل 60 كغ وحاويات IBC سعة 1,000 لتر، والدرجة المخبرية 68–70% في زجاجات كهرمانية 500 مل و2.5 لتر. وتُخطَّط الحمولات المختلطة مع منتجات أخرى وفق متطلبات فصل البضائع الخطرة؛ اسأل مع طلب عرض السعر.',
      },
    ],
    locLinks: [
      { to: '/ar/chemicals/qatar', label: 'توريد الكيماويات إلى قطر' },
      { to: '/ar/chemicals/doha', label: 'الدوحة' },
    ],
    keywords: 'مورد حمض النيتريك في قطر، حمض النيتريك الدوحة، حمض النيتريك مسيعيد، حمض النيتريك 68%، حمض النيتريك من عُمان',
  },
  kuwait: {
    name: 'الكويت',
    leadTime: 'مدينة الكويت والشعيبة والأحمدي 2–5 أيام عمل',
    intro:
      'تورّد جلوبال كيميكالز ذ.م.م حمض النيتريك 68% (HNO3) إلى الكويت من مخزونها في مسقط، خلال 2–5 أيام عمل عبر شبكتنا اللوجستية الخاصة، وترافقها مستندات جمركية ومستندات منشأ كاملة للتخليص في الكويت.',
    points: [
      { place: 'مدينة الكويت والشويخ', time: '2–5 أيام عمل' },
      { place: 'منطقة الشعيبة الصناعية', time: '2–5 أيام عمل' },
      { place: 'الأحمدي وميناء عبدالله', time: '2–5 أيام عمل' },
    ],
    zones: ['منطقة الشعيبة الصناعية', 'ميناء عبدالله', 'منطقة صبحان الصناعية', 'أمغرة', 'منطقة الشويخ الصناعية'],
    industries: [
      'صيانة المصافي والحقول النفطية — إزالة الترسبات وتنظيف الخطوط',
      'تصنيع المعادن — تخليل الفولاذ المقاوم للصدأ وتخميله',
      'محطات التحلية والطاقة — تنظيف المبادلات والأغشية',
      'مصانع الألبان والمشروبات — المرحلة الحمضية في التنظيف في المكان (CIP)',
      'مختبرات الاختبار — هضم العينات',
    ],
    documents:
      'ترافق كل شحنة شهادة تحليل، وصحيفة بيانات سلامة وفق نظام GHS بالإنجليزية والعربية، وفاتورة تجارية مرمّزة بأكواد النظام المنسق (HS)، ومستندات المنشأ الخاصة بالدرجة الموردة، مع المستندات الجمركية الكاملة للتخليص في الكويت.',
    faqs: [
      {
        question: 'كم تستغرق شحنة حمض النيتريك من عُمان إلى الكويت؟',
        answer:
          'خلال 2–5 أيام عمل من مسقط إلى مدينة الكويت والشعيبة والأحمدي، عبر شبكتنا اللوجستية الخاصة.',
      },
      {
        question: 'هل يمكنكم توريد حمض النيتريك لصيانة المصافي في الكويت؟',
        answer:
          'نعم. يُشحن حمض النيتريك الصناعي 68% لإزالة الترسبات والتخميل وتنظيف الخطوط في براميل 60 كغ وحاويات IBC سعة 1,000 لتر، مع شهادة تحليل لكل دفعة وصحيفة بيانات سلامة وفق نظام GHS. وتتوفر مستندات ISO 9001:2015 وJSRS لتسجيل الموردين.',
      },
      {
        question: 'هل حمض النيتريك من عُمان معفى من الرسوم الجمركية في الكويت؟',
        answer:
          'المنتج الذي سُدِّدت رسومه الجمركية عند دخوله الأول إلى دول المجلس ترافقه مستندات الدخول التي تثبت السداد ومستندات المنشأ الخاصة بالدرجة الموردة في إطار الاتحاد الجمركي لدول مجلس التعاون الخليجي، ويتولى المستورد تخليص البضائع في الكويت. اسأل مع طلب عرض السعر عن مجموعة المستندات التي يحتاجها مخلّصك الجمركي.',
      },
    ],
    locLinks: [
      { to: '/ar/chemicals/kuwait', label: 'توريد الكيماويات إلى الكويت' },
      { to: '/ar/chemicals/kuwait-city', label: 'مدينة الكويت' },
    ],
    keywords: 'مورد حمض النيتريك في الكويت، حمض النيتريك الشعيبة، حمض النيتريك 68%، حمض النيتريك من عُمان',
  },
  bahrain: {
    name: 'البحرين',
    leadTime: 'المنامة وسترة ومدينة سلمان الصناعية 2–5 أيام عمل',
    intro:
      'تورّد جلوبال كيميكالز ذ.م.م حمض النيتريك 68% (HNO3) إلى البحرين من مخزونها في مسقط، خلال 2–5 أيام عمل إلى المنامة والمناطق الصناعية عبر شبكتنا اللوجستية الخاصة.',
    points: [
      { place: 'المنامة', time: '2–5 أيام عمل' },
      { place: 'سترة', time: '2–5 أيام عمل' },
      { place: 'مدينة سلمان الصناعية (الحد، BIIP)', time: '2–5 أيام عمل' },
    ],
    zones: [
      'منطقة سترة الصناعية',
      'حديقة البحرين الدولية للاستثمار (الحد)',
      'مدينة سلمان الصناعية',
      'ميناء سلمان',
      'عسكر',
    ],
    industries: [
      'معالجة الألمنيوم والمعادن — التنظيف والتخميل',
      'صيانة المصافي — إزالة الترسبات وتنظيف الخطوط',
      'محطات التحلية والطاقة — تنظيف المبادلات والأغشية',
      'مصانع الأغذية والمشروبات — المرحلة الحمضية في التنظيف في المكان (CIP)',
      'المختبرات — الهضم لأجهزة ICP وAAS',
    ],
    documents:
      'ترافق كل حمولة شهادة تحليل، وصحيفة بيانات سلامة وفق نظام GHS بالإنجليزية والعربية، وفاتورة تجارية مرمّزة بأكواد النظام المنسق (HS)، ومستندات المنشأ الخاصة بالدرجة الموردة للتخليص الجمركي في البحرين.',
    faqs: [
      {
        question: 'كم تستغرق شحنة حمض النيتريك من عُمان إلى البحرين؟',
        answer:
          'خلال 2–5 أيام عمل من مسقط إلى المنامة وسترة ومدينة سلمان الصناعية، عبر شبكتنا اللوجستية الخاصة.',
      },
      {
        question: 'ما مستندات المنشأ المرافقة لحمض النيتريك المشحون إلى البحرين؟',
        answer:
          'ترافق كل شحنة إلى البحرين مستندات المنشأ الخاصة بالدرجة الموردة، إلى جانب شهادة التحليل، وصحيفة بيانات السلامة وفق نظام GHS بالإنجليزية والعربية، وفاتورة تجارية مرمّزة بأكواد HS.',
      },
      {
        question: 'ما عبوات حمض النيتريك التي يمكن شحنها إلى البحرين؟',
        answer:
          'حمض النيتريك الصناعي والغذائي 68% في عبوات 35 كغ وبراميل 60 كغ وحاويات IBC سعة 1,000 لتر، والدرجة المخبرية 68–70% في زجاجات 500 مل و2.5 لتر. ويمكن شحن طلبات المختبرات الصغيرة ضمن حمولة مختلطة.',
      },
    ],
    locLinks: [{ to: '/ar/chemicals/bahrain', label: 'توريد الكيماويات إلى البحرين' }],
    keywords: 'مورد حمض النيتريك في البحرين، حمض النيتريك المنامة، حمض النيتريك 68%، حمض النيتريك من عُمان',
  },
};

const COUNTRY_ORDER: NitricCountryKey[] = ['uae', 'saudi-arabia', 'qatar', 'kuwait', 'bahrain'];

// Other export pages for the same market (mirrors SAME_MARKET in
// NitricAcidCountry.tsx). Linked to the /ar twin where it is indexable, else to
// the English page marked (بالإنجليزية) — see lib/arHubs.
const SAME_MARKET_AR: Partial<Record<NitricCountryKey, { label: string; slug: string }[]>> = {
  uae: [
    { label: 'هيبوكلوريت الكالسيوم', slug: 'calcium-hypochlorite-uae' },
    { label: 'الصودا الكاوية', slug: 'caustic-soda-uae' },
    { label: 'حمض الهيدروكلوريك', slug: 'hydrochloric-acid-uae' },
  ],
  'saudi-arabia': [
    { label: 'الصودا الكاوية', slug: 'caustic-soda-saudi-arabia' },
    { label: 'حمض الهيدروكلوريك', slug: 'hydrochloric-acid-saudi-arabia' },
  ],
  bahrain: [{ label: 'هيبوكلوريت الكالسيوم', slug: 'calcium-hypochlorite-bahrain' }],
};

const COMMON_FAQS_AR = (name: string) => [
  {
    question: `ما درجات حمض النيتريك التي يمكنكم توريدها إلى ${name}؟`,
    answer:
      'الدرجة الصناعية / التقنية HNO3 بتركيز 68% للتخليل والتخميل وإزالة الترسبات ومعادلة المياه العادمة؛ والدرجة الغذائية 68% لدورات الحمض في التنظيف في المكان (CIP) بمصانع الألبان والتخمير والمشروبات؛ والدرجة المخبرية 68–70% (ACS أو المعادن النزرة، الكثافة النوعية عادةً 1.41–1.42 عند 20 درجة مئوية) لهضم العينات لأجهزة ICP-MS وAAS. رقم CAS ‏7697-37-2.',
  },
  {
    question: `كيف يُنقل حمض النيتريك إلى ${name}؟`,
    answer:
      'حمض النيتريك 68% مصنّف برقم الأمم المتحدة UN 2031، الفئة 8 مع خطر ثانوي: مادة مؤكسدة (5.1)، مجموعة التعبئة II. يُنقل في عبوات وبراميل وحاويات IBC من البولي إيثيلين عالي الكثافة (HDPE) معتمدة من الأمم المتحدة، بمعزل عن المواد العضوية والعوامل المختزلة والمواد القابلة للاشتعال، مع وجود صحيفة بيانات السلامة على متن المركبة.',
  },
];

const PACKS_AR = [
  {
    grade: 'الدرجة الصناعية / التقنية',
    strength: '68% HNO3',
    packs: 'عبوة 35 كغ · برميل 60 كغ · برميل 200 لتر · حاوية IBC سعة 1,000 لتر · بالجملة عند الطلب',
    link: '/ar/products/food-beverage/nitric-acid-68',
  },
  {
    grade: 'الدرجة الغذائية (CIP)',
    strength: '68% HNO3',
    packs: 'عبوة 35 كغ · برميل 60 كغ · حاوية IBC سعة 1,000 لتر',
    link: '/ar/products/food-beverage/nitric-acid-68',
  },
  {
    grade: 'الدرجة المخبرية (ACS / المعادن النزرة)',
    strength: '68–70%، الكثافة النوعية ≈1.41–1.42',
    packs: 'زجاجات كهرمانية 500 مل و2.5 لتر',
    link: '/ar/products/lab-chemicals/nitric-acid-lab',
  },
];

const bulkWhatsAppAr = (name: string) =>
  'https://wa.me/96892772305?text=' +
  encodeURIComponent(
    `استفسار عن حمض النيتريك بالجملة إلى ${name} (gcoman.com). الدرجة/التركيز: 68% ___. الكمية الشهرية (طن): ___. التعبئة: IBC / بالجملة / براميل. مدينة التسليم: ___. الشركة: ___`
  );

const NitricAcidCountryAr = ({ country }: { country: NitricCountryKey }) => {
  const c = COUNTRIES_AR[country];
  const meta = hubAr.hubPages[`nitric-acid-${country}` as keyof typeof hubAr.hubPages];
  const urlEn = `https://gcoman.com/chemical-supplier/nitric-acid-${country}`;
  const urlAr = `https://gcoman.com/ar/chemical-supplier/nitric-acid-${country}`;
  const faqs = [...c.faqs, ...COMMON_FAQS_AR(c.name)];
  const breadcrumbItems = [
    { name: 'الرئيسية', url: 'https://gcoman.com/' },
    { name: 'مورد حمض النيتريك في عُمان والخليج', url: 'https://gcoman.com/ar/chemical-supplier/nitric-acid-oman' },
    { name: `مورد حمض النيتريك في ${c.name}`, url: urlAr },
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
              <Badge className="mb-4 text-sm px-4 py-1.5">68% HNO3 • {c.leadTime} • ISO 9001:2015 • JSRS</Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">مورد حمض النيتريك في {c.name}</h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed speakable">{c.intro}</p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="gap-2" onClick={() => trackSelectContent('cta_button', `nitric_${country}_ar_whatsapp`)}>
                  <a href={bulkWhatsAppAr(c.name)} target="_blank" rel="noopener noreferrer nofollow">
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
                  <Truck className="w-6 h-6 text-primary" /> كيف يصل حمض النيتريك إلى {c.name}؟
                </h2>
                {c.searchLine && <p className="text-muted-foreground mb-4 leading-relaxed speakable">{c.searchLine}</p>}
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
                  <Factory className="w-6 h-6 text-primary" /> من يستخدم حمض النيتريك في {c.name}؟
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
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">ما درجات حمض النيتريك وأحجام التعبئة المتوفرة للتوريد إلى {c.name}؟</h2>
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
                        <td className="px-4 py-2 text-muted-foreground whitespace-nowrap">{p.strength}</td>
                        <td className="px-4 py-2 text-muted-foreground">{p.packs}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h2 className="text-2xl font-bold text-foreground mt-10 mb-3 flex items-center gap-2">
                <FileCheck2 className="w-6 h-6 text-primary" /> ما المستندات المرافقة لكل شحنة؟
              </h2>
              <p className="text-muted-foreground leading-relaxed max-w-3xl">{c.documents}</p>
            </div>
          </div>
        </section>

        <section className="py-14 border-t" id="bulk-supply">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3 flex items-center gap-2">
                <Truck className="w-6 h-6 text-primary" /> هل يمكنكم توريد حمض النيتريك بالجملة إلى {c.name}؟
              </h2>
              <p className="text-muted-foreground leading-relaxed max-w-3xl mb-6 speakable">
                نعم. تورّد جلوبال كيميكالز ذ.م.م حمض النيتريك 68% بالجملة إلى {c.name} من مخزونها في مسقط:
                حمولات كاملة من حاويات IBC سعة 1,000 لتر، مع تسعير ترتيبات التوريد بالجملة لمستخدمي المصانع، وطلبات توريد ثابتة بجدول
                شهري للمستخدمين المنتظمين. مهل التسليم كما هي أعلاه ({c.leadTime}).
              </p>
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="rounded-lg border border-border p-5">
                  <h3 className="font-semibold text-foreground mb-2">صيغ التوريد بالجملة والمستندات</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    حاويات IBC سعة 1,000 لتر وترتيبات التوريد بالجملة عند الطلب، إلى جانب عبوات 35 كغ وبراميل 60 كغ و200 لتر. ترافق كل حمولة شهادة تحليل للدفعة،
                    وصحيفة بيانات سلامة وفق نظام GHS، ومستندات المنشأ الخاصة بالدرجة الموردة، ومستندات نقل البضائع الخطرة برقم الأمم المتحدة
                    UN 2031 (الفئة 8، مع خطر ثانوي: مادة مؤكسدة).
                  </p>
                </div>
                <div className="rounded-lg border border-border p-5">
                  <h3 className="font-semibold text-foreground mb-2">كيف تحصل على سعر الجملة للتوريد إلى {c.name}؟</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    أرسل التركيز والدرجة، والكمية الشهرية بالطن، وطريقة التعبئة، ومدينة التسليم. يُسعَّر التوريد بالجملة بالطن
                    وفق شرائح الكمية، ويُعَدّ عرض السعر بناءً على هذه البيانات.
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild size="lg" className="gap-2" onClick={() => trackSelectContent('cta_button', `nitric_${country}_ar_bulk_whatsapp`)}>
                  <a href={bulkWhatsAppAr(c.name)} target="_blank" rel="noopener noreferrer nofollow">
                    <MessageCircle className="w-5 h-5" /> استفسار بالجملة عبر واتساب
                  </a>
                </Button>
                <Button asChild variant="outline" size="lg" className="gap-2">
                  <a href="mailto:info@gcoman.com">
                    <Mail className="w-5 h-5" /> info@gcoman.com
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 border-t">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold text-foreground mb-3">المواصفات وصفحات ذات صلة</h2>
              <p className="text-muted-foreground leading-relaxed">
                الدرجات ومهل التسليم إلى جميع دول الخليج على صفحة{' '}
                <Link to="/ar/chemical-supplier/nitric-acid-oman" className="text-primary hover:underline">مورد حمض النيتريك في عُمان</Link>،
                وجدول المواصفات الكامل بالإنجليزية على صفحة{' '}
                <Link to="/chemical-supplier/nitric-acid-oman" className="text-primary hover:underline" lang="en" dir="ltr">Nitric Acid Supplier Oman &amp; GCC</Link>.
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
                .{' '}حمض النيتريك إلى أسواق الخليج الأخرى:{' '}
                {COUNTRY_ORDER.filter((k) => k !== country).map((k, i, arr) => (
                  <span key={k}>
                    <Link to={`/ar/chemical-supplier/nitric-acid-${k}`} className="text-primary hover:underline">{COUNTRIES_AR[k].name}</Link>
                    {i < arr.length - 1 ? '، ' : '.'}
                  </span>
                ))}
                {SAME_MARKET_AR[country] && (
                  <>
                    {' '}ونشحن أيضاً إلى {c.name}:{' '}
                    {SAME_MARKET_AR[country]!.map((l, i, arr) => {
                      const href = arHubHref(l.slug);
                      return (
                        <span key={l.slug}>
                          <Link to={href.to} className="text-primary hover:underline" hrefLang={href.en ? 'en' : undefined}>{l.label}</Link>
                          {href.en && ' (بالإنجليزية)'}
                          {i < arr.length - 1 ? '، ' : '.'}
                        </span>
                      );
                    })}
                  </>
                )}
              </p>
              <p className="text-sm text-muted-foreground mt-4 flex items-center gap-2">
                <Mail className="w-4 h-4" /> للاستفسارات: <a href="mailto:info@gcoman.com" className="text-primary hover:underline">info@gcoman.com</a>
                — <span dir="ltr">+968 9277 2305</span> — مسقط، سلطنة عُمان
              </p>
            </div>
          </div>
        </section>

        <FAQSection faqs={faqs} heading={`أسئلة شائعة عن حمض النيتريك في ${c.name}`} />
      </main>

      <Footer />
    </div>
  );
};

export default NitricAcidCountryAr;
