import { Link, useLocation } from 'react-router-dom';
import NitricAcidCountryAr from '@/pages/NitricAcidCountryAr';
import hubAr from '@/i18n/locales/hub-pages-ar.json';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { SEO } from '@/components/SEO';
import { FAQStructuredData, BreadcrumbStructuredData, SpeakableStructuredData } from '@/components/StructuredData';
import { FAQSection } from '@/components/FAQSection';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { trackSelectContent } from '@/components/GoogleAnalytics';
import { Phone, ArrowRight, Truck, FileCheck2, Factory, MessageCircle } from 'lucide-react';

/**
 * Nitric acid, one page per GCC destination market (2026-10-16).
 *
 * Why: on Google and Bing, every #1 for "nitric acid supplier <country>" in
 * the UAE, Saudi Arabia, Qatar, Kuwait and Bahrain is a page whose title names
 * that country (chemstock.ae, deluxechemical.com, enviroblend-group.com,
 * chimisrl.com/<country>/nitric-acid.htm ...). Most run 190–260 words. The
 * nitric hub covered each country in one table row, so for those queries we
 * were absent, not outranked — the condition the NitricAcidOman.tsx header
 * sets for building a page.
 *
 * Scope is deliberately closed: one product, the five GCC export markets. This
 * is NOT the start of a product × city machine (HANDOFF / number-one-plan hard
 * limits). Each page must stay materially different — its own delivery
 * points, zones, industries and FAQs — or it becomes a doorway page.
 *
 * Lead times follow the owner's instruction of 2026-11-27: every GCC
 * destination is 2–5 business days through the company's own logistics
 * network, and route/crossing details are not published. Industries are named as
 * markets, never as customers. The dangerous-goods line is the UN Model
 * Regulations entry for 65–70% nitric acid.
 */

export type NitricCountryKey = 'uae' | 'saudi-arabia' | 'qatar' | 'kuwait' | 'bahrain';

type CountryData = {
  name: string;
  inName: string; // "the UAE" vs "Qatar"
  title: string;
  description: string;
  intro: string;
  leadTime: string;
  points: { place: string; time: string }[];
  zones: string[];
  industries: string[];
  documents: string;
  faqs: { question: string; answer: string }[];
  locationPage?: string;
};

