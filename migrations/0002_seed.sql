-- RES CLF 2026 — Seed Data (Phase 1)
-- Includes festival_settings, 8 zones, 36 sessions, 12 workshops, and clearly badged DEMO DATA

INSERT OR REPLACE INTO festival_settings (
  id, festival_year, id_year_code,
  festival_title_en, festival_title_hi,
  tagline_en, tagline_hi,
  start_date, end_date,
  dates_display_en, dates_display_hi,
  venue_name_en, venue_name_hi,
  venue_address_en, venue_address_hi,
  school_reg_deadline, student_reg_deadline, registration_status,
  target_schools, target_students,
  day1_theme_en, day1_theme_hi,
  day2_theme_en, day2_theme_hi,
  day3_theme_en, day3_theme_hi,
  contact_email, contact_phone, updated_at
) VALUES (
  'default', 2026, '26',
  'RES Inter-School Children''s Literature Festival 2026',
  'आरईएस अंतर-विद्यालयी बाल साहित्य महोत्सव 2026',
  'Where Young Minds Meet Stories, Ideas & Imagination',
  'जहाँ नन्हे मन कहानियों, विचारों और कल्पना से मिलते हैं',
  '2026-12-25', '2026-12-27',
  '25–27 December 2026', '25–27 दिसम्बर 2026',
  'Ramesh English Sr. Sec. School', 'रमेश इंग्लिश सी. सै. स्कूल',
  'Antyodaya Nagar, Bikaner, Rajasthan', 'अंत्योदय नगर, बीकानेर, राजस्थान',
  '2026-12-10T23:59:59+05:30', '2026-12-15T23:59:59+05:30', 'open',
  30, 400,
  'READ & DISCOVER', 'पठन और अन्वेषण',
  'THINK & IMAGINE', 'चिंतन और कल्पना',
  'CREATE & CELEBRATE', 'सृजन और उत्सव',
  'festival@rameshenglishschool.edu.in', '+91-151-2200000',
  '2026-12-06T00:00:00Z'
);

-- 8 Festival Zones (Z1–Z8)
INSERT OR REPLACE INTO festival_zones (id, zone_code, name_hi, subtitle_en, description_en, description_hi, badge_bg, badge_text, badge_icon, sort_order) VALUES
('z1', 'Z1', 'कथा आँगन', 'Storytelling Courtyard', 'Oral storytelling, Rajasthani folk tales, puppetry, and interactive read-aloud circles.', 'मौखिक कथा वाचन, राजस्थानी लोककथाएँ, कठपुतली और संवादात्मक पठन सत्र।', '#FEF3C7', '#92400E', 'book-open', 1),
('z2', 'Z2', 'कल्पना बैठक', 'Imagination Lounge', 'Intimate author meet-and-greets, poetry circles, and quiet reading nooks.', 'लेखकों से संवाद, कविता गोष्ठी और शांत पठन कोना।', '#E0E7FF', '#1E3A8A', 'feather', 2),
('z3', 'Z3', 'विचार चौपाल', 'Ideas & Debate Forum', 'Youth debates, panel dialogues, campus journalism, and critical media literacy.', 'युवा वाद-विवाद, पैनल संवाद, विद्यालय पत्रकारिता और तार्किक चिंतन।', '#FCE7F3', '#9D174D', 'message-circle', 3),
('z4', 'Z4', 'रचना प्रयोगशाला', 'Writing & Craft Lab', 'Hands-on illustration, zine-making, Devanagari calligraphy, and storyboarding.', 'चित्रांकन, ज़ीन निर्माण, देवनागरी सुलेख और स्टोरीबोर्डिंग कार्यशालाएँ।', '#DCFCE7', '#166534', 'pen-tool', 4),
('z5', 'Z5', 'खेल चौपाल', 'Literary Games Arena', 'Inter-school literary quizzes, word puzzles, treasure hunts, and board games.', 'अंतर-विद्यालयी साहित्य प्रश्नोत्तरी, शब्द पहेलियाँ और रचनात्मक खेल।', '#FFEDD5', '#9A3412', 'puzzle', 5),
('z6', 'Z6', 'पुस्तक नगरी', 'Book Fair & Publishers Pavilion', 'Curated children''s book stalls, Hindi & English publishers, and book signings.', 'बाल साहित्य पुस्तक मेला, हिंदी व अंग्रेजी प्रकाशन स्टॉल और पुस्तक हस्ताक्षर।', '#F3E8FF', '#6B21A8', 'library', 6),
('z7', 'Z7', 'रंगमंच', 'Theatre & Performance Stage', 'Plenary keynotes, dramatic adaptations, Kavi Sammelan, and awards ceremony.', 'मुख्य उद्घाटन व समापन सत्र, नाट्य मंचन और बाल कवि सम्मेलन।', '#FEE2E2', '#991B1B', 'theater', 7),
('z8', 'Z8', 'नन्हे उद्यमी बाजार', 'Young Entrepreneurs Bazaar', 'Student-run book stalls, handmade bookmarks, zines, and creative micro-ventures.', 'छात्रों द्वारा संचालित पुस्तक व हस्तशिल्प स्टॉल और रचनात्मक उद्यम।', '#CCFBF1', '#115E59', 'store', 8);

