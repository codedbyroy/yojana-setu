import type { GovtRule, Scheme, StateCode, StateId, StateInfo, TargetGroup, TargetGroupInfo } from '../types';

const PREVIEW_TIMESTAMP = '2026-01-01T00:00:00.000Z';

type StateSeed = [StateId, name: string, abbreviation: string, region: string, accent: string, description: string];

/**
 * Every state and union territory the app covers, grouped by region.
 * Codes are stable URL slugs — keep them when adding data so old links survive.
 */
const STATE_SEED: StateSeed[] = [
  // North
  ['up', 'Uttar Pradesh', 'UP', 'North India', '#c98645', 'Scholarships, widow pensions, farmer accident cover and girls’ education support.'],
  ['haryana', 'Haryana', 'HR', 'North India', '#b06a52', 'Old age allowance, girl child assistance and free treatment at government hospitals.'],
  ['himachal-pradesh', 'Himachal Pradesh', 'HP', 'North India', '#6b8f7a', 'Sahara pension for chronic illness, LPG support and monthly help for women.'],
  ['punjab', 'Punjab', 'PB', 'North India', '#b98a3e', 'Marriage grants, old age pension and post-matric scholarships.'],
  ['uttarakhand', 'Uttarakhand', 'UK', 'North India', '#7a8a5a', 'Mother-and-baby kits, women’s nutrition support and old age pensions.'],
  // Central
  ['mp', 'Madhya Pradesh', 'MP', 'Central India', '#567da0', 'Ladli Behna, Ladli Laxmi, farmer income support and merit scholarships.'],
  ['chhattisgarh', 'Chhattisgarh', 'CG', 'Central India', '#7a8f4a', 'Mahtari Vandana, farmer income support and state health cover.'],
  // East
  ['bihar', 'Bihar', 'BR', 'East India', '#418671', 'Student credit cards, girls’ education support, pensions and crop relief.'],
  ['jharkhand', 'Jharkhand', 'JH', 'East India', '#8a6f4a', 'Maiya Samman for women, support for girl students and rural housing.'],
  ['odisha', 'Odisha', 'OD', 'East India', '#c07a3a', 'Subhadra for women, KALIA for farmers and cashless hospital treatment.'],
  ['west-bengal', 'West Bengal', 'WB', 'East India', '#48846e', 'Lakshmir Bhandar, Kanyashree and Swasthya Sathi health cover.'],
  // North-east
  ['assam', 'Assam', 'AS', 'North-east India', '#5f8f5a', 'Orunodoi household support, stipends for girl students and health cover.'],
  ['arunachal-pradesh', 'Arunachal Pradesh', 'AR', 'North-east India', '#4f8f6f', 'Dulari Kanya deposits, health assurance and youth business loans.'],
  ['manipur', 'Manipur', 'MN', 'North-east India', '#8f6a9a', 'Health assurance for families and pension support for senior citizens.'],
  ['meghalaya', 'Meghalaya', 'ML', 'North-east India', '#4f8a8f', 'Start-up grants for young entrepreneurs and support for farming groups.'],
  ['mizoram', 'Mizoram', 'MZ', 'North-east India', '#7a6a9a', 'Old age pensions and post-matric scholarships for students.'],
  ['nagaland', 'Nagaland', 'NL', 'North-east India', '#6a8a5a', 'State health insurance for families and pensions for senior citizens.'],
  ['sikkim', 'Sikkim', 'SK', 'North-east India', '#6a8a8a', 'Old age pensions and scholarship support for students.'],
  ['tripura', 'Tripura', 'TR', 'North-east India', '#5a8a6a', 'Social pensions for seniors, widows and persons with disabilities.'],
  // South
  ['andhra-pradesh', 'Andhra Pradesh', 'AP', 'South India', '#c47a4a', 'Rythu Bharosa, fee reimbursement and Aarogyasri health cover.'],
  ['telangana', 'Telangana', 'TS', 'South India', '#9a7a4a', 'Rythu Bharosa per acre, Kalyana Lakshmi and Aarogyasri treatment.'],
  ['karnataka', 'Karnataka', 'KA', 'South India', '#a5743f', 'Gruha Lakshmi, free bus travel for women and free electricity.'],
  ['kerala', 'Kerala', 'KL', 'South India', '#3f8f7a', 'Health cover, housing support and assistance for children without parents.'],
  ['tamil-nadu', 'Tamil Nadu', 'TN', 'South India', '#a86a6a', 'Magalir Urimai, Pudhumai Penn and doorstep health checks.'],
  // West
  ['maharashtra', 'Maharashtra', 'MH', 'West India', '#a46d8b', 'Ladki Bahin, free power for farmers, scholarships and senior support.'],
  ['rajasthan', 'Rajasthan', 'RJ', 'West India', '#b9823e', 'Chiranjeevi health cover, farmer support, coaching and pensions.'],
  ['goa', 'Goa', 'GA', 'West India', '#a8734f', 'Griha Aadhar for homemakers, Laadli Laxmi and social security pensions.'],
  ['gujarat', 'Gujarat', 'GJ', 'West India', '#c08a3e', 'Namo Laxmi, tuition-fee assistance and MA health cover.'],
  // Union Territories
  ['delhi', 'Delhi', 'DL', 'Union Territories', '#a85a5a', 'Delhi Lakshmi monthly support, pensions and free treatment.'],
  ['jammu-and-kashmir', 'Jammu and Kashmir', 'JK', 'Union Territories', '#6a7a6a', 'Tejaswini business loans, Mumkin and social security pensions.'],
  ['ladakh', 'Ladakh', 'LA', 'Union Territories', '#8a7a6a', 'Old age pensions and post-matric scholarships.'],
  ['chandigarh', 'Chandigarh', 'CH', 'Union Territories', '#5a7a9a', 'Pensions for senior citizens and post-matric scholarships.'],
  ['puducherry', 'Puducherry', 'PY', 'Union Territories', '#8a7a4a', 'Old age and destitute pensions, plus support for women heads of BPL families.'],
  ['andaman-and-nicobar-islands', 'Andaman and Nicobar Islands', 'AN', 'Union Territories', '#3f8a8a', 'Island pensions and support for fishing families.'],
  ['dadra-and-nagar-haveli-and-daman-and-diu', 'Dadra & Nagar Haveli and Daman & Diu', 'DN', 'Union Territories', '#7a7a5a', 'Pensions for senior citizens and scholarships across the merged territory.'],
  ['lakshadweep', 'Lakshadweep', 'LD', 'Union Territories', '#4a8a9a', 'Island pensions and scholarships for students.'],
];

