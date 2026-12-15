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

/** Product categories used to filter partner manufacturers (English keys; labels come from the dictionaries). */
export const CATEGORIES = [
  "Cardiac surgery",
  "ENT, pulmonology and endoscopy",
  "Hand surgery",
  "Heart rhythm management",
  "Interventional cardiology",
  "Interventional neuroradiology",
  "Interventional radiology",
  "Neurosurgery",
  "Orthopedics",
  "Urology",
] as const;

export type Category = (typeof CATEGORIES)[number];

/** Image source: a path inside the uploads folder (see W) or a root path in /public. */
export const img = (path: string) => (path.startsWith("/") ? path : `${W}/${path}`);

/** The seven product areas shown on the homepage: category key + icon. Names come from the dictionaries, in this order. */
export const PRODUCT_AREAS: { category: Category; icon: string }[] = [
  { category: "Interventional cardiology", icon: "2014/11/Intervencine-kardiologija_logo.png" },
  { category: "Interventional radiology", icon: "2014/11/Intervencine-radiologija_logo.png" },
  { category: "Interventional neuroradiology", icon: "/partners/icon-neuroradiology.svg" },
  { category: "Cardiac surgery", icon: "2014/11/Chirurgija-logo.png" },
  { category: "ENT, pulmonology and endoscopy", icon: "2014/11/Otolarinolaringologija_logo.png" },
  { category: "Orthopedics", icon: "2014/11/Ortopedija_logo.png" },
  { category: "Urology", icon: "2014/11/Urologija_logo.png" },
];

/** Partner manufacturer; logo is a path inside the uploads folder or a root path in /public (see img). */
export type Partner = { name: string; url: string; logo: string; categories: Category[] };

const IC = "Interventional cardiology";
const IR = "Interventional radiology";
const INR = "Interventional neuroradiology";
const ENT = "ENT, pulmonology and endoscopy";

export const PARTNERS: Partner[] = [
  { name: "Acandis GmbH", url: "https://www.acandis.com/start-1-en", logo: "2019/05/acandis-formedics.png", categories: [IC, INR] },
  { name: "AR Baltic Medical", url: "https://www.arbalticmed.com/", logo: "/partners/ar-baltic-medical.png", categories: [IC, IR] },
  { name: "Artivion", url: "https://artivion.com/", logo: "/partners/artivion.png", categories: ["Cardiac surgery", IR] },
  { name: "Asahi Intecc", url: "https://www.asahi-intecc.co.jp/en", logo: "2016/04/Asahi-Intecc-logo-1.png", categories: [IC, INR, IR] },
  { name: "Audiotechnologies", url: "http://www.audiotechnologies.it/", logo: "2016/04/Audiotechnologies-logo-1.png", categories: [ENT] },
  { name: "Bess GmbH", url: "http://www.bess.de/", logo: "2016/04/Bees-logo-1.png", categories: [ENT] },
  { name: "Biosensors International", url: "http://www.biosensors.com/intl/products-technology-interventional-cardiology", logo: "2016/04/Biosensors-International-logo-1.png", categories: [IC] },
  { name: "Boston Medical Products Inc.", url: "http://www.bosmed.com/", logo: "2016/04/Boston-logo-1.png", categories: [ENT] },
  { name: "Cardia Inc.", url: "http://www.cardia.com/products.html", logo: "2016/04/Cardia-Inc-logo-1.png", categories: [IC] },
  { name: "Ceraver", url: "http://www.ceraver.com/", logo: "2016/04/Ceraver_logo-1.png", categories: ["Orthopedics"] },
  { name: "CID", url: "https://cidvascular.com/", logo: "2016/04/CID.png", categories: [IC, IR] },
  { name: "Concept Medical", url: "https://www.conceptmedical.com/", logo: "/partners/concept-medical.png", categories: [IC, IR] },
  { name: "Implanet", url: "https://www.implanet.com/us/", logo: "2019/02/implanetlogo.png", categories: ["Neurosurgery"] },
  { name: "InspireMD", url: "http://www.inspiremd.com/en/", logo: "2016/04/InspireMD-logo-1.png", categories: [IC, IR] },
  { name: "KERIMEDICAL", url: "https://www.kerimedical.com/en/", logo: "2022/03/logo-kerimedical-Retina-02-1.png", categories: ["Hand surgery"] },
  { name: "KURZ Medical", url: "http://www.kurzmed.de/", logo: "2016/04/Kurz-logo-1.png", categories: [ENT] },
  { name: "Leufen Medical", url: "https://leufen-medical.eu/en/home", logo: "/partners/leufen-medical.svg", categories: [ENT] },
  { name: "Novatech", url: "https://novatech.fr/en/home", logo: "2016/04/Novatech-logo-1.png", categories: [ENT] },
  { name: "OVESCO GmbH", url: "http://www.ovesco.com/", logo: "2016/04/Ovesco_logo-1.png", categories: [ENT] },
  { name: "Penumbra Inc.", url: "http://www.penumbrainc.com/", logo: "2016/04/Penumbra-logo-1.png", categories: [IC, INR, IR] },
  { name: "PharmaCept GmbH", url: "http://pharmacept.com/en/", logo: "2019/02/acandis-formedics-copy-1.png", categories: [IR] },
  { name: "Philips", url: "https://www.philips.co.uk/healthcare/image-guided-therapy/devices", logo: "2021/01/logo-philips-formedics-1.png", categories: ["Heart rhythm management", IC, IR] },
  { name: "SCW", url: "https://scwmed.com/", logo: "2016/04/SCV-logo-1.png", categories: [IC] },
  { name: "SIS MEDICAL", url: "https://www.sis-medical.com/", logo: "2019/03/sis-logoo.png", categories: [IC] },
  { name: "SMAIO", url: "https://smaio.com/", logo: "2022/03/smaio-1.png", categories: ["Neurosurgery"] },
  { name: "STERIS Endoscopy", url: "https://www.steris.com", logo: "2016/04/steris-endo.png", categories: [ENT] },
  { name: "Taewoong Medical", url: "https://www.taewoongmedical.com/in/index.php", logo: "2018/12/teawong-logo.png", categories: [ENT] },
  { name: "VYTIL", url: "https://www.vytil.com/en", logo: "2016/04/vytil-1.png", categories: [ENT] },
  { name: "Zephyr Surgical Implants", url: "http://www.zsimplants.ch/en/", logo: "2016/04/ZSI-logo-1.png", categories: ["Urology"] },
];