-- Demo Speakers (Clearly Marked is_demo = 1)
INSERT OR REPLACE INTO speakers (id, slug, name_en, name_hi, role_en, role_hi, bio_en, bio_hi, featured, is_demo, sort_order) VALUES
('spk-1', 'dr-kavita-sharma', 'Dr. Kavita Sharma', 'डॉ. कविता शर्मा', 'Children''s Author & Educator', 'बाल साहित्यकार एवं शिक्षाविद', 'Writes bilingual stories rooted in desert ecology and folk memory for middle-school readers.', 'मध्य विद्यालय के पाठकों के लिए मरुस्थलीय परिवेश और लोक स्मृतियों पर आधारित द्विभाषी कहानियाँ लिखती हैं।', 1, 1, 1),
('spk-2', 'raghav-bhatia', 'Raghav Bhatia', 'राघव भाटिया', 'Storyteller & Theatre Director', 'कथावाचक एवं रंगमंच निर्देशक', 'Conducts voice, puppetry, and dramatic reading workshops across Rajasthan schools.', 'राजस्थान के विद्यालयों में नाटकीय पठन, कठपुतली और संवाद कला की कार्यशालाएँ संचालित करते हैं।', 1, 1, 2),
('spk-3', 'meera-joshi', 'Meera Joshi', 'मीरा जोशी', 'Book Illustrator & Zine Maker', 'पुस्तक चित्रकार एवं ज़ीन रचनाकार', 'Specializes in hand-drawn character design, comic strips, and DIY student publications.', 'चरित्र चित्रांकन, कॉमिक स्ट्रिप्स और छात्र प्रकाशनों की विशेषज्ञ हैं।', 1, 1, 3),
('spk-4', 'anirudh-pareek', 'Anirudh Pareek', 'अनिरुद्ध पारीक', 'Poet & Quizmaster', 'कवि एवं प्रश्नोत्तरी संचालक', 'Mentors young poets in rhythm, Hindi chhand, and inter-school literary quizzes.', 'युवा कवियों को लय, छंद और साहित्यिक प्रश्नोत्तरी के लिए मार्गदर्शन देते हैं।', 1, 1, 4),
('spk-5', 'sunita-verma', 'Sunita Verma', 'सुनीता वर्मा', 'Journalist & Media Literacy Mentor', 'पत्रकार एवं मीडिया साक्षरता प्रशिक्षक', 'Guides high-school editorial boards on fact-checking, interviewing, and campus reporting.', 'उच्च माध्यमिक छात्र संपादकों को तथ्य-जाँच और विद्यालय पत्रकारिता का प्रशिक्षण देती हैं।', 0, 1, 5),
('spk-6', 'devendra-rathore', 'Devendra Rathore', 'देवेंद्र राठौड़', 'Folklorist & Historian', 'लोक साहित्यकार एवं इतिहासकार', 'Documents oral traditions of Bikaner and the Thar region for young readers.', 'बीकानेर और थार क्षेत्र की मौखिक लोक परंपराओं का संकलन एवं लेखन करते हैं।', 0, 1, 6);