const COUNTRIES: Record<NitricCountryKey, CountryData> = {
  uae: {
    name: 'UAE',
    inName: 'the UAE',
    title: 'Nitric Acid Supplier UAE | 68% HNO3 Delivered from Oman',
    description:
      'Nitric acid 68% for Dubai, Abu Dhabi, Sharjah & Fujairah from Muscat stock, delivered in 2–5 business days. Carboys, drums, IBCs. CoA, SDS, GCC CoO.',
    intro:
      'Global Chemicals LLC supplies 68% nitric acid (HNO3) to buyers across the United Arab Emirates from stock in Muscat. Our own logistics network delivers to every emirate within 2–5 business days, so UAE plants get a second source of supply.',
    leadTime: 'All emirates 2–5 business days',
    points: [
      { place: 'Fujairah & east coast', time: '2–5 business days' },
      { place: 'Dubai & Sharjah', time: '2–5 business days' },
      { place: 'Abu Dhabi & ICAD', time: '2–5 business days' },
      { place: 'Ras Al Khaimah & northern emirates', time: '2–5 business days' },
    ],
    zones: ['JAFZA', 'Dubai Industrial City', 'ICAD Abu Dhabi', 'Sharjah SAIF Zone', 'Fujairah Free Zone', 'RAKEZ'],
    industries: [
      'Stainless steel fabrication — pickling and passivation before handover',
      'Desalination and RO plants — acid cleaning of membranes and heat exchangers',
      'Dairy, juice and beverage plants — the acid stage of CIP',
      'Metal finishing and galvanising lines',
      'QC and testing laboratories — ICP and AAS sample digestion',
    ],
    documents:
      'Each load travels with a Certificate of Analysis, a GHS Safety Data Sheet in English and Arabic, an HS-coded commercial invoice and the origin documents for the grade. For free-zone delivery, send the zone and company licence details and the gate paperwork is prepared before dispatch.',
    faqs: [
      {
        question: 'How fast can you deliver nitric acid to Dubai?',
        answer:
          'Within 2–5 business days from Muscat to Dubai, Sharjah, Abu Dhabi, Fujairah and the northern emirates, delivered through our own logistics network.',
      },
      {
        question: 'Do you deliver nitric acid into UAE free zones?',
        answer:
          'Yes: JAFZA, Dubai Industrial City, ICAD Abu Dhabi, SAIF Zone, RAKEZ and Fujairah Free Zone. Give us the zone and your company licence details with the enquiry and the free-zone gate documentation is prepared before dispatch.',
      },
      {
        question: 'Is there customs duty on nitric acid shipped from Oman to the UAE?',
        answer:
          'Oman and the UAE are both in the GCC customs union. Product on which duty was paid at first entry into the GCC travels with the duty-paid entry documents and the origin documents for the grade; import VAT is still accounted for by the importer. Ask with your quote for the document set your customs broker needs.',
      },
      {
        question: 'Which nitric acid grade do UAE stainless steel fabricators use?',
        answer:
          'Industrial 68% nitric acid, diluted on site for pickling and passivation. Food and beverage plants use the food-contact 68% grade for CIP at 0.5–1.5% and 50–70°C, and laboratories use the 68–70% ACS or trace-metal grade in 500 mL or 2.5 L bottles.',
      },
    ],
    locationPage: '/chemicals/uae',
  },
  'saudi-arabia': {
    name: 'Saudi Arabia',
    inName: 'Saudi Arabia',
    title: 'Nitric Acid Supplier Saudi Arabia | 68% HNO3 from Oman',
    description:
      'Nitric acid 68% for Dammam, Jubail, Riyadh & Jeddah from Muscat stock, delivered in 2–5 business days. CoA, SDS, GCC CoO, SASO support.',
    intro:
      'Global Chemicals LLC exports 68% nitric acid (HNO3) to Saudi Arabia from stock in Muscat. Our own logistics network delivers to the Eastern Province, Riyadh, Jeddah and Yanbu within 2–5 business days. Most industrial imports need no Saudi agent under the GCC customs union.',
    leadTime: 'Dammam, Jubail, Riyadh & Jeddah 2–5 business days',
    points: [
      { place: 'Dammam, Khobar & Jubail', time: '2–5 business days' },
      { place: 'Riyadh', time: '2–5 business days' },
      { place: 'Jeddah & Yanbu', time: '2–5 business days' },
    ],
    zones: ['Jubail Industrial City', 'Yanbu Industrial City', 'Dammam 2nd & 3rd Industrial Cities', 'Riyadh 2nd Industrial City', 'Jeddah Industrial City'],
    industries: [
      'Petrochemical and refinery maintenance — descaling and line cleaning',
      'Metal fabrication and stainless steel passivation',
      'Water treatment and desalination — membrane and exchanger cleaning',
      'Food, dairy and beverage plants — CIP acid cycles',
      'Industrial and university laboratories — sample digestion',
    ],
    documents:
      'Each consignment carries a Certificate of Analysis, a GHS Safety Data Sheet in English and Arabic, an HS-coded commercial invoice and the origin documents for the grade, and we support the SASO documentation your importer files. Tell us the end use and the consignee details when you enquire.',
    faqs: [
      {
        question: 'How long does nitric acid take from Oman to Dammam or Riyadh?',
        answer:
          'Within 2–5 business days from Muscat to Dammam, Khobar, Jubail, Riyadh, Jeddah and Yanbu, delivered through our own logistics network.',
      },
      {
        question: 'Do I need a Saudi agent to import nitric acid from Oman?',
        answer:
          'For most industrial chemicals moving between GCC states, no: goods move between GCC states under the customs union. Your company is the importer of record; we prepare the commercial documents and support the SASO paperwork.',
      },
      {
        question: 'Can you supply nitric acid in IBCs or bulk to Jubail?',
        answer:
          'Yes. Industrial 68% nitric acid ships in 35 kg carboys, 60 kg drums and 1,000 L IBCs, and bulk arrangements are quoted for plant-scale users in Jubail and the Eastern Province.',
      },
      {
        question: 'Do you supply nitric acid to food and feed manufacturers in Saudi Arabia?',
        answer:
          'Yes. Food and feed plants use the food-contact 68% grade for the acid stage of clean-in-place, with a Certificate of Analysis for every batch. Full-truck orders can ship in 200 L drums, as well as 35 kg carboys, 60 kg drums and 1,000 L IBCs; tell us your monthly volume and we plan the loads.',
      },
      {
        question: 'What documents do Saudi procurement teams get for vendor registration and SABER?',
        answer:
          'Our ISO 9001:2015 certificate, JSRS registration, commercial registration, sample Certificates of Analysis and the GHS Safety Data Sheet in English and Arabic are available for vendor qualification. Where a consignment needs a SABER conformity certificate, your importer applies on the SASO SABER platform and we supply the batch Certificates of Analysis and product data; ask with your quote for anything further it requires.',
      },
    ],
    locationPage: '/chemicals/saudi-arabia',
  },
  qatar: {
    name: 'Qatar',
    inName: 'Qatar',
    title: 'Nitric Acid Supplier Qatar | 68% HNO3, Doha in 2–5 Days',
    description:
      'Nitric acid 68% for Doha, Mesaieed & Ras Laffan from Muscat stock in 2–5 business days. Industrial, food-contact & lab grades. CoA, SDS, GCC CoO.',
    intro:
      'Global Chemicals LLC supplies 68% nitric acid (HNO3) to Qatar from stock in Muscat, delivered through our own logistics network within 2–5 business days to Doha, Mesaieed and Ras Laffan.',
    leadTime: 'Doha, Mesaieed & Ras Laffan 2–5 business days',
    points: [
      { place: 'Doha & Doha Industrial Area', time: '2–5 business days' },
      { place: 'Mesaieed Industrial City', time: '2–5 business days' },
      { place: 'Ras Laffan', time: '2–5 business days' },
    ],
    zones: ['Doha Industrial Area', 'Mesaieed Industrial City', 'Ras Laffan Industrial City', 'Qatar Free Zones'],
    industries: [
      'Gas processing and petrochemical maintenance — descaling and cleaning',
      'Steel and metal fabrication — pickling and passivation',
      'Desalination and district cooling — exchanger and membrane cleaning',
      'Food and beverage plants — CIP acid stage',
      'Laboratories — ICP and AAS digestion',
    ],
    documents:
      'Every load is supplied with a Certificate of Analysis, a GHS Safety Data Sheet in English and Arabic, an HS-coded commercial invoice and the origin documents for the grade, plus the customs clearance documents for entry into Qatar.',
    faqs: [
      {
        question: 'How long does nitric acid take from Oman to Doha?',
        answer:
          'Within 2–5 business days to Doha, Mesaieed and Ras Laffan, delivered through our own logistics network. For Ras Laffan, send the site access requirements with the order.',
      },
      {
        question: 'Which documents come with nitric acid shipped to Qatar?',
        answer:
          'A Certificate of Analysis for the batch, a GHS Safety Data Sheet in English and Arabic, an HS-coded commercial invoice and the origin documents for the grade, together with the customs clearance paperwork for Qatar.',
      },
      {
        question: 'What pack sizes can be delivered to Qatar?',
        answer:
          'Industrial and food-contact 68% nitric acid in 35 kg carboys, 60 kg drums and 1,000 L IBCs; laboratory grade 68–70% in 500 mL and 2.5 L amber glass bottles. Mixed loads with other products are planned subject to dangerous-goods segregation; ask with your quote.',
      },
    ],
  },
  kuwait: {
    name: 'Kuwait',
    inName: 'Kuwait',
    title: 'Nitric Acid Supplier Kuwait | 68% HNO3 from Oman, 2–5 Days',
    description:
      'Nitric acid 68% for Kuwait City, Shuaiba & Ahmadi from Muscat stock in 2–5 business days. Carboys, drums, IBCs. CoA, GHS SDS, GCC Certificate of Origin.',
    intro:
      'Global Chemicals LLC supplies 68% nitric acid (HNO3) to Kuwait from stock in Muscat, delivered through our own logistics network within 2–5 business days. Consignments travel with full customs and origin documentation for clearance into Kuwait.',
    leadTime: 'Kuwait City, Shuaiba & Ahmadi 2–5 business days',
    points: [
      { place: 'Kuwait City & Shuwaikh', time: '2–5 business days' },
      { place: 'Shuaiba Industrial Area', time: '2–5 business days' },
      { place: 'Ahmadi & Mina Abdullah', time: '2–5 business days' },
    ],
    zones: ['Shuaiba Industrial Area', 'Mina Abdullah', 'Sabhan Industrial Area', 'Amghara', 'Shuwaikh Industrial Area'],
    industries: [
      'Refinery and oilfield maintenance — descaling and line cleaning',
      'Metal fabrication — stainless steel pickling and passivation',
      'Desalination and power plants — exchanger and membrane cleaning',
      'Dairy and beverage plants — CIP acid stage',
      'Testing laboratories — sample digestion',
    ],
    documents:
      'Each consignment carries a Certificate of Analysis, a GHS Safety Data Sheet in English and Arabic, an HS-coded commercial invoice and the origin documents for the grade, with the full customs documentation for entry into Kuwait.',
    faqs: [
      {
        question: 'How long does nitric acid take from Oman to Kuwait?',
        answer:
          'Within 2–5 business days from Muscat to Kuwait City, Shuaiba and Ahmadi, delivered through our own logistics network.',
      },
      {
        question: 'Can you supply nitric acid for refinery maintenance in Kuwait?',
        answer:
          'Yes. Industrial 68% nitric acid for descaling, passivation and line cleaning ships in 60 kg drums and 1,000 L IBCs, with a Certificate of Analysis per batch and a GHS Safety Data Sheet. Our ISO 9001:2015 and JSRS documentation is available for vendor registration.',
      },
      {
        question: 'Is nitric acid from Oman duty-free in Kuwait?',
        answer:
          'Product on which duty was paid at first entry into the GCC travels with the duty-paid entry documents and the origin documents for the grade under the GCC customs union; your importer clears the goods in Kuwait. Ask with your quote for the document set your customs broker needs.',
      },
    ],
  },
  bahrain: {
    name: 'Bahrain',
    inName: 'Bahrain',
    title: 'Nitric Acid Supplier Bahrain | 68% HNO3, Manama 2–5 Days',
    description:
      'Nitric acid 68% for Manama, Sitra & Salman Industrial City from Muscat stock in 2–5 business days. CoA, SDS, GCC preferential CoO.',
    intro:
      'Global Chemicals LLC supplies 68% nitric acid (HNO3) to Bahrain from stock in Muscat, delivered through our own logistics network within 2–5 business days to Manama and the industrial areas.',
    leadTime: 'Manama, Sitra & Salman Industrial City 2–5 business days',
    points: [
      { place: 'Manama', time: '2–5 business days' },
      { place: 'Sitra', time: '2–5 business days' },
      { place: 'Salman Industrial City (Hidd, BIIP)', time: '2–5 business days' },
    ],
    zones: ['Sitra Industrial Area', 'Bahrain International Investment Park (Hidd)', 'Salman Industrial City', 'Mina Salman', 'Askar'],
    industries: [
      'Aluminium and metal processing — cleaning and passivation',
      'Refinery maintenance — descaling and line cleaning',
      'Desalination and power plants — exchanger and membrane cleaning',
      'Food and beverage plants — CIP acid stage',
      'Laboratories — ICP and AAS digestion',
    ],
    documents:
      'Every load carries a Certificate of Analysis, a GHS Safety Data Sheet in English and Arabic, an HS-coded commercial invoice and the origin documents for the grade for customs clearance into Bahrain.',
    faqs: [
      {
        question: 'How long does nitric acid take from Oman to Bahrain?',
        answer:
          'Within 2–5 business days from Muscat to Manama, Sitra and Salman Industrial City, delivered through our own logistics network.',
      },
      {
        question: 'Which origin documents come with nitric acid shipped to Bahrain?',
        answer:
          'Every consignment to Bahrain carries the origin documents for the grade, together with the Certificate of Analysis, a GHS Safety Data Sheet in English and Arabic, and an HS-coded commercial invoice.',
      },
      {
        question: 'Which nitric acid packs can be shipped to Bahrain?',
        answer:
          'Industrial and food-contact 68% nitric acid in 35 kg carboys, 60 kg drums and 1,000 L IBCs, and laboratory grade 68–70% in 500 mL and 2.5 L bottles. Smaller laboratory orders can travel in a mixed load.',
      },
    ],
  },
};