export const NHIF_PDFS = {
  catalogue: "2023/03/1.-Kalbos-prietaiso-katalogas.-SERVOX-digital-XL-EN-LT.pdf",
  instruction: "2023/03/2.-Kalbos-prietaiso-instrukcija.-SERVOX-digital-XL-EN-LT.pdf",
};

/** Photos per Social Responsibility entry, keyed by the entry id used in the dictionaries. */
export const SOCIAL_PHOTOS: Record<string, string[]> = {
  "rotary-2021": ["2021/03/2021-Antazaves-vaikai.jpg", "2021/03/2021-Antazaves-Kristoforas-1.jpg", "2021/03/2021-Uztiltes-namo-remejai-1.jpg", "2021/03/Screenshot-2021-03-30-at-12.18.19-1.png"],
  "christmas-games-2019": [
    "2020/01/80112768_2848614085178235_3737616214701113344_o-1.jpg",
    "2020/01/79175652_2848607141845596_7927712585565077504_o-1.jpg",
    "2020/01/79278904_2848602831846027_4130254269406248960_o-1.jpg",
    "2020/01/79273280_2848602878512689_3990387452526198784_o-1.jpg",
    "2020/01/79836722_2848608321845478_6683246417139466240_o-1.jpg",
    "2020/01/kaledines-zaidynes-padeka-formedics-jpg-1.jpg",
  ],
  "maltese-soup-2018": ["2018/12/IMG_1013.jpg", "2018/12/IMG_1015.jpg"],
  "leader-club-2017": ["2016/04/Soc_ats_foto_01.jpg", "2016/04/Soc_ats_foto_02.jpg"],
  "happy-children-2016": ["2016/04/Laimingi_vaikai_04.jpg", "2016/04/Laimingi_vaikai_03.jpg", "2016/04/Laimingi_vaikai_02.jpg", "2016/04/Laimingi_vaikai_01.jpg"],
  "scholarship-2015": ["2016/04/Parama-fondui.jpg"],
};
