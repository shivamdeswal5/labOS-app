export const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'hi', label: 'हिन्दी' },
] as const;

export const TEXTS = {
  en: {
    title: 'Your report in simple words',
    tested: 'Results',
    inRange: 'In the usual range',
    outOfRange: 'To discuss with your doctor',
    whatItIs: 'What it is: ',
    tip: 'Good to know: ',
    talkToDoctor: 'Talk to your doctor',
    send: 'Send the report on WhatsApp',
    status: { IN_RANGE: 'In range', OUT_OF_RANGE: 'Outside the range', NOT_COMPARED: 'No range to compare with' },
    disclaimer:
      'A computer wrote these explanations to help you understand your report. They can contain mistakes and are not a diagnosis, medical advice or a treatment plan. Always ask a registered doctor before you decide anything about your health.',
  },
  hi: {
    title: 'आपकी रिपोर्ट, सरल शब्दों में',
    tested: 'कुल परिणाम',
    inRange: 'सामान्य सीमा में',
    outOfRange: 'डॉक्टर से चर्चा करें',
    whatItIs: 'क्या है: ',
    tip: 'जानने योग्य: ',
    talkToDoctor: 'अपने डॉक्टर से बात करें',
    send: 'रिपोर्ट व्हाट्सएप पर भेजें',
    status: { IN_RANGE: 'सीमा में', OUT_OF_RANGE: 'सीमा से बाहर', NOT_COMPARED: 'तुलना के लिए सीमा नहीं' },
    disclaimer:
      'यह सरल सारांश केवल जानकारी के लिए कंप्यूटर द्वारा तैयार किया गया है और इसमें गलतियाँ हो सकती हैं। यह कोई चिकित्सा निदान या नुस्खा नहीं है। कृपया किसी भी स्वास्थ्य निर्णय या उपचार से पहले अपने पंजीकृत चिकित्सक से परामर्श करें।',
  },
} as const;
