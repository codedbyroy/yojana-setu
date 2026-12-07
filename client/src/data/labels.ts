import type { Gender, Occupation, TargetGroup } from '../types';

/**
 * Second-language labels (Hindi) shown under every primary English label.
 * The audience for this app is largely rural and older, so the English-only
 * interface from the first build was doing too much work on its own.
 */
export const STATE_LOCAL_NAME: Record<string, string> = {
  national: 'पूरा भारत',
  up: 'उत्तर प्रदेश',
  bihar: 'बिहार',
  maharashtra: 'महाराष्ट्र',
  rajasthan: 'राजस्थान',
  mp: 'मध्य प्रदेश',
};

export const GROUP_LOCAL_NAME: Record<TargetGroup, string> = {
  farmers: 'किसान',
  families: 'परिवार',
  students: 'विद्यार्थी',
  women: 'महिलाएँ',
  seniors: 'वरिष्ठ नागरिक',
};

export const OCCUPATION_LOCAL_NAME: Record<Occupation, string> = {
  farmer: 'किसान',
  student: 'विद्यार्थी',
  salaried: 'नौकरीपेशा',
  'self-employed': 'स्व-रोज़गार',
  homemaker: 'गृहिणी',
  retired: 'सेवानिवृत्त',
  other: 'अन्य',
};

export const GENDER_LOCAL_NAME: Record<Gender, string> = {
  female: 'महिला',
  male: 'पुरुष',
  other: 'अन्य',
};

export function localStateName(id: string | undefined): string {
  if (!id) return '';
  return STATE_LOCAL_NAME[id] ?? '';
}

export function localGroupName(id: TargetGroup | undefined): string {
  if (!id) return '';
  return GROUP_LOCAL_NAME[id] ?? '';
}
