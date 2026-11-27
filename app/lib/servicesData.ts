// servicesData.ts
import { FieldDescriptor } from "./forms";

export type Money = number; // cents
export type Minutes = number;

export type AddOn = { name: string; price: Money; duration?: Minutes };
export type LevelPrice = { level: string; price: Money };

export type HairLength = "short" | "medium" | "long" | "all";

/* ------------------------------ Categories (source of truth) ------------------------------ */

export const CATEGORIES = [
  { id: "cuts", label: "Cuts & Styling", order: 10 },
  { id: "color", label: "Color", order: 20 },
  { id: "treatments", label: "Treatments", order: 30 },
  { id: "extensions", label: "Extensions", order: 40 },
  { id: "care", label: "Hair & Scalp Care", order: 50 },
  { id: "addons", label: "Add-ons", order: 60 },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];
export type Category = (typeof CATEGORIES)[number];

/* ------------------------------ Services types ------------------------------ */

export type ServiceCore = {
  /** Customer-facing name */
  name: string;

  /** Stable category key for filtering/nav */
  categoryId: CategoryId;

  /** Display content */
  description?: string;
  prepNotes?: string;
  hairLength?: HairLength;
  tags?: string[];

  /** Pricing + time */
  duration: Minutes;
  priceFrom?: Money;
  priceTo?: Money;

  /** Options */
  requiresConsult?: boolean;
  addOns?: AddOn[];
  levelPricing?: LevelPrice[];

  /** Media (optional now, useful later) */
  imageSrc?: string;
  imageAlt?: string;

  /** Merchandising */
  sortOrder?: number;

  /** Operational */
  active: boolean;
};

export type ServiceRow = ServiceCore & {
  /** Stable id used for deep links + booking */
  id: string;

  /** Which staff can perform it (empty array means unrestricted/none assigned yet) */
  staffIds: string[];
};

export type CategorySection = {
  id: CategoryId;
  label: string;
  services: ServiceRow[];
};

/* ------------------------------ UI form config ------------------------------ */

export const DEFAULT_SERVICE_FORM_DATA: ServiceCore = {
  name: "",
  categoryId: "cuts",
  duration: 0,
  priceFrom: undefined,
  priceTo: undefined,
  description: "",
  prepNotes: "",
  hairLength: "all",
  tags: [],
  requiresConsult: false,
  addOns: [],
  levelPricing: [],
  imageSrc: "",
  imageAlt: "",
  sortOrder: 0,
  active: false,
};

export const SERVICE_FORM_FIELDS: FieldDescriptor<ServiceCore>[] = [
  { key: "name", label: "Service Name" },
  { key: "categoryId", label: "Category" },
  { key: "duration", label: "Duration (min)" },
  {
    key: "priceFrom",
    label: "Price From",
    render: (v) =>
      v === "" || v === undefined ? "—" : `$${(Number(v) / 100).toFixed(2)}`,
  },
  {
    key: "priceTo",
    label: "Price To",
    render: (v) =>
      v === "" || v === undefined ? "—" : `$${(Number(v) / 100).toFixed(2)}`,
  },
  { key: "requiresConsult", label: "Consult Required" },
  { key: "prepNotes", label: "Prep Notes" },
  { key: "hairLength", label: "Hair Length" },
  { key: "description", label: "Description" },
  { key: "active", label: "Active" },
];

