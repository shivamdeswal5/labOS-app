import type { RangeBadgeLabel } from '@/lib/range-checker';

export type PatientLanguage = 'en' | 'hi';

export const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
] as const;

interface PatientTexts {
  locale: string;
  speakToday: string;
  outsideTitle: (count: number) => string;
  outsideHint: string;
  allNormal: string;
  ready: string;
  readyHint: string;
  outside: string;
  normal: (count: number) => string;
  notCompared: string;
  otherLab: string;
  doneBy: (lab: string) => string;
  usual: string;
  range: { between: string; atLeast: string; atMost: string };
  units: Record<'yrs' | 'months' | 'days' | 'day', string>;
  words: Record<RangeBadgeLabel, string>;
  show: string;
  hide: string;
  note: string;
  signedBy: string;
  care: string;
  call: string;
  pdf: string;
  downloading: string;
  notDownloaded: string;
}

/**
 * Every sentence a patient reads. They only repeat what the signed report says and never name an illness.
 * Before real use a doctor must approve them all, and a Hindi speaker the Hindi (backlog B-085).
 */
export const TEXTS: Record<PatientLanguage, PatientTexts> = {
  en: {
    locale: 'en-IN',
    speakToday: 'Please speak to a doctor today',
    outsideTitle: (count) => (count === 1 ? '1 result is outside normal' : `${count} results are outside normal`),
    outsideHint: 'Show this report to your doctor.',
    allNormal: 'All your results are normal',
    ready: 'Your report is ready',
    readyHint: 'Some results have no normal range to compare with. Your doctor can explain them.',
    outside: 'Outside normal',
    normal: (count) => (count === 1 ? '1 normal result' : `${count} normal results`),
    notCompared: 'Without a normal range',
    otherLab: 'Tests done by another lab',
    doneBy: (lab) => `Done by ${lab}`,
    usual: 'Normal is',
    range: { between: '$1 to $2', atLeast: '$1 or more', atMost: 'up to $1' },
    units: { yrs: 'years', months: 'months', days: 'days', day: 'day' },
    words: {
      Normal: 'Normal',
      Low: 'Low',
      High: 'High',
      'Critical low': 'Very low',
      'Critical high': 'Very high',
      'Outside normal': 'Outside normal',
      'Not checked': '',
      Empty: '',
    },
    show: 'Show',
    hide: 'Hide',
    note: 'Note from the lab',
    signedBy: 'Checked and signed by',
    care: 'Only a doctor can tell you what these results mean for you. Anyone with this link can see this report, so share it with care.',
    call: 'Call the lab',
    pdf: 'Full report, PDF',
    downloading: 'Downloading…',
    notDownloaded: 'The PDF was not downloaded.',
  },
  hi: {
    locale: 'hi-IN',
    speakToday: 'कृपया आज ही डॉक्टर से बात करें',
    outsideTitle: (count) => (count === 1 ? '1 परिणाम सामान्य से बाहर है' : `${count} परिणाम सामान्य से बाहर हैं`),
    outsideHint: 'यह रिपोर्ट अपने डॉक्टर को दिखाएँ।',
    allNormal: 'आपके सभी परिणाम सामान्य हैं',
    ready: 'आपकी रिपोर्ट तैयार है',
    readyHint: 'कुछ परिणामों की तुलना के लिए सामान्य सीमा नहीं है। आपके डॉक्टर उन्हें समझा सकते हैं।',
    outside: 'सामान्य से बाहर',
    normal: (count) => `${count} सामान्य परिणाम`,
    notCompared: 'जिनकी सामान्य सीमा नहीं है',
    otherLab: 'दूसरी लैब में हुई जाँच',
    doneBy: (lab) => `लैब: ${lab}`,
    usual: 'सामान्य:',
    range: { between: '$1 से $2', atLeast: '$1 या ज़्यादा', atMost: '$1 तक' },
    units: { yrs: 'वर्ष', months: 'महीने', days: 'दिन', day: 'दिन' },
    words: {
      Normal: 'सामान्य',
      Low: 'कम',
      High: 'ज़्यादा',
      'Critical low': 'बहुत कम',
      'Critical high': 'बहुत ज़्यादा',
      'Outside normal': 'सामान्य से बाहर',
      'Not checked': '',
      Empty: '',
    },
    show: 'देखें',
    hide: 'छिपाएँ',
    note: 'लैब की टिप्पणी',
    signedBy: 'जाँचकर हस्ताक्षर किए:',
    care: 'इन परिणामों का मतलब केवल डॉक्टर बता सकते हैं। यह लिंक जिसके पास है वह रिपोर्ट देख सकता है, इसलिए सोचकर भेजें।',
    call: 'लैब को फ़ोन',
    pdf: 'पूरी रिपोर्ट, PDF',
    downloading: 'डाउनलोड हो रहा है…',
    notDownloaded: 'PDF डाउनलोड नहीं हुई।',
  },
};
