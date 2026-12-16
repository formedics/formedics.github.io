/**
 * Language-neutral site data mirrored from formedics.lt: offices, partner
 * manufacturers, product areas and photos. All wording lives in src/lib/content.
 * Images and PDFs taken over from the old WordPress site live in public/wp-content/uploads,
 * at their original paths, so links to them keep working once the domain points here.
 */

/** Folder of the files taken over from the old site; paths below are relative to it. */
export const W = "/wp-content/uploads";

export type OfficeCode = "LT" | "LV" | "EE";

export type Office = {
  code: OfficeCode;
  company?: string;
  address: string;
  phone: string;
  phoneHref: string;
  fax?: string;
  email: string;
  companyCode?: string;
  vat?: string;
  /** Google Maps query for the address */
  maps: string;
};

export const OFFICES: Office[] = [
  {
    code: "LT",
    company: "UAB „Formedics“",
    address: "Senosios Pilaitės kelias 1, LT-06229 Vilnius",
    phone: "+370 5 262 30 70",
    phoneHref: "tel:+37052623070",
    fax: "+370 5 213 75 63",
    email: "info@formedics.lt",
    companyCode: "124980311",
    vat: "LT100001278310",
    maps: "Senosios Pilaitės kelias 1, Vilnius, Lithuania",
  },
  {
    code: "LV",
    address: "Zemgaļu street 8, Rīga, LV-1006",
    phone: "+371 23 205 334",
    phoneHref: "tel:+37123205334",
    email: "eduards@formedics.lv",
    maps: "Zemgaļu iela 8, Rīga, Latvia",
  },
  {
    code: "EE",
    address: "Veskiposti 2, 10138 Tallinn, Estonia",
    phone: "+372 5860 0978",
    phoneHref: "tel:+37258600978",
    email: "milana@formedics.ee",
    maps: "Veskiposti 2, Tallinn, Estonia",
  },
];

/** Product categories in the client's order, used everywhere categories are listed (English keys; labels come from the dictionaries). */
export const CATEGORIES = [
  "Interventional cardiology",
  "Interventional radiology",
  "Interventional neuroradiology",
  "ENT, pulmonology and endoscopy",
  "Orthopedics",
  "Hand surgery",
  "Cardiac surgery",
  "Neurosurgery",
  "Urology",
  "Heart rhythm management",
] as const;

export type Category = (typeof CATEGORIES)[number];

/** Image source: a path inside the uploads folder (see W) or a root path in /public. */
export const img = (path: string) => (path.startsWith("/") ? path : `${W}/${path}`);

/** Partner manufacturer; logo is a path inside the uploads folder or a root path in /public (see img). No url: the manufacturer has no working website. */
export type Partner = { name: string; url?: string; logo: string };

/** Every partner once, in order of first appearance in PRODUCT_AREAS. */
export const PARTNERS = [
  { name: "Biosensors International", url: "http://www.biosensors.com/intl/products-technology-interventional-cardiology", logo: "2016/04/Biosensors-International-logo-1.png" },
  { name: "Asahi Intecc", url: "https://www.asahi-intecc.co.jp/en", logo: "2016/04/Asahi-Intecc-logo-1.png" },
  { name: "Philips", url: "https://www.philips.co.uk/healthcare/image-guided-therapy/devices", logo: "2021/01/logo-philips-formedics-1.png" },
  { name: "Cardia Inc.", logo: "2016/04/Cardia-Inc-logo-1.png" },
  { name: "Concept Medical", url: "https://www.conceptmedical.com/", logo: "/partners/concept-medical.png" },
  { name: "Penumbra Inc.", url: "http://www.penumbrainc.com/", logo: "2016/04/Penumbra-logo-1.png" },
  { name: "CID", url: "https://cidvascular.com/", logo: "2016/04/CID.png" },
  { name: "SCW", url: "https://scwmed.com/", logo: "2016/04/SCV-logo-1.png" },
  { name: "SIS MEDICAL", url: "https://www.sis-medical.com/", logo: "2019/03/sis-logoo.png" },
  { name: "Pulnovo Medical", url: "https://www.pulnovomed.com", logo: "/partners/pulnovo-medical.png" },
  { name: "AR Baltic Medical", url: "https://www.arbalticmed.com/", logo: "/partners/ar-baltic-medical.png" },
  { name: "Artivion", url: "https://artivion.com/", logo: "/partners/artivion.png" },
  { name: "InspireMD", url: "http://www.inspiremd.com/en/", logo: "2016/04/InspireMD-logo-1.png" },
  { name: "PharmaCept GmbH", url: "http://pharmacept.com/en/", logo: "2019/02/acandis-formedics-copy-1.png" },
  { name: "Acandis GmbH", url: "https://www.acandis.com/start-1-en", logo: "2019/05/acandis-formedics.png" },
  { name: "Taewoong Medical", url: "https://www.taewoongmedical.com/in/index.php", logo: "2018/12/teawong-logo.png" },
  { name: "VYTIL", url: "https://www.vytil.com/en", logo: "2016/04/vytil-1.png" },
  { name: "OVESCO GmbH", url: "http://www.ovesco.com/", logo: "2016/04/Ovesco_logo-1.png" },
  { name: "Boston Medical Products Inc.", url: "http://www.bosmed.com/", logo: "2016/04/Boston-logo-1.png" },
  { name: "Novatech", url: "https://novatech.fr/en/home", logo: "2016/04/Novatech-logo-1.png" },
  { name: "KURZ Medical", url: "http://www.kurzmed.de/", logo: "2016/04/Kurz-logo-1.png" },
  { name: "STERIS Endoscopy", url: "https://www.steris.com", logo: "2016/04/steris-endo.png" },
  { name: "Audiotechnologies", url: "http://www.audiotechnologies.it/", logo: "2016/04/Audiotechnologies-logo-1.png" },
  { name: "Bess GmbH", url: "http://www.bess.de/", logo: "2016/04/Bees-logo-1.png" },
  { name: "Leufen Medical", url: "https://leufen-medical.eu/en/home", logo: "/partners/leufen-medical.svg" },
  { name: "Ceraver", url: "http://www.ceraver.com/", logo: "2016/04/Ceraver_logo-1.png" },
  { name: "KERIMEDICAL", url: "https://www.kerimedical.com/en/", logo: "2022/03/logo-kerimedical-Retina-02-1.png" },
  { name: "SMAIO", url: "https://smaio.com/", logo: "2022/03/smaio-1.png" },
  { name: "Implanet", url: "https://www.implanet.com/us/", logo: "2019/02/implanetlogo.png" },
  { name: "Zephyr Surgical Implants", url: "http://www.zsimplants.ch/en/", logo: "2016/04/ZSI-logo-1.png" },
] as const satisfies readonly Partner[];