const NITRIC_COUNTRY_SLUGS = Object.keys(COUNTRIES) as NitricCountryKey[];

const COMMON_FAQS = (inName: string) => [
  {
    question: `What nitric acid grades can you supply to ${inName}?`,
    answer:
      'Industrial / technical 68% HNO3 for pickling, passivation, descaling and effluent neutralisation; food-contact 68% for CIP acid cycles in dairy, brewery and beverage plants; and laboratory 68–70% ACS or trace-metal grade (specific gravity typically 1.41–1.42 at 20 °C) for ICP-MS and AAS digestion. CAS 7697-37-2.',
  },
  {
    question: `How is nitric acid transported to ${inName}?`,
    answer:
      '68% nitric acid is UN 2031, Class 8 with an oxidiser (5.1) subsidiary risk, Packing Group II. It travels in UN-approved HDPE carboys, drums and IBCs, segregated from organics, reducing agents and combustibles, with the Safety Data Sheet on board.',
  },
];

const PACKS = [
  { grade: 'Industrial / technical', strength: '68% HNO3', packs: '35 kg carboy · 60 kg drum · 200 L drum · 1,000 L IBC · bulk on request', link: '/products/food-beverage/nitric-acid-68' },
  { grade: 'Food contact (CIP)', strength: '68% HNO3', packs: '35 kg carboy · 60 kg drum · 1,000 L IBC', link: '/products/food-beverage/nitric-acid-68' },
  { grade: 'Laboratory (ACS / trace metal)', strength: '68–70%, SG ≈1.41–1.42', packs: '500 mL & 2.5 L amber glass', link: '/products/lab-chemicals/nitric-acid-lab' },
];

