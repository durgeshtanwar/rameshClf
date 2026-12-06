export type Lang = 'en' | 'hi';

export function resolveLang(url: URL, cookies: { get: (name: string) => { value: string } | undefined }): Lang {
  const param = url.searchParams.get('lang');
  if (param === 'hi' || param === 'en') {
    return param;
  }
  const cookieVal = cookies.get('res_clf_lang')?.value ?? cookies.get('resclf_lang')?.value;
  if (cookieVal === 'hi' || cookieVal === 'en') {
    return cookieVal;
  }
  return 'en';
}

export function pick(lang: Lang, en: string, hi: string): string {
  return lang === 'hi' ? (hi || en) : (en || hi);
}

export const dict = {
  en: {
    brandShort: 'RES CLF',
    nav: {
      home: 'Home',
      about: 'About',
      vision: 'Vision & Mission',
      programme: 'Programme',
      schedule: 'Schedule',
      sessions: 'Sessions',
      workshops: 'Workshops',
      zones: '8 Zones',
      speakers: 'Speakers',
      schools: 'Schools',
      exhibition: 'Exhibition',
      gallery: 'Gallery',
      news: 'News',
      contact: 'Contact',
      register: 'Register',
      status: 'Status & QR Pass',
    },
    badges: {
      proposedTarget: 'Proposed Target',
      demoData: 'DEMO DATA',
      phase2Soon: 'Phase 2 Preview',
      allClasses: 'All Classes (VI–XII)',
    },
    hero: {
      eyebrow: 'Bikaner Inter-School Literary Gathering',
      ctaPrimary: 'Register School / Student',
      ctaSecondary: 'Explore 3-Day Schedule',
      datesLabel: 'Festival Dates',
      venueLabel: 'Host Campus',
      targetsLabel: 'Scale Targets (Proposed)',
      schoolsTargetUnit: 'Schools (Proposed Target)',
      studentsTargetUnit: 'Students (Proposed Target)',
      sessionsUnit: 'Literary Sessions',
      workshopsUnit: 'Creative Workshops',
      zonesUnit: 'Festival Zones',
    },
    sections: {
      introTitle: 'A Celebration of Stories, Dialogue & Young Creators',
      introBody:
        'Hosted by Ramesh English Sr. Sec. School in Antyodaya Nagar, Bikaner, RES CLF brings together students from Classes VI to XII for three days of literary sessions, hands-on creative workshops, folk traditions, and campus book culture.',
      arcTitle: 'The 3-Day Literary Arc',
      arcSubtitle: 'Each festival day follows a curated theme across 12 literary sessions and 4 hands-on workshops.',
      day1: 'Day 1 • 25 Dec',
      day2: 'Day 2 • 26 Dec',
      day3: 'Day 3 • 27 Dec',
      featuredSpeakersTitle: 'Speakers, Storytellers & Mentors',
      featuredWorkshopsTitle: 'Creative Workshops (Capacity-Capped)',
      zonesTitle: 'Explore the 8 Festival Zones',
      zonesSubtitle: 'Eight themed campus spaces anchored in Rajasthani & Indian literary culture.',
      schoolsTitle: 'Participating Schools',
      schoolsSubtitle: 'Approved schools registered for the festival (student PII is never publicly listed).',
      ctaBandTitle: 'Ready to Join RES CLF 2026?',
      ctaBandBody:
        'School delegations and individual student registrations open in Phase 2. Preview the registration flow or check demo pass status below.',
      viewAll: 'View All',
      seatsRemaining: 'seats remaining',
      of: 'of',
      capLabel: 'Seat Cap',
    },
    filters: {
      allDays: 'All 3 Days',
      allVenues: 'All Venues',
      allZones: 'All 8 Zones',
      allLanguages: 'All Languages',
      allBrackets: 'All Class Bands',
      reset: 'Reset Filters',
      showing: 'Showing',
      items: 'items',
    },
    register: {
      schoolTitle: 'School Registration (Phase 2 Preview)',
      studentTitle: 'Student Registration (Phase 2 Preview)',
      statusTitle: 'Registration Status & QR Entry Pass',
      phaseNotice:
        'Phase 1 Public Preview: Live form submission, atomic sequential ID generation (RESCLF26-SCH-XXXX / RESCLF26-STU-XXXXXX), and seat allocation transactions activate in Phase 2.',
      classSumRule: 'Class-Sum Validation Rule: VI–VIII + IX–X + XI–XII must equal Total Students.',
      submitPreview: 'Submit (Opens in Phase 2)',
      lookupPlaceholder: 'Enter Demo ID: RESCLF26-STU-000001',
      lookupButton: 'Check Demo Status',
    },
    footer: {
      hostTitle: 'Host Institution',
      quickLinks: 'Festival Links',
      participation: 'Participation',
      properNameNote: 'Proper names of schools, speakers, and students are never auto-translated.',
      builtWith: 'Built on Tectrom Site Factory (Astro 7.4 + Tailwind v4 + EmDash + Cloudflare)',
    },
  },
  hi: {
    brandShort: 'आरईएस सीएलएफ',
    nav: {
      home: 'होम',
      about: 'परिचय',
      vision: 'दृष्टि व लक्ष्य',
      programme: 'कार्यक्रम',
      schedule: 'समय-सारणी',
      sessions: 'साहित्यिक सत्र',
      workshops: 'कार्यशालाएँ',
      zones: '8 उत्सव क्षेत्र',
      speakers: 'वक्ता एवं लेखक',
      schools: 'विद्यालय',
      exhibition: 'प्रदर्शनी व मेला',
      gallery: 'गैलरी',
      news: 'समाचार',
      contact: 'संपर्क',
      register: 'पंजीकरण',
      status: 'स्थिति व QR पास',
    },
    badges: {
      proposedTarget: 'प्रस्तावित लक्ष्य',
      demoData: 'DEMO DATA',
      phase2Soon: 'चरण 2 पूर्वावलोकन',
      allClasses: 'सभी कक्षाएँ (VI–XII)',
    },
    hero: {
      eyebrow: 'बीकानेर अंतर-विद्यालयी बाल साहित्य महोत्सव',
      ctaPrimary: 'विद्यालय / छात्र पंजीकरण',
      ctaSecondary: '3-दिवसीय समय-सारणी देखें',
      datesLabel: 'महोत्सव तिथियाँ',
      venueLabel: 'आयोजन स्थल',
      targetsLabel: 'प्रस्तावित लक्ष्य',
      schoolsTargetUnit: 'विद्यालय (प्रस्तावित लक्ष्य)',
      studentsTargetUnit: 'छात्र (प्रस्तावित लक्ष्य)',
      sessionsUnit: 'साहित्यिक सत्र',
      workshopsUnit: 'सृजनात्मक कार्यशालाएँ',
      zonesUnit: 'उत्सव क्षेत्र',
    },
    sections: {
      introTitle: 'कहानियों, संवाद और नन्हे रचनाकारों का महाकुंभ',
      introBody:
        'रमेश इंग्लिश सीनियर सेकेंडरी स्कूल, अंत्योदय नगर, बीकानेर द्वारा आयोजित आरईएस सीएलएफ में कक्षा VI से XII के विद्यार्थी तीन दिनों तक साहित्यिक सत्रों, सृजनात्मक कार्यशालाओं, लोक परंपराओं और पुस्तक संस्कृति से जुड़ते हैं।',
      arcTitle: 'तीन दिवसीय साहित्यिक यात्रा',
      arcSubtitle: 'प्रत्येक दिन एक विशेष थीम के अंतर्गत 12 साहित्यिक सत्र और 4 सृजनात्मक कार्यशालाएँ आयोजित होंगी।',
      day1: 'दिन 1 • 25 दिसम्बर',
      day2: 'दिन 2 • 26 दिसम्बर',
      day3: 'दिन 3 • 27 दिसम्बर',
      featuredSpeakersTitle: 'वक्ता, कथावाचक एवं मार्गदर्शक',
      featuredWorkshopsTitle: 'सृजनात्मक कार्यशालाएँ (सीमित सीटें)',
      zonesTitle: '8 उत्सव क्षेत्रों की झलक',
      zonesSubtitle: 'राजस्थानी और भारतीय साहित्यिक संस्कृति पर आधारित आठ विषयगत परिसर क्षेत्र।',
      schoolsTitle: 'सहभागी विद्यालय',
      schoolsSubtitle: 'महोत्सव के लिए स्वीकृत विद्यालय (छात्रों की निजी जानकारी सार्वजनिक नहीं की जाती)।',
      ctaBandTitle: 'क्या आप आरईएस सीएलएफ 2026 से जुड़ने के लिए तैयार हैं?',
      ctaBandBody:
        'विद्यालय और छात्र पंजीकरण चरण 2 में प्रारंभ होंगे। नीचे पंजीकरण प्रक्रिया या डेमो क्यूआर पास की स्थिति देखें।',
      viewAll: 'सभी देखें',
      seatsRemaining: 'सीटें शेष',
      of: 'में से',
      capLabel: 'सीट क्षमता',
    },
    filters: {
      allDays: 'सभी 3 दिन',
      allVenues: 'सभी मंच',
      allZones: 'सभी 8 क्षेत्र',
      allLanguages: 'सभी भाषाएँ',
      allBrackets: 'सभी कक्षा वर्ग',
      reset: 'फ़िल्टर रीसेट करें',
      showing: 'दिखा रहे हैं',
      items: 'प्रविष्टियाँ',
    },
    register: {
      schoolTitle: 'विद्यालय पंजीकरण (चरण 2 पूर्वावलोकन)',
      studentTitle: 'छात्र पंजीकरण (चरण 2 पूर्वावलोकन)',
      statusTitle: 'पंजीकरण स्थिति एवं QR प्रवेश पास',
      phaseNotice:
        'चरण 1 सार्वजनिक पूर्वावलोकन: लाइव फ़ॉर्म सबमिशन, क्रमिक आईडी जनरेशन (RESCLF26-SCH-XXXX / RESCLF26-STU-XXXXXX) और सीट आवंटन चरण 2 में सक्रिय होंगे।',
      classSumRule: 'कक्षा-योग नियम: VI–VIII + IX–X + XI–XII का योग कुल छात्रों के बराबर होना अनिवार्य है।',
      submitPreview: 'सबमिट करें (चरण 2 में प्रारंभ)',
      lookupPlaceholder: 'डेमो आईडी दर्ज करें: RESCLF26-STU-000001',
      lookupButton: 'डेमो स्थिति जाँचें',
    },
    footer: {
      hostTitle: 'आयोजक संस्थान',
      quickLinks: 'महोत्सव लिंक',
      participation: 'सहभागिता',
      properNameNote: 'विद्यालयों, वक्ताओं और छात्रों के मूल नामों का स्वतः अनुवाद नहीं किया जाता।',
      builtWith: 'Tectrom Site Factory (Astro 7.4 + Tailwind v4 + EmDash + Cloudflare) पर निर्मित',
    },
  },
} as const;

export function t(lang: Lang) {
  return dict[lang];
}
