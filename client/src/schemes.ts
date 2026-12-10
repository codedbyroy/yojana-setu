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

type Scheme = {
  name: string;
  state: Exclude<keyof typeof states, 'all'>;
  sector: Exclude<keyof typeof sectors, 'all'>;
  summary: string;
  url: string;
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
  },
  {
    name: 'CM KISAN',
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
    state: 'national',
    sector: 'agriculture',
    summary: 'Income support for eligible farming families.',
    url: 'https://www.pmkisan.gov.in/',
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
    url: 'https://www.pmuy.gov.in/',
  },
];
