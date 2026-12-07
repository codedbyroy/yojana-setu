import type { GovtRule, Scheme, StateCode, StateInfo, TargetGroup, TargetGroupInfo } from '../types';

const PREVIEW_TIMESTAMP = '2026-01-01T00:00:00.000Z';

export const STATES: StateInfo[] = [
  {
    id: 'up',
    route: '/state/up',
    name: 'Uttar Pradesh',
    abbreviation: 'UP',
    region: 'North India',
    description: 'Explore education, family support, agriculture and more across Uttar Pradesh.',
    accent: '#c98645',
  },
  {
    id: 'bihar',
    route: '/state/bihar',
    name: 'Bihar',
    abbreviation: 'BR',
    region: 'East India',
    description: 'A clearer way to find student, farmer and family programmes in Bihar.',
    accent: '#418671',
  },
  {
    id: 'maharashtra',
    route: '/state/maharashtra',
    name: 'Maharashtra',
    abbreviation: 'MH',
    region: 'West India',
    description: 'Find support and public benefit updates for people across Maharashtra.',
    accent: '#a46d8b',
  },
  {
    id: 'rajasthan',
    route: '/state/rajasthan',
    name: 'Rajasthan',
    abbreviation: 'RJ',
    region: 'North-west India',
    description: 'Discover useful schemes and guidance for communities across Rajasthan.',
    accent: '#b9823e',
  },
  {
    id: 'mp',
    route: '/state/mp',
    name: 'Madhya Pradesh',
    abbreviation: 'MP',
    region: 'Central India',
    description: 'Browse state and central support relevant to Madhya Pradesh residents.',
    accent: '#567da0',
  },
];

export const TARGET_GROUPS: TargetGroupInfo[] = [
  { id: 'farmers', label: 'Farmers', description: 'Cultivation, crops and rural livelihoods' },
  { id: 'families', label: 'Families', description: 'Household, health and social support' },
  { id: 'students', label: 'Students', description: 'Education, scholarships and skills' },
  { id: 'women', label: 'Women', description: 'Women-led growth and wellbeing' },
  { id: 'seniors', label: 'Seniors', description: 'Pension and later-life support' },
];

// These full canonical preview records keep the client useful before the worker is available.
export const SAMPLE_SCHEMES: Scheme[] = [
  previewScheme({
    id: 'pm-kisan',
    name: 'PM-KISAN Samman Nidhi',
    description: 'Income support for eligible farmer families, delivered through direct benefit transfer.',
    stateCode: 'national',
    targetGroup: 'farmers',
    benefit: 'Direct benefit transfer',
    requiresFarmer: true,
  }),
  previewScheme({
    id: 'pm-fasal-bima',
    name: 'Pradhan Mantri Fasal Bima Yojana',
    description: 'Crop insurance support designed to help eligible farmers manage notified crop risks.',
    stateCode: 'national',
    targetGroup: 'farmers',
    benefit: 'Crop insurance',
    requiresFarmer: true,
  }),
  previewScheme({
    id: 'up-kanya-sumangala',
    name: 'Mukhyamantri Kanya Sumangala Yojana',
    description: 'A state programme supporting the wellbeing and education journey of girls.',
    stateCode: 'up',
    targetGroup: 'women',
    benefit: 'Milestone-based support',
    gender: 'female',
  }),
  previewScheme({
    id: 'up-scholarship',
    name: 'UP Scholarship & Fee Reimbursement',
    description: 'Scholarship and fee support pathways for eligible students studying in Uttar Pradesh.',
    stateCode: 'up',
    targetGroup: 'students',
    benefit: 'Scholarship support',
  }),
  previewScheme({
    id: 'bihar-student-credit-card',
    name: 'Bihar Student Credit Card Scheme',
    description: 'A higher-education finance pathway for eligible students from Bihar.',
    stateCode: 'bihar',
    targetGroup: 'students',
    benefit: 'Education financing',
  }),
  previewScheme({
    id: 'bihar-kanya-utthan',
    name: 'Mukhyamantri Kanya Utthan Yojana',
    description: 'Support for girls and young women at key stages of education and development.',
    stateCode: 'bihar',
    targetGroup: 'women',
    benefit: 'Stage-based assistance',
    gender: 'female',
  }),
  previewScheme({
    id: 'maha-ladki-bahin',
    name: 'Mukhyamantri Majhi Ladki Bahin Yojana',
    description: 'A Maharashtra programme focused on the financial wellbeing of eligible women.',
    stateCode: 'maharashtra',
    targetGroup: 'women',
    benefit: 'Financial assistance',
    gender: 'female',
  }),
  previewScheme({
    id: 'maha-mahadbt',
    name: 'MahaDBT Post-Matric Scholarships',
    description: 'A single online route to explore post-matric scholarship options in Maharashtra.',
    stateCode: 'maharashtra',
    targetGroup: 'students',
    benefit: 'Scholarship support',
  }),
  previewScheme({
    id: 'rajasthan-palanhar',
    name: 'Palanhar Yojana',
    description: 'Care and education assistance for eligible children and the families who support them.',
    stateCode: 'rajasthan',
    targetGroup: 'families',
    benefit: 'Family assistance',
  }),
  previewScheme({
    id: 'rajasthan-scholarship',
    name: 'Rajasthan Student Support',
    description: 'Explore state scholarship pathways and education support for eligible learners.',
    stateCode: 'rajasthan',
    targetGroup: 'students',
    benefit: 'Education support',
  }),
  previewScheme({
    id: 'mp-ladli-behna',
    name: 'Mukhyamantri Ladli Behna Yojana',
    description: 'A Madhya Pradesh initiative supporting the financial independence of eligible women.',
    stateCode: 'mp',
    targetGroup: 'women',
    benefit: 'Financial assistance',
    gender: 'female',
  }),
  previewScheme({
    id: 'mp-medhavi-vidyarthi',
    name: 'Mukhyamantri Medhavi Vidyarthi Yojana',
    description: 'Education assistance for eligible students pursuing higher studies in Madhya Pradesh.',
    stateCode: 'mp',
    targetGroup: 'students',
    benefit: 'Education assistance',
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
  previewRule({
    id: 'rule-women-preview',
    title: 'Women’s benefits: confirm bank account readiness',
    summary: 'Women and families applying for direct transfers should review bank-account requirements.',
    details: 'Use the official scheme notice to confirm account, seeding and application requirements before applying.',
    stateCode: 'maharashtra',
    category: 'Women & family',
  }),
  previewRule({
    id: 'rule-bihar-students-preview',
    title: 'Bihar student support: review the current application steps',
    summary: 'Students applying for Bihar education support should check the latest portal instructions.',
    details: 'Application stages and required documents can change. Use the official portal for current instructions.',
    stateCode: 'bihar',
    category: 'Education',
  }),
];

export function getStateInfo(value: string | undefined): StateInfo | undefined {
  const stateCode = normalizeStateCode(value);
  if (!stateCode || stateCode === 'national') return undefined;
  return STATES.find((state) => state.id === stateCode);
}

export function normalizeStateCode(value: string | undefined): StateCode | undefined {
  if (!value) return undefined;
  const token = normalizeToken(value);
  if (['national', 'india', 'all', 'nationwide', 'central'].includes(token)) return 'national';
  if (['up', 'uttarpradesh'].includes(token)) return 'up';
  if (['bihar', 'br'].includes(token)) return 'bihar';
  if (['maharashtra', 'mh'].includes(token)) return 'maharashtra';
  if (['rajasthan', 'rj'].includes(token)) return 'rajasthan';
  if (['mp', 'madhyapradesh'].includes(token)) return 'mp';
  return undefined;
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
