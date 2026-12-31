import type { Gender, Occupation, TargetGroup } from '../types';

/**
 * Second-language labels (Hindi) shown under every primary English label.
 * The audience for this app is largely rural and older, so the English-only
 * interface from the first build was doing too much work on its own.
 */
export const STATE_LOCAL_NAME: Record<string, string> = {
  national: 'पूरा भारत',
  up: 'उत्तर प्रदेश',
  mp: 'मध्य प्रदेश',
  bihar: 'बिहार',
  rajasthan: 'राजस्थान',
  maharashtra: 'महाराष्ट्र',
  'andhra-pradesh': 'आंध्र प्रदेश',
  'arunachal-pradesh': 'अरुणाचल प्रदेश',
  assam: 'असम',
  chhattisgarh: 'छत्तीसगढ़',
  goa: 'गोवा',
  gujarat: 'गुजरात',
  haryana: 'हरियाणा',
  'himachal-pradesh': 'हिमाचल प्रदेश',
  jharkhand: 'झारखंड',
  karnataka: 'कर्नाटक',
  kerala: 'केरल',
  manipur: 'मणिपुर',
  meghalaya: 'मेघालय',
  mizoram: 'मिज़ोरम',
  nagaland: 'नागालैंड',
  odisha: 'ओडिशा',
  punjab: 'पंजाब',
  sikkim: 'सिक्किम',
  'tamil-nadu': 'तमिलनाडु',
  telangana: 'तेलंगाना',
  tripura: 'त्रिपुरा',
  uttarakhand: 'उत्तराखंड',
  'west-bengal': 'पश्चिम बंगाल',
  'andaman-and-nicobar-islands': 'अंडमान और निकोबार',
  chandigarh: 'चंडीगढ़',
  'dadra-and-nagar-haveli-and-daman-and-diu': 'दादरा नगर हवेली और दमन-दीव',
  delhi: 'दिल्ली',
  'jammu-and-kashmir': 'जम्मू और कश्मीर',
  ladakh: 'लद्दाख',
  lakshadweep: 'लक्षद्वीप',
  puducherry: 'पुदुचेरी',
};

export const REGION_LOCAL_NAME: Record<string, string> = {
  'North India': 'उत्तर भारत',
  'Central India': 'मध्य भारत',
  'East India': 'पूर्वी भारत',
  'North-east India': 'पूर्वोत्तर भारत',
  'South India': 'दक्षिण भारत',
  'West India': 'पश्चिमी भारत',
  'Union Territories': 'केंद्र शासित प्रदेश',
};

export const GROUP_LOCAL_NAME: Record<TargetGroup, string> = {
  farmers: 'किसान',
  families: 'परिवार',
  students: 'विद्यार्थी',
  women: 'महिलाएँ',
  seniors: 'वरिष्ठ नागरिक',
};

/**
 * Oblique plural forms used when a group is followed by " के लिए" ("for …").
 * The nominative forms in GROUP_LOCAL_NAME are correct on their own, but Hindi
 * requires the oblique plural before " के लिए": महिलाएँ→महिलाओं,
 * विद्यार्थी→विद्यार्थियों, किसान→किसानों.
 */
export const GROUP_LOCAL_FOR_LETTER: Record<TargetGroup, string> = {
  farmers: 'किसानों',
  families: 'परिवार',
  students: 'विद्यार्थियों',
  women: 'महिलाओं',
  seniors: 'वरिष्ठ नागरिकों',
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