-- 36 Literary Sessions (12/day x 3 Parallel Venues: V1, V2, V3)
-- Day 1 (25 Dec 2026) — Theme: READ & DISCOVER
INSERT OR REPLACE INTO sessions (id, session_code, title_en, title_hi, description_en, description_hi, day_number, time_slot, venue_code, venue_name_en, venue_name_hi, zone_code, speaker_id, target_group, session_language, festival_year) VALUES
('s101', 'S1.01', 'Inaugural Keynote: Why Stories Matter', 'उद्घाटन सत्र: कहानियों की दुनिया', 'Opening plenary celebrating how stories build empathy and curiosity.', 'सहानुभूति और जिज्ञासा जगाने में कहानियों की भूमिका पर उद्घाटन सत्र।', 1, '09:30–10:30', 'V1', 'Main Auditorium', 'मुख्य मंच', 'Z7', 'spk-1', 'All', 'Bilingual', 2026),
('s102', 'S1.02', 'Folk Tales of Thar & Bikaner', 'थार और बीकानेर की लोककथाएँ', 'Interactive session exploring regional desert fables and oral wisdom.', 'थार मरुस्थल की लोककथाओं और मौखिक परंपरा पर संवादात्मक सत्र।', 1, '09:30–10:30', 'V2', 'Literary Pavilion', 'साहित्य मंडप', 'Z1', 'spk-6', 'VI-VIII', 'Hindi', 2026),
('s103', 'S1.03', 'Reading in the Digital Age', 'डिजिटल युग में पठन संस्कृति', 'Balancing deep reading habits with modern digital media.', 'आधुनिक डिजिटल माध्यमों के बीच गहन पठन की आदत कैसे विकसित करें।', 1, '09:30–10:30', 'V3', 'Dialogue Hall', 'संवाद कक्ष', 'Z3', 'spk-5', 'IX-XII', 'English', 2026),
('s104', 'S1.04', 'Meet the Author: Writing for Young Minds', 'लेखक से मिलिए: बाल साहित्य लेखन', 'Behind the scenes of crafting relatable young characters.', 'युवा पाठकों के लिए रोचक पात्र रचने की कला पर लेखक से संवाद।', 1, '11:00–12:00', 'V1', 'Main Auditorium', 'मुख्य मंच', 'Z2', 'spk-1', 'VI-VIII', 'Bilingual', 2026),
('s105', 'S1.05', 'Poetry Rhythm & Rhyme', 'कविता का लय और छंद', 'Discovering musicality and imagery in Hindi and English verse.', 'हिंदी और अंग्रेजी कविता में लय, तुक और बिंब की समझ।', 1, '11:00–12:00', 'V2', 'Literary Pavilion', 'साहित्य मंडप', 'Z2', 'spk-4', 'VI-X', 'Bilingual', 2026),
('s106', 'S1.06', 'Youth Debate: Print Books vs E-Books', 'संवाद: मुद्रित पुस्तकें बनाम ई-बुक', 'Structured inter-school student debate on the future of reading.', 'पठन के भविष्य पर छात्रों का संवादात्मक वाद-विवाद।', 1, '11:00–12:00', 'V3', 'Dialogue Hall', 'संवाद कक्ष', 'Z3', 'spk-5', 'IX-XII', 'English', 2026),
('s107', 'S1.07', 'Dramatic Storytelling & Voice', 'नाटकीय कथा वाचन', 'Bringing stories alive with voice modulation and expression.', 'आवाज़ के उतार-चढ़ाव और भाव-भंगिमा से कहानी को जीवंत बनाना।', 1, '13:30–14:30', 'V1', 'Main Auditorium', 'मुख्य मंच', 'Z7', 'spk-2', 'VI-VIII', 'Bilingual', 2026),
('s108', 'S1.08', 'Mystery & Detective Fiction for Teens', 'किशोर जासूसी कथाएँ', 'How clues, suspense, and logic power classic teen mysteries.', 'रहस्य, सुराग और तर्क से रोमांचक जासूसी कथा कैसे बनती है।', 1, '13:30–14:30', 'V2', 'Literary Pavilion', 'साहित्य मंडप', 'Z1', 'spk-1', 'VI-X', 'English', 2026),
('s109', 'S1.09', 'Journalism & Campus Reporting', 'विद्यालय पत्रकारिता के सूत्र', 'Practical guide to running a school newsletter or magazine.', 'विद्यालय पत्रिका और समाचार लेखन के व्यावहारिक सूत्र।', 1, '13:30–14:30', 'V3', 'Dialogue Hall', 'संवाद कक्ष', 'Z3', 'spk-5', 'IX-XII', 'Bilingual', 2026),
('s110', 'S1.10', 'Illustrated Worlds: Picture Books & Comics', 'चित्रकथा और कॉमिक्स की कला', 'Visual storytelling where art and words work together.', 'जहाँ चित्र और शब्द मिलकर एक नया संसार रचते हैं।', 1, '15:00–16:00', 'V1', 'Main Auditorium', 'मुख्य मंच', 'Z4', 'spk-3', 'All', 'Bilingual', 2026),
('s111', 'S1.11', 'Hindi Kahani Manch', 'हिंदी कहानी मंच', 'Celebrated Hindi short stories for young readers.', 'युवा पाठकों के लिए चुनिंदा हिंदी कहानियों का वाचन।', 1, '15:00–16:00', 'V2', 'Literary Pavilion', 'साहित्य मंडप', 'Z1', 'spk-4', 'VI-X', 'Hindi', 2026),
('s112', 'S1.12', 'Open Mic: Young Voices Day 1', 'खुला मंच: नन्हे रचनाकार (दिन 1)', 'Student delegates share original poems and 3-minute stories.', 'छात्र प्रतिनिधि अपनी मौलिक कविताएँ और लघुकथाएँ प्रस्तुत करते हैं।', 1, '15:00–16:00', 'V3', 'Dialogue Hall', 'संवाद कक्ष', 'Z2', 'spk-2', 'All', 'Bilingual', 2026);

