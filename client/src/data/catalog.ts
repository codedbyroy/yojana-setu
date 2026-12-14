import type { GovtRule, Scheme, StateCode, StateId, StateInfo, TargetGroup, TargetGroupInfo } from '../types';

const PREVIEW_TIMESTAMP = '2026-01-01T00:00:00.000Z';

export const STATES: StateInfo[] = [
  { id: 'up', route: '/state/up', name: 'Uttar Pradesh', abbreviation: 'UP', region: 'North India', description: 'Explore state support and central schemes for residents of Uttar Pradesh.', accent: '#c98645', kind: 'state' },
  { id: 'bihar', route: '/state/bihar', name: 'Bihar', abbreviation: 'BR', region: 'East India', description: 'Find public benefit schemes and guidance for people across Bihar.', accent: '#418671', kind: 'state' },
  { id: 'mp', route: '/state/mp', name: 'Madhya Pradesh', abbreviation: 'MP', region: 'Central India', description: 'Browse public support relevant to families and communities in Madhya Pradesh.', accent: '#567da0', kind: 'state' },
  { id: 'maharashtra', route: '/state/maharashtra', name: 'Maharashtra', abbreviation: 'MH', region: 'West India', description: 'Find state programmes and central benefits available to Maharashtra residents.', accent: '#a46d8b', kind: 'state' },
  { id: 'rajasthan', route: '/state/rajasthan', name: 'Rajasthan', abbreviation: 'RJ', region: 'North-west India', description: 'Explore scheme guidance and public support for people across Rajasthan.', accent: '#b9823e', kind: 'state' },
  { id: 'andhra-pradesh', route: '/state/andhra-pradesh', name: 'Andhra Pradesh', abbreviation: 'AP', region: 'South India', description: 'Explore state support and central schemes for residents of Andhra Pradesh.', accent: '#c45a4a', kind: 'state' },
  { id: 'arunachal-pradesh', route: '/state/arunachal-pradesh', name: 'Arunachal Pradesh', abbreviation: 'AR', region: 'North-east India', description: 'Find public benefit schemes and guidance for people across Arunachal Pradesh.', accent: '#688b55', kind: 'state' },
  { id: 'assam', route: '/state/assam', name: 'Assam', abbreviation: 'AS', region: 'North-east India', description: 'Browse state programmes and central benefits available to Assam residents.', accent: '#448e93', kind: 'state' },
  { id: 'chhattisgarh', route: '/state/chhattisgarh', name: 'Chhattisgarh', abbreviation: 'CG', region: 'Central India', description: 'Explore public support and scheme guidance for people across Chhattisgarh.', accent: '#7c8b4f', kind: 'state' },
  { id: 'goa', route: '/state/goa', name: 'Goa', abbreviation: 'GA', region: 'West India', description: 'Find state and central support relevant to residents of Goa.', accent: '#de8060', kind: 'state' },
  { id: 'gujarat', route: '/state/gujarat', name: 'Gujarat', abbreviation: 'GJ', region: 'West India', description: 'Explore public benefit schemes and guidance for people across Gujarat.', accent: '#bf7d42', kind: 'state' },
  { id: 'haryana', route: '/state/haryana', name: 'Haryana', abbreviation: 'HR', region: 'North India', description: 'Browse state programmes and central benefits available to Haryana residents.', accent: '#5f8b76', kind: 'state' },
  { id: 'himachal-pradesh', route: '/state/himachal-pradesh', name: 'Himachal Pradesh', abbreviation: 'HP', region: 'North India', description: 'Find scheme guidance and public support for people across Himachal Pradesh.', accent: '#6887ac', kind: 'state' },
  { id: 'jharkhand', route: '/state/jharkhand', name: 'Jharkhand', abbreviation: 'JH', region: 'East India', description: 'Explore state support and central schemes for residents of Jharkhand.', accent: '#9a704a', kind: 'state' },
  { id: 'karnataka', route: '/state/karnataka', name: 'Karnataka', abbreviation: 'KA', region: 'South India', description: 'Browse public benefit schemes and guidance for people across Karnataka.', accent: '#4a807a', kind: 'state' },
  { id: 'kerala', route: '/state/kerala', name: 'Kerala', abbreviation: 'KL', region: 'South India', description: 'Find state programmes and central benefits available to Kerala residents.', accent: '#367a6d', kind: 'state' },
  { id: 'manipur', route: '/state/manipur', name: 'Manipur', abbreviation: 'MN', region: 'North-east India', description: 'Explore public support and scheme guidance for people across Manipur.', accent: '#9b6e8c', kind: 'state' },
  { id: 'meghalaya', route: '/state/meghalaya', name: 'Meghalaya', abbreviation: 'ML', region: 'North-east India', description: 'Find public benefit schemes and guidance for Meghalaya residents.', accent: '#5b8b69', kind: 'state' },
  { id: 'mizoram', route: '/state/mizoram', name: 'Mizoram', abbreviation: 'MZ', region: 'North-east India', description: 'Browse state support and central schemes for people across Mizoram.', accent: '#8b6d9e', kind: 'state' },
  { id: 'nagaland', route: '/state/nagaland', name: 'Nagaland', abbreviation: 'NL', region: 'North-east India', description: 'Explore scheme guidance and public benefits available to Nagaland residents.', accent: '#ba7650', kind: 'state' },
  { id: 'odisha', route: '/state/odisha', name: 'Odisha', abbreviation: 'OD', region: 'East India', description: 'Find state programmes and central benefits for people across Odisha.', accent: '#417f99', kind: 'state' },
  { id: 'punjab', route: '/state/punjab', name: 'Punjab', abbreviation: 'PB', region: 'North India', description: 'Browse public support and scheme guidance for residents of Punjab.', accent: '#c19a40', kind: 'state' },
  { id: 'sikkim', route: '/state/sikkim', name: 'Sikkim', abbreviation: 'SK', region: 'North-east India', description: 'Explore state support and central schemes for people across Sikkim.', accent: '#789d5a', kind: 'state' },
  { id: 'tamil-nadu', route: '/state/tamil-nadu', name: 'Tamil Nadu', abbreviation: 'TN', region: 'South India', description: 'Find public benefit schemes and guidance for residents of Tamil Nadu.', accent: '#b95962', kind: 'state' },
  { id: 'telangana', route: '/state/telangana', name: 'Telangana', abbreviation: 'TS', region: 'South India', description: 'Browse state programmes and central benefits available across Telangana.', accent: '#9a7056', kind: 'state' },
  { id: 'tripura', route: '/state/tripura', name: 'Tripura', abbreviation: 'TR', region: 'North-east India', description: 'Explore scheme guidance and public support for people across Tripura.', accent: '#7f8761', kind: 'state' },
  { id: 'uttarakhand', route: '/state/uttarakhand', name: 'Uttarakhand', abbreviation: 'UK', region: 'North India', description: 'Find state support and central schemes for residents of Uttarakhand.', accent: '#5a877b', kind: 'state' },
  { id: 'west-bengal', route: '/state/west-bengal', name: 'West Bengal', abbreviation: 'WB', region: 'East India', description: 'Browse public benefit programmes and guidance for people across West Bengal.', accent: '#91678c', kind: 'state' },
  { id: 'andaman-and-nicobar-islands', route: '/state/andaman-and-nicobar-islands', name: 'Andaman and Nicobar Islands', abbreviation: 'AN', region: 'Island Territories', description: 'Explore local support and central schemes for Andaman and Nicobar Islands residents.', accent: '#39828a', kind: 'ut' },
  { id: 'chandigarh', route: '/state/chandigarh', name: 'Chandigarh', abbreviation: 'CH', region: 'North India', description: 'Find public benefits and local guidance for people living in Chandigarh.', accent: '#8b7756', kind: 'ut' },
  { id: 'dadra-and-nagar-haveli-and-daman-and-diu', route: '/state/dadra-and-nagar-haveli-and-daman-and-diu', name: 'Dadra and Nagar Haveli and Daman and Diu', abbreviation: 'DN', region: 'West India', description: 'Browse public support for residents of Dadra and Nagar Haveli and Daman and Diu.', accent: '#a16a59', kind: 'ut' },
  { id: 'delhi', route: '/state/delhi', name: 'Delhi', abbreviation: 'DL', region: 'North India', description: 'Explore local programmes and central schemes available to Delhi residents.', accent: '#5d7d9d', kind: 'ut' },
  { id: 'jammu-and-kashmir', route: '/state/jammu-and-kashmir', name: 'Jammu and Kashmir', abbreviation: 'JK', region: 'North India', description: 'Find public benefit schemes and guidance for people across Jammu and Kashmir.', accent: '#65856b', kind: 'ut' },
  { id: 'ladakh', route: '/state/ladakh', name: 'Ladakh', abbreviation: 'LA', region: 'North India', description: 'Browse central and local support relevant to Ladakh residents.', accent: '#aa7950', kind: 'ut' },
  { id: 'lakshadweep', route: '/state/lakshadweep', name: 'Lakshadweep', abbreviation: 'LD', region: 'Island Territories', description: 'Explore public schemes and local guidance for people across Lakshadweep.', accent: '#3c8b91', kind: 'ut' },
  { id: 'puducherry', route: '/state/puducherry', name: 'Puducherry', abbreviation: 'PY', region: 'South India', description: 'Find local support and central schemes available to Puducherry residents.', accent: '#9a6d82', kind: 'ut' },
];

