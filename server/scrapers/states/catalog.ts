import {
  STATE_CODES,
  STATE_KIND,
  STATE_NAMES,
  type StateCode,
  type StateKind,
} from "../../../shared/types.ts";

export type JurisdictionCode = Exclude<StateCode, "national">;

export interface StateCatalogEntry {
  code: JurisdictionCode;
  name: string;
  kind: Exclude<StateKind, "national">;
  portals: string[];
  listingHints: string[];
}

interface PortalConfig {
  portals: string[];
  listingHints: string[];
}

const PORTAL_CONFIG: Record<JurisdictionCode, PortalConfig> = {
  up: {
    portals: ["https://up.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "benefit"],
  },
  bihar: {
    portals: ["https://state.bihar.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "social security"],
  },
  mp: {
    portals: ["https://mp.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "ladli"],
  },
  maharashtra: {
    portals: ["https://www.maharashtra.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "mahadbt"],
  },
  rajasthan: {
    portals: ["https://rajasthan.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "social justice"],
  },
  "andhra-pradesh": {
    portals: ["https://ap.gov.in/"],
    listingHints: ["scheme", "welfare", "navaratnalu", "benefit"],
  },
  "arunachal-pradesh": {
    portals: ["https://arunachalpradesh.gov.in/"],
    listingHints: ["scheme", "welfare", "social justice", "benefit"],
  },
  assam: {
    portals: ["https://assam.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "benefit"],
  },
  chhattisgarh: {
    portals: ["https://cgstate.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "jan kalyan"],
  },
  goa: {
    portals: ["https://goa.gov.in/"],
    listingHints: ["scheme", "welfare", "social welfare", "benefit"],
  },
  gujarat: {
    portals: ["https://gujaratindia.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "benefit"],
  },
  haryana: {
    portals: ["https://haryana.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "benefit"],
  },
  "himachal-pradesh": {
    portals: ["https://himachal.nic.in/"],
    listingHints: ["scheme", "yojana", "welfare", "benefit"],
  },
  jharkhand: {
    portals: ["https://www.jharkhand.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "social security"],
  },
  karnataka: {
    portals: ["https://www.karnataka.gov.in/"],
    listingHints: ["scheme", "yojana", "seva sindhu", "welfare"],
  },
  kerala: {
    portals: ["https://kerala.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social security"],
  },
  manipur: {
    portals: ["https://manipur.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social justice"],
  },
  meghalaya: {
    portals: ["https://meghalaya.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social security"],
  },
  mizoram: {
    portals: ["https://mizoram.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social security"],
  },
  nagaland: {
    portals: ["https://nagaland.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social welfare"],
  },
  odisha: {
    portals: ["https://odisha.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "subhadra"],
  },
  punjab: {
    portals: ["https://punjab.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "benefit"],
  },
  sikkim: {
    portals: ["https://sikkim.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social justice"],
  },
  "tamil-nadu": {
    portals: ["https://www.tn.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social security"],
  },
  telangana: {
    portals: ["https://www.telangana.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "benefit"],
  },
  tripura: {
    portals: ["https://tripura.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social security"],
  },
  uttarakhand: {
    portals: ["https://uk.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "benefit"],
  },
  "west-bengal": {
    portals: ["https://wb.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "benefit"],
  },
  "andaman-and-nicobar-islands": {
    portals: ["https://andaman.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social security"],
  },
  chandigarh: {
    portals: ["https://chandigarh.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social welfare"],
  },
  "dadra-and-nagar-haveli-and-daman-and-diu": {
    portals: ["https://ddd.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social security"],
  },
  delhi: {
    portals: ["https://delhi.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "social welfare"],
  },
  "jammu-and-kashmir": {
    portals: ["https://jk.gov.in/"],
    listingHints: ["scheme", "yojana", "welfare", "social security"],
  },
  ladakh: {
    portals: ["https://ladakh.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social security"],
  },
  lakshadweep: {
    portals: ["https://lakshadweep.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social security"],
  },
  puducherry: {
    portals: ["https://py.gov.in/"],
    listingHints: ["scheme", "welfare", "benefit", "social security"],
  },
};

export const STATE_CATALOG: StateCatalogEntry[] = STATE_CODES
  .filter((code): code is JurisdictionCode => code !== "national")
  .map((code) => ({
    code,
    name: STATE_NAMES[code],
    kind: STATE_KIND[code] === "state" ? "state" : "ut",
    portals: [...PORTAL_CONFIG[code].portals],
    listingHints: [...PORTAL_CONFIG[code].listingHints],
  }));

export const stateCatalog = STATE_CATALOG;

export function catalogEntryFor(code: JurisdictionCode): StateCatalogEntry {
  const entry = STATE_CATALOG.find((candidate) => candidate.code === code);
  if (!entry) throw new Error(`No state portal configuration found for ${code}.`);
  return entry;
}