/* ------------------------------ Canonical services ------------------------------ */
/** Single source of truth. Use `id` + `categoryId` for deep links, filtering, and grouping. */
export const SERVICES: ServiceRow[] = [
  // Cuts & Styling
  {
    id: "svc_womens_haircut",
    categoryId: "cuts",
    name: "Women’s Haircut",
    imageSrc: "/services/womans-haircut.jpg",
    imageAlt: "A woman getting a haircut",
    priceFrom: 6500,
    priceTo: 9500,
    duration: 60,
    description: "Wash, cut, blow-dry and style.",
    levelPricing: [
      { level: "Junior", price: 6500 },
      { level: "Senior", price: 8000 },
      { level: "Master", price: 9500 },
    ],
    sortOrder: 10,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_mens_haircut",
    categoryId: "cuts",
    name: "Men’s Haircut",
    imageSrc: "/services/mens-haircut.jpg",
    imageAlt: "A man getting a haircut",
    priceFrom: 4000,
    priceTo: 6500,
    duration: 45,
    description: "Cut, wash, style. Neck cleanup included.",
    sortOrder: 20,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_blowout",
    categoryId: "cuts",
    name: "Blowout",
    priceFrom: 4000,
    duration: 45,
    description: "Shampoo + round-brush finish.",
    addOns: [
      { name: "Hot Tool Finish", price: 1000, duration: 10 },
      { name: "Scalp Massage", price: 1000, duration: 10 },
    ],
    sortOrder: 30,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_childrens_haircut",
    categoryId: "cuts",
    name: "Children’s Haircut",
    priceFrom: 3500,
    duration: 30,
    description: "Ages 10 and under.",
    sortOrder: 40,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_bang_trim",
    categoryId: "cuts",
    name: "Bang/Fringe Trim",
    priceFrom: 1500,
    duration: 15,
    sortOrder: 50,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_event_updo",
    categoryId: "cuts",
    name: "Event Updo",
    priceFrom: 8500,
    priceTo: 14000,
    duration: 75,
    description: "Pinned/upstyled; day-of only.",
    requiresConsult: true,
    sortOrder: 60,
    staffIds: [],
    active: true,
  },

  // Color
  {
    id: "svc_root_retouch",
    categoryId: "color",
    name: 'Root Retouch (up to 1" regrowth)',
    priceFrom: 8000,
    priceTo: 11000,
    duration: 90,
    description: "Single-process coverage; blow-dry included.",
    sortOrder: 10,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_toner_gloss",
    categoryId: "color",
    name: "Toner / Gloss",
    priceFrom: 4500,
    duration: 45,
    description: "Shine, tone correction, and pH seal.",
    sortOrder: 20,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_full_color",
    categoryId: "color",
    name: "Full Color",
    priceFrom: 10000,
    priceTo: 15000,
    duration: 120,
    description: "Scalp-to-ends refresh or tone shift.",
    sortOrder: 30,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_partial_highlights",
    categoryId: "color",
    name: "Partial Highlights",
    priceFrom: 12000,
    priceTo: 18000,
    duration: 150,
    description: "Face frame + crown foils.",
    sortOrder: 40,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_full_highlights",
    categoryId: "color",
    name: "Full Highlights",
    priceFrom: 16000,
    priceTo: 24000,
    duration: 180,
    description: "Foils throughout; toner included.",
    sortOrder: 50,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_balayage_ombre",
    categoryId: "color",
    name: "Balayage / Ombré",
    priceFrom: 18000,
    priceTo: 28000,
    duration: 195,
    description: "Hand-painted dimension; toner + blowout.",
    sortOrder: 60,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_color_correction",
    categoryId: "color",
    name: "Color Correction",
    duration: 240,
    description: "Multi-step corrective work.",
    requiresConsult: true,
    sortOrder: 70,
    staffIds: [],
    active: true,
  },

  // Treatments
  {
    id: "svc_keratin_smoothing",
    categoryId: "treatments",
    name: "Keratin Smoothing",
    priceFrom: 22000,
    priceTo: 32000,
    duration: 180,
    description: "Frizz reduction up to 12 weeks.",
    sortOrder: 10,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_relaxer_straightening",
    categoryId: "treatments",
    name: "Relaxer / Straightening",
    priceFrom: 14000,
    priceTo: 22000,
    duration: 150,
    sortOrder: 20,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_perm",
    categoryId: "treatments",
    name: "Perm (Permanent Wave)",
    priceFrom: 13000,
    priceTo: 19000,
    duration: 150,
    description: "Classic or body wave.",
    sortOrder: 30,
    staffIds: [],
    active: true,
  },

  // Extensions
  {
    id: "svc_extension_consultation",
    categoryId: "extensions",
    name: "Extension Consultation",
    duration: 20,
    description: "Color match, method, maintenance plan.",
    requiresConsult: true,
    sortOrder: 10,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_tape_in_install",
    categoryId: "extensions",
    name: "Tape-In Install",
    priceFrom: 25000,
    duration: 120,
    description: "Hair cost separate; includes blending cut.",
    sortOrder: 20,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_sew_in_weft_install",
    categoryId: "extensions",
    name: "Sew-In / Weft Install",
    priceFrom: 30000,
    duration: 150,
    description: "Hand-tied or machine wefts.",
    sortOrder: 30,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_extension_maintenance_moveup",
    categoryId: "extensions",
    name: "Maintenance / Move-Up",
    priceFrom: 12000,
    duration: 90,
    sortOrder: 40,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_extension_removal",
    categoryId: "extensions",
    name: "Removal",
    priceFrom: 6000,
    duration: 45,
    sortOrder: 50,
    staffIds: [],
    active: true,
  },

  // Hair & Scalp Care
  {
    id: "svc_deep_conditioning",
    categoryId: "care",
    name: "Deep Conditioning",
    priceFrom: 3000,
    duration: 25,
    description: "Moisture mask + hot towel.",
    sortOrder: 10,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_bond_repair",
    categoryId: "care",
    name: "Protein/Bond Repair (Olaplex/K18)",
    priceFrom: 4000,
    duration: 20,
    sortOrder: 20,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_scalp_detox",
    categoryId: "care",
    name: "Scalp Detox / Exfoliation",
    priceFrom: 3500,
    duration: 30,
    sortOrder: 30,
    staffIds: [],
    active: true,
  },

  // Add-ons
  {
    id: "svc_beard_trim_lineup",
    categoryId: "addons",
    name: "Beard Trim / Line-Up",
    priceFrom: 2000,
    duration: 15,
    sortOrder: 10,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_edge_cleanup",
    categoryId: "addons",
    name: "Edge Cleanup (neck/around ears)",
    priceFrom: 1500,
    duration: 15,
    sortOrder: 20,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_braiding_simple",
    categoryId: "addons",
    name: "Braiding (simple)",
    priceFrom: 4000,
    duration: 45,
    sortOrder: 30,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_loc_maintenance_retwist",
    categoryId: "addons",
    name: "Loc Maintenance / Retwist",
    priceFrom: 8000,
    duration: 120,
    sortOrder: 40,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_bridal_trial",
    categoryId: "addons",
    name: "Bridal Trial",
    priceFrom: 9000,
    duration: 90,
    description: "Preview styling; bring inspiration.",
    sortOrder: 50,
    staffIds: [],
    active: true,
  },
  {
    id: "svc_wedding_day_styling",
    categoryId: "addons",
    name: "Wedding Day Styling",
    priceFrom: 12000,
    duration: 90,
    requiresConsult: true,
    sortOrder: 60,
    staffIds: [],
    active: true,
  },
];