type PartnerName = (typeof PARTNERS)[number]["name"];

/** Icon and manufacturers of each category, both in the client's order. A manufacturer may be in several categories. */
const AREAS: Record<Category, { icon: string; partners: PartnerName[] }> = {
  "Interventional cardiology": {
    icon: "2014/11/Intervencine-kardiologija_logo.png",
    partners: ["Biosensors International", "Asahi Intecc", "Philips", "Cardia Inc.", "Concept Medical", "Penumbra Inc.", "CID", "SCW", "SIS MEDICAL", "Pulnovo Medical", "AR Baltic Medical"],
  },
  "Interventional radiology": {
    icon: "2014/11/Intervencine-radiologija_logo.png",
    partners: ["Artivion", "InspireMD", "Penumbra Inc.", "CID", "AR Baltic Medical", "PharmaCept GmbH", "Asahi Intecc", "Acandis GmbH", "Concept Medical", "Philips"],
  },
  "Interventional neuroradiology": {
    icon: "/partners/icon-neuroradiology.svg",
    partners: ["Acandis GmbH", "Penumbra Inc.", "Asahi Intecc"],
  },
  "ENT, pulmonology and endoscopy": {
    icon: "2014/11/Otolarinolaringologija_logo.png",
    partners: ["Taewoong Medical", "VYTIL", "OVESCO GmbH", "Boston Medical Products Inc.", "Novatech", "KURZ Medical", "STERIS Endoscopy", "Audiotechnologies", "Bess GmbH", "Leufen Medical"],
  },
  Orthopedics: {
    icon: "2014/11/Ortopedija_logo.png",
    partners: ["Ceraver"],
  },
  "Hand surgery": {
    icon: "/partners/icon-hand-surgery.svg",
    partners: ["KERIMEDICAL"],
  },
  "Cardiac surgery": {
    icon: "2014/11/Chirurgija-logo.png",
    partners: ["Artivion"],
  },
  Neurosurgery: {
    icon: "/partners/icon-neurosurgery.svg",
    partners: ["SMAIO", "Implanet"],
  },
  Urology: {
    icon: "2014/11/Urologija_logo.png",
    partners: ["Zephyr Surgical Implants"],
  },
  "Heart rhythm management": {
    icon: "/partners/icon-heart-rhythm.svg",
    partners: ["Philips"],
  },
};

const partner = (name: PartnerName): Partner => PARTNERS.find((p) => p.name === name)!;

/** The product areas, in the order of CATEGORIES. */
export const PRODUCT_AREAS: { category: Category; icon: string; partners: Partner[] }[] = CATEGORIES.map((category) => ({
  category,
  icon: AREAS[category].icon,
  partners: AREAS[category].partners.map(partner),
}));

/** Categories a partner is listed in. */
export const partnerCategories = (name: string): Category[] => PRODUCT_AREAS.filter((a) => a.partners.some((p) => p.name === name)).map((a) => a.category);

export const NHIF_PDFS = {
  catalogue: "2023/03/1.-Kalbos-prietaiso-katalogas.-SERVOX-digital-XL-EN-LT.pdf",
  instruction: "2023/03/2.-Kalbos-prietaiso-instrukcija.-SERVOX-digital-XL-EN-LT.pdf",
};
