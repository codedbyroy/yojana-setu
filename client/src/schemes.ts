export const states = {
  all: 'All states',
  national: 'Central',
  karnataka: 'Karnataka',
  maharashtra: 'Maharashtra',
  odisha: 'Odisha',
  'tamil-nadu': 'Tamil Nadu',
  'west-bengal': 'West Bengal',
};

export const sectors = {
  all: 'All sectors',
  agriculture: 'Agriculture',
  education: 'Education',
  family: 'Family welfare',
};

export type Scheme = {
  name: string;
  state: Exclude<keyof typeof states, 'all'>;
  sector: Exclude<keyof typeof sectors, 'all'>;
  summary: string;
  url: string;
  applicationUrl?: string;
  applicationNote?: string;
  relatedSource?: { title: string; url: string };
  aliases?: string;
  eligibility?: {
    reviewedOn: string;
    criteria: readonly string[];
  };
};

export const schemes: readonly Scheme[] = [
  {
    name: 'Gruha Lakshmi',
    state: 'karnataka',
    sector: 'family',
    summary: 'Financial support for women who head their households.',
    url: 'https://varthe.karnataka.gov.in/newsdetails/69cb6e1b64391620c8052e7a',
  },
  {
    name: 'Majhi Ladki Bahin Yojana',
    state: 'maharashtra',
    sector: 'family',
    summary: 'Financial assistance for eligible women in Maharashtra.',
    url: 'https://ladakibahin.maharashtra.gov.in/dashboard',
    applicationNote: 'If your annual household income is exactly ₹2.5 lakh, confirm with the scheme office. The dashboard includes that amount, while the documents page uses both “less than” and “up to”.',
    relatedSource: { title: 'Maharashtra required documents', url: 'https://ladakibahin.maharashtra.gov.in/required_documents' },
  },
  {
    name: 'CM KISAN',
    aliases: 'सीएम किसान किसान खेती',
    state: 'odisha',
    sector: 'agriculture',
    summary: 'Support for small and marginal farmers and landless agricultural households in Odisha.',
    url: 'https://cmkisan.odisha.gov.in/',
  },
  {
    name: 'Pudhumai Penn',
    state: 'tamil-nadu',
    sector: 'education',
    summary: 'Financial support for eligible students pursuing higher education.',
    url: 'https://dte.tn.gov.in/pudhumai-penn-schemes',
  },
  {
    name: 'Kanyashree Prakalpa',
    state: 'west-bengal',
    sector: 'education',
    summary: 'Scholarships and grants that help girls stay in education.',
    url: 'https://kanyashree.wb.gov.in/',
  },
  {
    name: 'PM-KISAN',
    aliases: 'पीएम किसान किसान खेती',
    state: 'national',
    sector: 'agriculture',
    summary: 'Income support for eligible farming families.',
    url: 'https://www.pmkisan.gov.in/',
    applicationUrl: 'https://www.pmkisan.gov.in/RegistrationFormupdated.aspx',
  },
  {
    name: 'National Scholarship for Post Graduate Studies',
    state: 'national',
    sector: 'education',
    summary: 'Scholarship listed on the National Scholarship Portal for eligible postgraduate students.',
    url: 'https://scholarships.gov.in/All-Scholarships',
  },
  {
    name: 'Pradhan Mantri Ujjwala Yojana',
    state: 'national',
    sector: 'family',
    summary: 'LPG connections for eligible households.',
    url: 'https://pmuy.gov.in/ujjwala2.html',
    applicationUrl: 'https://pmuy.gov.in/ujjwala2.html',
    aliases: 'PMUY Ujjwala cooking gas उज्ज्वला रसोई गैस एलपीजी',
    eligibility: {
      reviewedOn: '2026-12-11',
      criteria: [
        'Is the applicant a woman aged 18 or older?',
        'Is the household free of any existing LPG connection from an oil marketing company?',
        'Can the applicant declare that her household meets the official deprivation declaration?',
      ],
    },
  },
];

export function schemeSearchText(scheme: Scheme): string {
  return `${scheme.name} ${scheme.summary} ${states[scheme.state]} ${sectors[scheme.sector]} ${scheme.aliases ?? ''}`
    .normalize('NFC').toLowerCase();
}

export function searchCatalog(query: string): Scheme[] {
  const terms = query.normalize('NFC').toLowerCase().trim().split(/\s+/);
  return schemes.filter((scheme) => terms.every((term) => schemeSearchText(scheme).includes(term)));
}

export type Answer = 'yes' | 'no' | 'unsure';

export function checkCriteria(
  eligibility: Scheme['eligibility'],
  answers: readonly Answer[],
  today = Date.now(),
): 'unverified' | 'incomplete' | 'criterion-not-met' | 'criteria-met' {
  if (!eligibility?.criteria.length || new Set(eligibility.criteria).size !== eligibility.criteria.length) {
    return 'unverified';
  }
  const reviewed = Date.parse(eligibility.reviewedOn);
  const age = today - reviewed;
  if (!Number.isFinite(age) || age < 0 || age > 90 * 86_400_000) return 'unverified';
  if (answers.length !== eligibility.criteria.length) return 'incomplete';
  if (answers.includes('no')) return 'criterion-not-met';
  return answers.every((answer) => answer === 'yes') ? 'criteria-met' : 'incomplete';
}