-- Day 2 (26 Dec 2026) — Theme: THINK & IMAGINE
INSERT OR REPLACE INTO sessions (id, session_code, title_en, title_hi, description_en, description_hi, day_number, time_slot, venue_code, venue_name_en, venue_name_hi, zone_code, speaker_id, target_group, session_language, festival_year) VALUES
('s201', 'S2.01', 'Building Imaginary Worlds', 'काल्पनिक संसार का निर्माण', 'World-building rules for fantasy, sci-fi, and speculative fiction.', 'फंतासी और विज्ञान कथा के लिए विश्वसनीय काल्पनिक संसार की रचना।', 2, '09:30–10:30', 'V1', 'Main Auditorium', 'मुख्य मंच', 'Z2', 'spk-1', 'All', 'English', 2026),
('s202', 'S2.02', 'Panchatantra & Moral Fables Reimagined', 'पंचतंत्र की आधुनिक व्याख्या', 'Retelling timeless Indian fables for today''s classrooms.', 'आज के संदर्भ में पंचतंत्र की कहानियों की नई व्याख्या।', 2, '09:30–10:30', 'V2', 'Literary Pavilion', 'साहित्य मंडप', 'Z1', 'spk-6', 'VI-VIII', 'Hindi', 2026),
('s203', 'S2.03', 'History Through Historical Fiction', 'ऐतिहासिक कथाओं से इतिहास बोध', 'How novels bring heritage, architecture, and past eras to life.', 'ऐतिहासिक उपन्यासों के माध्यम से विरासत और इतिहास की समझ।', 2, '09:30–10:30', 'V3', 'Dialogue Hall', 'संवाद कक्ष', 'Z3', 'spk-6', 'IX-XII', 'Bilingual', 2026),
('s204', 'S2.04', 'Science Fiction & Future India', 'विज्ञान कथा और भविष्य का भारत', 'Imagining space, AI, and sustainability through young sci-fi.', 'अंतरिक्ष, विज्ञान और भविष्य के भारत की परिकल्पना।', 2, '11:00–12:00', 'V1', 'Main Auditorium', 'मुख्य मंच', 'Z7', 'spk-1', 'IX-XII', 'English', 2026),
('s205', 'S2.05', 'Rajasthani & Marwari Oral Traditions', 'राजस्थानी मौखिक परंपरा', 'Songs, proverbs, and folk narratives from western Rajasthan.', 'पश्चिमी राजस्थान के लोकगीत, कहावतें और कथा परंपरा।', 2, '11:00–12:00', 'V2', 'Literary Pavilion', 'साहित्य मंडप', 'Z1', 'spk-6', 'All', 'Hindi', 2026),
('s206', 'S2.06', 'Critical Thinking & Media Literacy', 'तार्किक चिंतन और मीडिया समझ', 'Spotting misinformation and reading news critically.', 'भ्रामक सूचनाओं की पहचान और समाचारों का तार्किक विश्लेषण।', 2, '11:00–12:00', 'V3', 'Dialogue Hall', 'संवाद कक्ष', 'Z3', 'spk-5', 'IX-XII', 'Bilingual', 2026),
('s207', 'S2.07', 'Theatre of Words: Stage Adaptation', 'शब्द से रंगमंच तक', 'Turning a short story into a 10-minute stage script.', 'एक लघुकथा को नाट्य रूपांतरण में बदलने की प्रक्रिया।', 2, '13:30–14:30', 'V1', 'Main Auditorium', 'मुख्य मंच', 'Z7', 'spk-2', 'VI-X', 'Bilingual', 2026),
('s208', 'S2.08', 'Biography & Inspiring Lives', 'जीवनियाँ और प्रेरणादायी व्यक्तित्व', 'What makes a great biography for young readers.', 'प्रेरणादायी जीवनियों के लेखन और पठन का महत्व।', 2, '13:30–14:30', 'V2', 'Literary Pavilion', 'साहित्य मंडप', 'Z2', 'spk-4', 'VI-X', 'Bilingual', 2026),
('s209', 'S2.09', 'Translation & Bilingual Writing', 'अनुवाद और द्विभाषी लेखन', 'Bridging Hindi and English without losing cultural flavor.', 'सांस्कृतिक संवेदना बनाए रखते हुए हिंदी और अंग्रेजी के बीच अनुवाद।', 2, '13:30–14:30', 'V3', 'Dialogue Hall', 'संवाद कक्ष', 'Z3', 'spk-5', 'XI-XII', 'Bilingual', 2026),
('s210', 'S2.10', 'Inter-School Literary Quiz Prelims', 'अंतर-विद्यालयी साहित्य प्रश्नोत्तरी', 'Fast-paced preliminary rounds on books, authors, and mythology.', 'पुस्तकों, लेखकों और साहित्य पर आधारित प्रारंभिक प्रश्नोत्तरी।', 2, '15:00–16:00', 'V1', 'Main Auditorium', 'मुख्य मंच', 'Z5', 'spk-4', 'All', 'Bilingual', 2026),
('s211', 'S2.11', 'Nature & Eco-Literature', 'प्रकृति और पर्यावरण साहित्य', 'Stories of wildlife, conservation, and desert ecosystems.', 'वन्यजीव, संरक्षण और मरुस्थलीय पर्यावरण पर आधारित साहित्य।', 2, '15:00–16:00', 'V2', 'Literary Pavilion', 'साहित्य मंडप', 'Z1', 'spk-1', 'VI-VIII', 'Bilingual', 2026),
('s212', 'S2.12', 'Open Mic: Young Voices Day 2', 'खुला मंच: नन्हे रचनाकार (दिन 2)', 'Second round of student poetry and storytelling performances.', 'छात्रों द्वारा स्वरचित कविता और कथा पाठ का दूसरा सत्र।', 2, '15:00–16:00', 'V3', 'Dialogue Hall', 'संवाद कक्ष', 'Z2', 'spk-2', 'All', 'Bilingual', 2026);