// Other export pages for the same market (calcium hypochlorite, caustic soda,
// hydrochloric acid country pages), so a buyer — and a crawler — moving
// between products for one destination finds them.
const SAME_MARKET: Partial<Record<NitricCountryKey, { label: string; to: string }[]>> = {
  uae: [
    { label: 'calcium hypochlorite', to: '/chemical-supplier/calcium-hypochlorite-uae' },
    { label: 'caustic soda', to: '/chemical-supplier/caustic-soda-uae' },
    { label: 'hydrochloric acid', to: '/chemical-supplier/hydrochloric-acid-uae' },
  ],
  'saudi-arabia': [
    { label: 'caustic soda', to: '/chemical-supplier/caustic-soda-saudi-arabia' },
    { label: 'hydrochloric acid', to: '/chemical-supplier/hydrochloric-acid-saudi-arabia' },
  ],
  bahrain: [{ label: 'calcium hypochlorite', to: '/chemical-supplier/calcium-hypochlorite-bahrain' }],
};

const OTHER_LABEL: Record<NitricCountryKey, string> = {
  uae: 'UAE',
  'saudi-arabia': 'Saudi Arabia',
  qatar: 'Qatar',
  kuwait: 'Kuwait',
  bahrain: 'Bahrain',
};

/**
 * Bulk enquiry, prefilled per destination (2026-10-25). Keyword research
 * (docs/seo/nitric-acid-keywords-2026-10-22.md) showed buyers searching "bulk
 * nitric acid", "wholesale" and "price per ton"; on 2026-10-25 Perplexity named
 * us for Saudi Arabia, Qatar, Kuwait and Bahrain but only as a lab / mid-volume
 * source. The section restates the bulk facts the Oman hub already publishes
 * (IBC + bulk on request, UN 2031, per-tonne volume tier; tanker and 24-hour
 * quote wording removed 2026-12-04 as unsupported by the product page); no new FAQ
 * schema is added, so this is not templated FAQ generation.
 */