export const STATES: StateInfo[] = STATE_SEED.map(([id, name, abbreviation, region, accent, description]) => ({
  id,
  name,
  abbreviation,
  region,
  accent,
  description,
  route: `/state/${id}` as StateInfo['route'],
}));

/** Region order used by the state rail and the filter menus. */
export const REGIONS: string[] = [...new Set(STATES.map((state) => state.region))];

export function statesInRegion(region: string): StateInfo[] {
  return STATES.filter((state) => state.region === region);
}

export const TARGET_GROUPS: TargetGroupInfo[] = [
  { id: 'farmers', label: 'Farmers', description: 'Cultivation, crops and rural livelihoods' },
  { id: 'families', label: 'Families', description: 'Household, health and social support' },
  { id: 'students', label: 'Students', description: 'Education, scholarships and skills' },
  { id: 'women', label: 'Women', description: 'Women-led growth and wellbeing' },
  { id: 'seniors', label: 'Seniors', description: 'Pension and later-life support' },
];

// These canonical preview records keep the page useful for the moment before the
// bundled dataset finishes loading. The real catalogue ships in public/data/*.json.
export const SAMPLE_SCHEMES: Scheme[] = [
  previewScheme({
    id: 'pm-kisan',
    name: 'PM-KISAN Samman Nidhi',
    nameHi: 'प्रधानमंत्री किसान सम्मान निधि',
    description: 'Income support for eligible farmer families, delivered through direct benefit transfer.',
    stateCode: 'national',
    targetGroup: 'farmers',
    benefit: 'Direct benefit transfer',
    requiresFarmer: true,
  }),
  previewScheme({
    id: 'pm-fasal-bima',
    name: 'Pradhan Mantri Fasal Bima Yojana',
    nameHi: 'प्रधानमंत्री फसल बीमा योजना',
    description: 'Crop insurance support designed to help eligible farmers manage notified crop risks.',
    stateCode: 'national',
    targetGroup: 'farmers',
    benefit: 'Crop insurance',
    requiresFarmer: true,
  }),
  previewScheme({
    id: 'up-kanya-sumangala',
    name: 'Mukhyamantri Kanya Sumangala Yojana',
    nameHi: 'मुख्यमंत्री कन्या सुमंगला योजना (उत्तर प्रदेश)',
    description: 'A state programme supporting the wellbeing and education journey of girls.',
    stateCode: 'up',
    targetGroup: 'women',
    benefit: 'Milestone-based support',
    gender: 'female',
  }),
  previewScheme({
    id: 'up-scholarship',
    name: 'UP Scholarship & Fee Reimbursement',
    nameHi: 'उत्तर प्रदेश छात्रवृत्ति और शुल्क प्रतिपूर्ति',
    description: 'Scholarship and fee support pathways for eligible students studying in Uttar Pradesh.',
    stateCode: 'up',
    targetGroup: 'students',
    benefit: 'Scholarship support',
  }),
  previewScheme({
    id: 'bihar-student-credit-card',
    name: 'Bihar Student Credit Card Scheme',
    nameHi: 'बिहार विद्यार्थी क्रेडिट कार्ड योजना',
    description: 'A higher-education finance pathway for eligible students from Bihar.',
    stateCode: 'bihar',
    targetGroup: 'students',
    benefit: 'Education financing',
  }),
  previewScheme({
    id: 'bihar-kanya-utthan',
    name: 'Mukhyamantri Kanya Utthan Yojana',
    nameHi: 'मुख्यमंत्री कन्या उत्थान योजना (बिहार)',
    description: 'Support for girls and young women at key stages of education and development.',
    stateCode: 'bihar',
    targetGroup: 'women',
    benefit: 'Stage-based assistance',
    gender: 'female',
  }),
  previewScheme({
    id: 'maha-ladki-bahin',
    name: 'Mukhyamantri Majhi Ladki Bahin Yojana',
    nameHi: 'मुख्यमंत्री माझी लाडकी बहीण योजना',
    description: 'A Maharashtra programme focused on the financial wellbeing of eligible women.',
    stateCode: 'maharashtra',
    targetGroup: 'women',
    benefit: 'Financial assistance',
    gender: 'female',
  }),
  previewScheme({
    id: 'rajasthan-palanhar',
    name: 'Palanhar Yojana',
    nameHi: 'पालनहार योजना',
    description: 'Care and education assistance for eligible children and the families who support them.',
    stateCode: 'rajasthan',
    targetGroup: 'families',
    benefit: 'Family assistance',
  }),
  previewScheme({
    id: 'mp-ladli-behna',
    name: 'Mukhyamantri Ladli Behna Yojana',
    nameHi: 'मुख्यमंत्री लाड़ली बहना योजना (मध्य प्रदेश)',
    description: 'A Madhya Pradesh initiative supporting the financial independence of eligible women.',
    stateCode: 'mp',
    targetGroup: 'women',
    benefit: 'Financial assistance',
    gender: 'female',
  }),
  previewScheme({
    id: 'karnataka-gruha-lakshmi',
    name: 'Gruha Lakshmi Scheme',
    nameHi: 'गृह लक्ष्मी योजना (कर्नाटक)',
    description: 'A monthly payment to the woman head of an eligible household in Karnataka.',
    stateCode: 'karnataka',
    targetGroup: 'women',
    benefit: 'Monthly financial assistance',
    gender: 'female',
  }),
];