-- Day 3 (27 Dec 2026) — Theme: CREATE & CELEBRATE
INSERT OR REPLACE INTO sessions (id, session_code, title_en, title_hi, description_en, description_hi, day_number, time_slot, venue_code, venue_name_en, venue_name_hi, zone_code, speaker_id, target_group, session_language, festival_year) VALUES
('s301', 'S3.01', 'Humor & Satire in Children''s Literature', 'बाल साहित्य में हास्य-व्यंग्य', 'Why laughter is serious business in memorable books.', 'बाल साहित्य में हास्य और व्यंग्य की सृजनात्मक भूमिका।', 3, '09:30–10:30', 'V1', 'Main Auditorium', 'मुख्य मंच', 'Z7', 'spk-4', 'All', 'Bilingual', 2026),
('s302', 'S3.02', 'Travelogues & Adventure Writing', 'यात्रा वृत्तांत और साहसिक कथाएँ', 'Turning real journeys and observations into vivid prose.', 'यात्रा अनुभवों को रोचक यात्रा वृत्तांत में ढालने की कला।', 3, '09:30–10:30', 'V2', 'Literary Pavilion', 'साहित्य मंडप', 'Z2', 'spk-6', 'VI-X', 'Bilingual', 2026),
('s303', 'S3.03', 'Careers in Publishing & Writing', 'प्रकाशन और लेखन में करियर', 'Editing, illustration, design, and literary curation pathways.', 'संपादन, चित्रांकन, डिज़ाइन और प्रकाशन जगत में अवसर।', 3, '09:30–10:30', 'V3', 'Dialogue Hall', 'संवाद कक्ष', 'Z3', 'spk-5', 'XI-XII', 'English', 2026),
('s304', 'S3.04', 'Inter-School Literary Quiz Finale', 'साहित्य प्रश्नोत्तरी महामुकाबला', 'Grand finale of the RES CLF 2026 Literary Quiz.', 'आरईएस सीएलएफ 2026 साहित्य प्रश्नोत्तरी का अंतिम महामुकाबला।', 3, '11:00–12:00', 'V1', 'Main Auditorium', 'मुख्य मंच', 'Z5', 'spk-4', 'All', 'Bilingual', 2026),
('s305', 'S3.05', 'Mythology Retold for Gen Alpha', 'नई पीढ़ी के लिए पौराणिक कथाएँ', 'Fresh perspectives on epics and timeless characters.', 'नई पीढ़ी के दृष्टिकोण से पौराणिक कथाओं की पुनर्रचना।', 3, '11:00–12:00', 'V2', 'Literary Pavilion', 'साहित्य मंडप', 'Z1', 'spk-1', 'VI-X', 'Bilingual', 2026),
('s306', 'S3.06', 'Student Editorial Board Roundtable', 'छात्र संपादक मंडल संवाद', 'School editors share lessons on publishing campus magazines.', 'विभिन्न विद्यालयों के छात्र संपादकों का अनुभव साझा मंच।', 3, '11:00–12:00', 'V3', 'Dialogue Hall', 'संवाद कक्ष', 'Z3', 'spk-5', 'IX-XII', 'Bilingual', 2026),
('s307', 'S3.07', 'Kavi Sammelan (Junior)', 'बाल कवि सम्मेलन', 'Young poets recite original Hindi & English verses on stage.', 'नन्हे कवियों द्वारा मंच पर स्वरचित हिंदी व अंग्रेजी काव्य पाठ।', 3, '13:30–14:30', 'V1', 'Main Auditorium', 'मुख्य मंच', 'Z7', 'spk-4', 'All', 'Hindi', 2026),
('s308', 'S3.08', 'Book Club Showcase & Reviews', 'पुस्तक समीक्षा और पाठक मंच', 'Students present 2-minute reviews of their favorite books.', 'छात्र अपनी पसंदीदा पुस्तकों की संक्षिप्त समीक्षा प्रस्तुत करते हैं।', 3, '13:30–14:30', 'V2', 'Literary Pavilion', 'साहित्य मंडप', 'Z6', 'spk-1', 'VI-X', 'Bilingual', 2026),
('s309', 'S3.09', 'Publishing Your First Zine or Book', 'अपनी पहली पुस्तक कैसे प्रकाशित करें', 'Practical steps from manuscript to self-published zine.', 'पांडुलिपि से लेकर अपनी पहली पुस्तक या ज़ीन प्रकाशन तक की यात्रा।', 3, '13:30–14:30', 'V3', 'Dialogue Hall', 'संवाद कक्ष', 'Z4', 'spk-3', 'IX-XII', 'Bilingual', 2026),
('s310', 'S3.10', 'Valedictory & Awards Ceremony', 'समापन समारोह एवं पुरस्कार वितरण', 'Closing address, certificates, and inter-school awards.', 'समापन उद्बोधन, प्रमाणपत्र और अंतर-विद्यालयी पुरस्कार वितरण।', 3, '15:00–16:00', 'V1', 'Main Auditorium', 'मुख्य मंच', 'Z7', 'spk-1', 'All', 'Bilingual', 2026),
('s311', 'S3.11', 'Festival Anthology Reading', 'महोत्सव संकलन वाचन', 'Selected pieces written during the 3-day festival read aloud.', 'तीन दिवसीय महोत्सव में रचित श्रेष्ठ रचनाओं का वाचन।', 3, '15:00–16:00', 'V2', 'Literary Pavilion', 'साहित्य मंडप', 'Z2', 'spk-2', 'All', 'Bilingual', 2026),
('s312', 'S3.12', 'Closing Reflections & 2027 Handover', 'समापन संवाद एवं आगामी संकल्प', 'Feedback circle with school coordinators and student volunteers.', 'विद्यालय समन्वयकों और छात्र स्वयंसेवकों के साथ समापन संवाद।', 3, '15:00–16:00', 'V3', 'Dialogue Hall', 'संवाद कक्ष', 'Z3', 'spk-5', 'All', 'Bilingual', 2026);