const bulkWhatsApp = (name: string) =>
  'https://wa.me/96892772305?text=' +
  encodeURIComponent(
    `Bulk nitric acid enquiry for ${name} (gcoman.com). Grade/concentration: 68% ___. Monthly volume (tonnes): ___. Pack: IBC / bulk / drums. Delivery city: ___. Company: ___`
  );

const NitricAcidCountry = ({ country }: { country: NitricCountryKey }) => {
  // /ar renders a fully Arabic body (NitricAcidCountryAr.tsx, 2026-11-27);
  // same pattern as NitricAcidOman → NitricAcidOmanAr.
  const { pathname } = useLocation();
  if (pathname.startsWith('/ar/')) return <NitricAcidCountryAr country={country} />;
  const arMeta = hubAr.hubPages[`nitric-acid-${country}` as keyof typeof hubAr.hubPages];
  const c = COUNTRIES[country];
  const url = `https://gcoman.com/chemical-supplier/nitric-acid-${country}`;
  const faqs = [...c.faqs, ...COMMON_FAQS(c.inName)];
  const breadcrumbItems = [
    { name: 'Home', url: 'https://gcoman.com/' },
    { name: 'Nitric Acid Supplier Oman & GCC', url: 'https://gcoman.com/chemical-supplier/nitric-acid-oman' },
    { name: `Nitric Acid Supplier ${c.name}`, url },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={c.title}
        description={c.description}
        keywords={`nitric acid supplier ${c.name}, nitric acid ${c.name}, HNO3 supplier ${c.name}, nitric acid 68% ${c.name}, nitric acid price ${c.name}, nitric acid from Oman`}
        ogTitle={c.title}
        ogDescription={c.description}
        arTitle={arMeta.metaTitle}
        arDescription={arMeta.metaDescription}
        ogUrl={url}
        canonical={url}
      />
      <FAQStructuredData faqs={faqs} />
      <BreadcrumbStructuredData items={breadcrumbItems} />
      <SpeakableStructuredData url={url} cssSelector={['h1', 'h2', '.speakable']} />
      <Navigation />

      <main id="main-content">
        <section className="pt-28 md:pt-36 pb-14 bg-gradient-to-br from-primary/10 via-background to-secondary/5">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <Badge className="mb-4 text-sm px-4 py-1.5">68% HNO3 • {c.leadTime} • ISO 9001:2015 • JSRS</Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6 leading-tight">
                Nitric Acid Supplier in {c.inName}
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed speakable">
                {c.intro}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="gap-2 text-lg px-8" onClick={() => trackSelectContent('cta_button', `nitric_${country}_quote`)}>
                  <Link to={`/contact?product=${encodeURIComponent(`Nitric Acid (${c.name})`)}`} rel="nofollow">
                    Request a quote <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="gap-2 text-lg px-8">
                  <a href="tel:+96892772305">
                    <Phone className="w-5 h-5" /> Call +968 9277 2305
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
                  <Truck className="w-6 h-6 text-primary" /> How is nitric acid delivered to {c.inName}?
                </h2>
                <p className="text-muted-foreground mb-4">Delivered through our own logistics network across the GCC within 2–5 business days.</p>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-left">
                      <tr>
                        <th className="px-4 py-2 font-semibold">Delivery point</th>
                        <th className="px-4 py-2 font-semibold">Lead time from Muscat</th>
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
                <p className="text-sm text-muted-foreground mt-4">
                  Industrial areas served: {c.zones.join(', ')}.
                </p>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-3 flex items-center gap-2">
                  <Factory className="w-6 h-6 text-primary" /> Who uses nitric acid in {c.inName}?
                </h2>
                <ul className="space-y-2 text-muted-foreground list-disc pl-5">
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
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">What nitric acid grades and pack sizes are available for {c.inName}?</h2>
              <div className="overflow-x-auto rounded-lg border border-border bg-background">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 text-left">
                    <tr>
                      <th className="px-4 py-2 font-semibold">Grade</th>
                      <th className="px-4 py-2 font-semibold">Strength</th>
                      <th className="px-4 py-2 font-semibold">Packs</th>
                    </tr>
                  </thead>
                  <tbody>
                    {PACKS.map((p) => (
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
                <FileCheck2 className="w-6 h-6 text-primary" /> What documents come with every consignment?
              </h2>
              <p className="text-muted-foreground leading-relaxed max-w-3xl">{c.documents}</p>
            </div>
          </div>
        </section>

        <section className="py-14 border-t" id="bulk-supply">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3 flex items-center gap-2">
                <Truck className="w-6 h-6 text-primary" /> Can you supply bulk nitric acid to {c.inName}?
              </h2>
              <p className="text-muted-foreground leading-relaxed max-w-3xl mb-6 speakable">
                Yes. Global Chemicals LLC supplies 68% nitric acid in bulk to {c.inName} from stock in
                Muscat: full 1,000 L IBC loads, with bulk arrangements quoted for plant-scale users, and standing orders on a
                monthly schedule for regular users. Lead times are the same as above ({c.leadTime}).
              </p>
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="rounded-lg border border-border p-5">
                  <h3 className="font-semibold text-foreground mb-2">Bulk formats and documents</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    1,000 L IBC totes and bulk arrangements on request, alongside 35 kg carboys, 60 kg and 200 L drums. Every load carries a batch
                    Certificate of Analysis, a GHS Safety Data Sheet, the origin documents for the grade and dangerous-goods
                    transport documents as UN 2031 (Class 8, oxidiser subsidiary risk).
                  </p>
                </div>
                <div className="rounded-lg border border-border p-5">
                  <h3 className="font-semibold text-foreground mb-2">How to get a bulk price for {c.name}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Send the concentration and grade, monthly volume in tonnes, pack format and the delivery city. Bulk
                    pricing is per tonne on a volume tier, quoted against those details.
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild size="lg" className="gap-2" onClick={() => trackSelectContent('cta_button', `nitric_${country}_bulk_whatsapp`)}>
                  <a href={bulkWhatsApp(c.name)} target="_blank" rel="noopener noreferrer nofollow">
                    <MessageCircle className="w-5 h-5" /> WhatsApp a bulk enquiry
                  </a>
                </Button>
                <Button asChild variant="outline" size="lg" className="gap-2" onClick={() => trackSelectContent('cta_button', `nitric_${country}_bulk_quote`)}>
                  <Link to={`/contact?product=${encodeURIComponent(`Nitric Acid 68% bulk (${c.name})`)}`} rel="nofollow">
                    Request a bulk quotation <ArrowRight className="w-5 h-5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="py-14 border-t">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold text-foreground mb-3">Specifications, applications and pricing</h2>
              <p className="text-muted-foreground leading-relaxed">
                The full specification table, applications and price guidance are on the{' '}
                <Link to="/chemical-supplier/nitric-acid-oman" className="text-primary hover:underline">nitric acid supplier Oman &amp; GCC</Link>{' '}
                page.
                {c.locationPage && (
                  <>
                    {' '}For the rest of the catalogue shipped to {c.inName}, see{' '}
                    <Link to={c.locationPage} className="text-primary hover:underline">chemical supply to {c.inName}</Link>.
                  </>
                )}{' '}
                Nitric acid to other GCC markets:{' '}
                {NITRIC_COUNTRY_SLUGS.filter((k) => k !== country).map((k, i, arr) => (
                  <span key={k}>
                    <Link to={`/chemical-supplier/nitric-acid-${k}`} className="text-primary hover:underline">{OTHER_LABEL[k]}</Link>
                    {i < arr.length - 1 ? ', ' : '.'}
                  </span>
                ))}
                {SAME_MARKET[country] && (
                  <>
                    {' '}Also shipped to {c.inName}:{' '}
                    {SAME_MARKET[country]!.map((l, i, arr) => (
                      <span key={l.to}>
                        <Link to={l.to} className="text-primary hover:underline">{l.label}</Link>
                        {i < arr.length - 1 ? ', ' : '.'}
                      </span>
                    ))}
                  </>
                )}
              </p>
            </div>
          </div>
        </section>

        <FAQSection faqs={faqs} heading={`Nitric acid in ${c.inName} — frequently asked questions`} />
      </main>

      <Footer />
    </div>
  );
};

export default NitricAcidCountry;