export const SAMPLE_RULES: GovtRule[] = [
  previewRule({
    id: 'rule-ekyc-preview',
    title: 'Benefit accounts: keep identity details up to date',
    summary: 'Farmer and family benefit recipients should check the issuing department’s latest e-KYC guidance.',
    details: 'Verification steps vary by programme. Confirm current identity and bank-account requirements on the official department notice before applying.',
    stateCode: 'national',
    category: 'Applicant guidance',
  }),
  previewRule({
    id: 'rule-scholarship-docs-preview',
    title: 'Scholarship applications: document checklist',
    summary: 'Students may be asked to verify enrolment, identity and bank details.',
    details: 'Requirements vary by scheme and portal. Review the current scholarship notice for the documents and verification steps that apply to your application.',
    stateCode: 'national',
    category: 'Education',
  }),
  previewRule({
    id: 'rule-pension-preview',
    title: 'Pension support: check verification requirements',
    summary: 'Senior citizens should confirm current pension renewal or verification processes.',
    details: 'Before a renewal or verification visit, confirm the current process with your state’s social welfare department.',
    stateCode: 'national',
    category: 'Social security',
  }),
];

// Built once: every accepted spelling of a state or UT maps to its code.
const STATE_TOKENS = new Map<string, StateId>();
for (const state of STATES) {
  STATE_TOKENS.set(normalizeToken(state.id), state.id);
  STATE_TOKENS.set(normalizeToken(state.name), state.id);
  STATE_TOKENS.set(normalizeToken(state.abbreviation), state.id);
}