-- 12 Creative Workshops (4/day with Capacity Caps)
INSERT OR REPLACE INTO workshops (id, workshop_code, title_en, title_hi, description_en, description_hi, day_number, time_slot, zone_code, facilitator_id, eligible_group, capacity_cap, festival_year) VALUES
('w101', 'W1.01', 'Storyboarding & Comic Strip Lab', 'कॉमिक स्टोरीबोर्डिंग', 'Learn panel pacing, speech bubbles, and character expressions.', 'पैनल लेआउट, संवाद बबल और चरित्र अभिव्यक्ति की कार्यशाला।', 1, '10:45–12:15', 'Z4', 'spk-3', 'VI-VIII', 30, 2026),
('w102', 'W1.02', 'Expressive Poetry Writing', 'सृजनात्मक कविता लेखन', 'Craft imagery-rich poems using sensory prompts.', 'संवेदी संकेतों के माध्यम से बिंब-प्रधान कविता लेखन।', 1, '10:45–12:15', 'Z2', 'spk-4', 'IX-XII', 30, 2026),
('w103', 'W1.03', 'Puppetry & Oral Storytelling', 'कठपुतली और कथा वाचन', 'Create simple hand puppets and perform a 2-minute folk tale.', 'सरल कठपुतली निर्माण और 2-मिनट की लोककथा प्रस्तुति।', 1, '14:00–15:30', 'Z1', 'spk-2', 'VI-VIII', 35, 2026),
('w104', 'W1.04', 'Young Podcasters & Audio Stories', 'ऑडियो कहानी निर्माण', 'Script, voice, and record a short literary podcast episode.', 'लघु साहित्यिक पॉडकास्ट की पटकथा और ध्वनि रिकॉर्डिंग।', 1, '14:00–15:30', 'Z3', 'spk-5', 'IX-XII', 25, 2026),
('w201', 'W2.01', 'Book Illustration & Character Sketch', 'पुस्तक चित्रांकन', 'Sketch memorable protagonists from scratch.', 'शून्य से आकर्षक पुस्तक पात्रों का चित्रांकन।', 2, '10:45–12:15', 'Z4', 'spk-3', 'VI-X', 30, 2026),
('w202', 'W2.02', 'Short Story Craft & Dialogue', 'लघुकथा और संवाद लेखन', 'Master story arcs, tension, and natural character dialogue.', 'कथानक, तनाव और स्वाभाविक संवाद लेखन का अभ्यास।', 2, '10:45–12:15', 'Z2', 'spk-1', 'IX-XII', 30, 2026),
('w203', 'W2.03', 'Theatre Improv & Monologues', 'अभिनय और एकल नाट्य', 'Stage confidence, improvisation games, and monologue delivery.', 'मंच आत्मविश्वास, तात्कालिक अभिनय और एकल संवाद प्रस्तुति।', 2, '14:00–15:30', 'Z7', 'spk-2', 'VI-X', 35, 2026),
('w204', 'W2.04', 'DIY Zine & Handmade Bookbinding', 'हस्तनिर्मित पुस्तक कला', 'Fold, stitch, and illustrate your own 8-page mini-zine.', '8-पृष्ठ की हस्तनिर्मित मिनी-ज़ीन बनाना और सजाना।', 2, '14:00–15:30', 'Z4', 'spk-3', 'All', 25, 2026),
('w301', 'W3.01', 'Calligraphy & Devanagari Lettering', 'सुलेख और देवनागरी अक्षर कला', 'Explore nib strokes, matra balance, and decorative titles.', 'कलम के स्ट्रोक, मात्रा संतुलन और देवनागरी सुलेख कला।', 3, '10:45–12:15', 'Z4', 'spk-3', 'All', 30, 2026),
('w302', 'W3.02', 'Debate & Persuasive Speaking', 'वाद-विवाद और वक्तृत्व कला', 'Structure arguments, rebuttals, and confident stage delivery.', 'तर्क निर्माण, प्रत्युत्तर और प्रभावशाली वक्तृत्व कौशल।', 3, '10:45–12:15', 'Z3', 'spk-5', 'IX-XII', 30, 2026),
('w303', 'W3.03', 'Literary Board Games Design', 'साहित्यिक खेल निर्माण', 'Design playable word and story-prompt board games.', 'शब्दों और कहानियों पर आधारित बोर्ड गेम का निर्माण।', 3, '14:00–15:30', 'Z5', 'spk-4', 'VI-VIII', 30, 2026),
('w304', 'W3.04', 'Young Bookpreneurs Pitch Lab', 'नन्हे उद्यमी और पुस्तक विपणन', 'Design a book-stall pitch, pricing, and bookmark branding.', 'पुस्तक स्टॉल की योजना, मूल्य निर्धारण और ब्रांडिंग कार्यशाला।', 3, '14:00–15:30', 'Z8', 'spk-5', 'IX-XII', 25, 2026);