const STATE_IDS: ReadonlySet<string> = new Set(STATES.map(({ id }) => id));

export function isStateId(value: unknown): value is StateId {
  return typeof value === 'string' && STATE_IDS.has(value);
}

export const STATE_GROUPS = {
  states: STATES.filter((state) => state.kind === 'state'),
  uts: STATES.filter((state) => state.kind === 'ut'),
};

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
  if (['national', 'india', 'all', 'nationwide', 'central', 'acrossindia'].includes(token)) return 'national';
  return STATES.find((state) => [state.id, state.name, state.abbreviation]
    .some((candidate) => normalizeToken(candidate) === token))?.id;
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
    applicationStatus: scheme.applicationStatus ?? 'unknown',
    officialUrl: scheme.officialUrl ?? null,
    minAge: scheme.minAge ?? null,
    maxAge: scheme.maxAge ?? null,
    minAnnualIncomeInr: scheme.minAnnualIncomeInr ?? null,
    maxAnnualIncomeInr: scheme.maxAnnualIncomeInr ?? null,
    applicationDeadline: scheme.applicationDeadline ?? null,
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
    deadline: rule.deadline ?? null,
    sourceUrl: rule.sourceUrl ?? null,
    createdAt: rule.createdAt ?? PREVIEW_TIMESTAMP,
    updatedAt: rule.updatedAt ?? PREVIEW_TIMESTAMP,
  };
}