/* ------------------------------ Derived sections ------------------------------ */

export const buildSections = (
  categories: readonly Category[],
  services: readonly ServiceRow[]
): CategorySection[] => {
  const grouped = new Map<CategoryId, ServiceRow[]>();

  for (const svc of services) {
    const arr = grouped.get(svc.categoryId);
    if (arr) arr.push(svc);
    else grouped.set(svc.categoryId, [svc]);
  }

  return [...categories]
    .sort((a, b) => a.order - b.order)
    .map((cat) => {
      const list = grouped.get(cat.id) ?? [];
      list.sort((a, b) => {
        const ao = a.sortOrder ?? 9999;
        const bo = b.sortOrder ?? 9999;
        if (ao !== bo) return ao - bo;
        return a.name.localeCompare(b.name);
      });

      return {
        id: cat.id,
        label: cat.label,
        services: list,
      };
    })
    .filter((sec) => sec.services.length > 0);
};

export const SECTIONS: CategorySection[] = buildSections(CATEGORIES, SERVICES);

/* ------------------------------ Lookups ------------------------------ */

export function findServiceById(serviceId: string) {
  return SERVICES.find((s) => s.id === serviceId);
}

export function findService(categoryId: CategoryId, serviceId: string) {
  const section = SECTIONS.find((s) => s.id === categoryId);
  const service = section?.services.find((svc) => svc.id === serviceId);
  return { section, service };
}

/* ------------------------------ Formatting ------------------------------ */

export function formatMoney(cents: Money): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export const fmtPrice = (cents?: Money) =>
  typeof cents === "number"
    ? `$${(cents / 100).toFixed(cents % 100 ? 2 : 0)}`
    : "";

export const fmtPriceRange = (from?: Money, to?: Money) => {
  if (typeof from === "number" && typeof to === "number" && to > from)
    return `${fmtPrice(from)}–${fmtPrice(to)}`;
  if (typeof from === "number") return `From ${fmtPrice(from)}`;
  if (typeof to === "number") return `Up to ${fmtPrice(to)}`;
  return "Consultation";
};

export const fmtDuration = (mins: Minutes) => {
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
};