-- Demo Announcements (is_demo = 1)
INSERT OR REPLACE INTO announcements (id, slug, title_en, title_hi, body_en, body_hi, published_at, is_pinned, is_demo) VALUES
('ann-1', 'school-registration-dates-2026', 'RES CLF 2026 Dates & School Participation Guidelines Announced', 'आरईएस सीएलएफ 2026 की तिथियाँ एवं विद्यालय सहभागिता निर्देश जारी', 'Ramesh English Sr. Sec. School, Antyodaya Nagar, Bikaner invites schools across the region to participate in RES CLF 2026 (25–27 December 2026). Online registration opens in Phase 2.', 'रमेश इंग्लिश सी. सै. स्कूल, अंत्योदय नगर, बीकानेर द्वारा 25–27 दिसम्बर 2026 को आयोजित महोत्सव के लिए विद्यालय सहभागिता निर्देश जारी किए गए हैं।', '2026-12-01T10:00:00+05:30', 1, 1),
('ann-2', 'workshop-capacity-policy', 'Limited-Seat Creative Workshops (25–35 Seats Each)', 'सीमित सीटों वाली सृजनात्मक कार्यशालाएँ (25–35 सीटें)', 'Twelve hands-on workshops across Illustration, Podcasting, Puppetry, Calligraphy, and Young Bookpreneurs will allocate seats on a confirmed capacity-capped basis.', 'चित्रांकन, पॉडकास्ट, कठपुतली, सुलेख और नन्हे उद्यमी कार्यशालाओं में सीमित सीटों के आधार पर आवंटन किया जाएगा।', '2026-12-03T11:30:00+05:30', 0, 1),
('ann-3', 'pustak-nagari-book-fair', 'Call for Student Book Stalls at Nanhe Udyami Bazaar & Pustak Nagari', 'पुस्तक नगरी एवं नन्हे उद्यमी बाजार में छात्र स्टॉल आमंत्रण', 'Schools may nominate student-led creative book and zine stalls for Zone 8 alongside curated publishers at Pustak Nagari.', 'पुस्तक नगरी के साथ ज़ोन 8 में छात्र-संचालित रचनात्मक पुस्तक और ज़ीन स्टॉल के लिए नामांकन आमंत्रित हैं।', '2026-12-05T14:00:00+05:30', 0, 1);