const NATIONAL_TOKENS = ['national', 'india', 'all', 'nationwide', 'central'];

const EXTRA_ALIASES: Record<string, StateId> = {
  orissa: 'odisha',
  pondicherry: 'puducherry',
  pondy: 'puducherry',
  uttaranchal: 'uttarakhand',
  madhyapradesh: 'mp',
  uttarpradesh: 'up',
  tamilnadu: 'tamil-nadu',
  westbengal: 'west-bengal',
  jk: 'jammu-and-kashmir',
  jammukashmir: 'jammu-and-kashmir',
  dnh: 'dadra-and-nagar-haveli-and-daman-and-diu',
  dnhdd: 'dadra-and-nagar-haveli-and-daman-and-diu',
  daman: 'dadra-and-nagar-haveli-and-daman-and-diu',
  diu: 'dadra-and-nagar-haveli-and-daman-and-diu',
  silvassa: 'dadra-and-nagar-haveli-and-daman-and-diu',
  andaman: 'andaman-and-nicobar-islands',
  nicobar: 'andaman-and-nicobar-islands',
  andamannicobarislands: 'andaman-and-nicobar-islands',
  telengana: 'telangana',
  tg: 'telangana',
  od: 'odisha',
  ap: 'andhra-pradesh',
};

export function getStateInfo(value: string | undefined): StateInfo | undefined {
  const stateCode = normalizeStateCode(value);
  if (!stateCode || stateCode === 'national') return undefined;
  return STATES.find((state) => state.id === stateCode);
}

export function normalizeStateCode(value: string | undefined): StateCode | undefined {
  if (!value) return undefined;
  const token = normalizeToken(value);
  if (!token) return undefined;
  if (NATIONAL_TOKENS.includes(token)) return 'national';
  if (EXTRA_ALIASES[token]) return EXTRA_ALIASES[token];
  return STATE_TOKENS.get(token);
}

export function isStateId(value: unknown): value is StateId {
  if (typeof value !== 'string') return false;
  const stateCode = normalizeStateCode(value);
  return stateCode !== undefined && stateCode !== 'national';
}

export function stateLabel(value: string | undefined): string {
  const stateCode = normalizeStateCode(value);
  if (!stateCode || stateCode === 'national') return 'Across India';
  return STATES.find((state) => state.id === stateCode)?.name ?? value ?? 'Across India';
}

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function previewScheme(
  scheme: Pick<Scheme, 'id' | 'name' | 'description' | 'stateCode' | 'targetGroup' | 'benefit'> & Partial<Scheme>,
): Scheme {
  return {
    id: scheme.id,
    name: scheme.name,
    nameHi: scheme.nameHi ?? null,
    description: scheme.description,
    stateCode: scheme.stateCode,
    targetGroup: scheme.targetGroup,
    benefit: scheme.benefit,
    eligibility: scheme.eligibility ?? [],
    documents: scheme.documents ?? [],
    howToApply: scheme.howToApply ?? 'See official portal',
    officialUrl: scheme.officialUrl ?? null,
    minAge: scheme.minAge ?? null,
    maxAge: scheme.maxAge ?? null,
    maxAnnualIncomeInr: scheme.maxAnnualIncomeInr ?? null,
    requiresFarmer: scheme.requiresFarmer ?? false,
    gender: scheme.gender ?? null,
    createdAt: scheme.createdAt ?? PREVIEW_TIMESTAMP,
    updatedAt: scheme.updatedAt ?? PREVIEW_TIMESTAMP,
  };
}

function previewRule(rule: Pick<GovtRule, 'id' | 'title' | 'summary' | 'details' | 'stateCode' | 'category'> & Partial<GovtRule>): GovtRule {
  return {
    id: rule.id,
    title: rule.title,
    summary: rule.summary,
    details: rule.details,
    stateCode: rule.stateCode,
    category: rule.category,
    effectiveDate: rule.effectiveDate ?? null,
    sourceUrl: rule.sourceUrl ?? null,
    createdAt: rule.createdAt ?? PREVIEW_TIMESTAMP,
    updatedAt: rule.updatedAt ?? PREVIEW_TIMESTAMP,
  };
}