-- Demo Gallery Items (is_demo = 1)
INSERT OR REPLACE INTO gallery (id, title_en, title_hi, image_url, category, festival_year, is_demo) VALUES
('gal-1', 'Main Auditorium Stage Setup (Concept)', 'मुख्य मंच सज्जा (संकल्पना)', 'https://placehold.co/800x500/1E3A8A/FAF7F0?text=Ramesh+English+School+Main+Stage', 'campus', 2026, 1),
('gal-2', 'Katha Aangan Storytelling Circle (Concept)', 'कथा आँगन वाचन मंच (संकल्पना)', 'https://placehold.co/800x500/D97706/FFFFFF?text=Katha+Aangan+Storytelling', 'sessions', 2026, 1),
('gal-3', 'Rachna Prayogshala Illustration Lab (Concept)', 'रचना प्रयोगशाला चित्रांकन (संकल्पना)', 'https://placehold.co/800x500/166534/FAF7F0?text=Rachna+Prayogshala+Lab', 'workshops', 2026, 1),
('gal-4', 'Pustak Nagari Book Pavilion (Concept)', 'पुस्तक नगरी मेला मंडप (संकल्पना)', 'https://placehold.co/800x500/6B21A8/FFFFFF?text=Pustak+Nagari+Book+Fair', 'exhibition', 2026, 1);

-- Demo Approved Schools (Clearly Badged is_demo = 1)
INSERT OR REPLACE INTO schools (id, school_code, festival_year, school_name, city, coordinator_name, coordinator_phone, coordinator_email, count_vi_viii, count_ix_x, count_xi_xii, total_students, status, is_public, is_demo, created_at) VALUES
('sch-demo-1', 'RESCLF26-SCH-0001', 2026, 'Ramesh English Sr. Sec. School', 'Bikaner', 'Demo Coordinator (Host)', '9829000001', 'host@demo.local', 15, 15, 10, 40, 'approved', 1, 1, '2026-12-01T09:00:00Z'),
('sch-demo-2', 'RESCLF26-SCH-0002', 2026, 'Bikaner Public Academy (Demo)', 'Bikaner', 'Demo Coordinator 2', '9829000002', 'school2@demo.local', 8, 6, 4, 18, 'approved', 1, 1, '2026-12-02T10:00:00Z'),
('sch-demo-3', 'RESCLF26-SCH-0003', 2026, 'Marudhar Vidya Mandir (Demo)', 'Bikaner', 'Demo Coordinator 3', '9829000003', 'school3@demo.local', 6, 6, 3, 15, 'approved', 1, 1, '2026-12-03T11:00:00Z');

-- Demo Student + Allocations for /registration-status Demo Lookup & Live Seat Meter
INSERT OR REPLACE INTO students (id, student_code, school_id, festival_year, student_name, class_grade, class_bracket, guardian_phone, qr_token, qr_signature, status, is_demo, created_at) VALUES
('stu-demo-1', 'RESCLF26-STU-000001', 'sch-demo-1', 2026, 'Aarav Sharma (Demo)', 'VIII', 'VI-VIII', '9829000099', 'demo-qr-token-000001', 'demo-hmac-signature', 'approved', 1, '2026-12-04T09:30:00Z');

INSERT OR REPLACE INTO allocations (id, student_id, target_type, target_code, status, allocated_by, created_at) VALUES
('alloc-demo-1', 'stu-demo-1', 'workshop', 'W1.01', 'confirmed', 'self', '2026-12-04T09:30:00Z'),
('alloc-demo-2', 'stu-demo-1', 'workshop', 'W2.04', 'confirmed', 'self', '2026-12-04T09:31:00Z');

INSERT OR REPLACE INTO id_sequences (scope, last_value) VALUES
('RESCLF26-SCH', 3),
('RESCLF26-STU', 1);
