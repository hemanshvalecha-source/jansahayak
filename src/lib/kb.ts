// SmartSense + SolutionAI knowledge base (rule-based demonstration engine).
// Each "intent" is an everyday problem type with EXACTLY three practical steps that reference verified resource ids only.
import type { CatId } from './resources';

export interface Cat { id: CatId; en: string; hi: string; color: string; icon: string }
export const CATS: Cat[] = [
  { id: 'education', en: 'Education', hi: 'शिक्षा', color: '#4F46E5', icon: 'book' },
  { id: 'health', en: 'Health Awareness', hi: 'स्वास्थ्य जागरूकता', color: '#16A34A', icon: 'heart' },
  { id: 'safety', en: 'Public Safety', hi: 'सार्वजनिक सुरक्षा', color: '#F59E0B', icon: 'shield' },
  { id: 'civic', en: 'Civic Issues', hi: 'नागरिक समस्याएँ', color: '#DC2626', icon: 'road' },
  { id: 'environment', en: 'Environment', hi: 'पर्यावरण', color: '#0891B2', icon: 'leaf' },
  { id: 'services', en: 'Public Services', hi: 'सार्वजनिक सेवाएँ', color: '#C026D3', icon: 'building' },
  { id: 'other', en: 'Other', hi: 'अन्य', color: '#B45309', icon: 'dots' },
];
export const catById = (id: CatId) => CATS.find((c) => c.id === id)!;

export interface Step { t: string; th: string; d: string; dh: string; how: string; howh: string; time?: string; timeh?: string; res: string[] }
export interface Intent { id: string; cat: CatId; also?: CatId[]; kw: string[]; title: string; titleh: string; ask: string[]; askh: string[]; steps: [Step, Step, Step] }

const S = (t: string, th: string, d: string, dh: string, how: string, howh: string, res: string[], time?: string, timeh?: string): Step => ({ t, th, d, dh, how, howh, res, time, timeh });

export const INTENTS: Intent[] = [
  { id: 'pothole', cat: 'civic', also: ['safety'], kw: ['pothole', 'potholes', 'road broken', 'broken road', 'damaged road', 'gaddha', 'gadda', 'gaddhe', 'sadak', 'road toot', 'गड्ढा', 'गड्ढे', 'सड़क', 'टूटी सड़क'],
    title: 'Pothole / damaged road', titleh: 'सड़क पर गड्ढा / टूटी सड़क', ask: ['Which road or landmark is it near?', 'Is it causing accidents or blocking traffic?'], askh: ['यह किस सड़क या स्थान के पास है?', 'क्या इससे दुर्घटना या जाम हो रहा है?'],
    steps: [
      S('Make the spot visible and safe', 'जगह को सुरक्षित और दिखने लायक बनाएँ', 'Warn others before anyone gets hurt, especially at night.', 'रात में खासकर, किसी के गिरने से पहले लोगों को सावधान करें।', 'Place a visible marker (a stone with cloth or a reflective object) at the edge without stepping into traffic. If someone is injured, call 112.', 'ट्रैफ़िक में गए बिना किनारे पर कोई दिखने वाला निशान रखें। कोई घायल हो तो 112 पर कॉल करें।', ['erss112'], 'Today', 'आज'),
      S('Record clear evidence', 'साफ़ सबूत लें', 'A good complaint has a photo, the exact place and how long it has been there.', 'अच्छी शिकायत में फ़ोटो, सही जगह और कब से है — यह होना चाहिए।', 'Take 2 photos (close-up and wide with a landmark), note the nearest address, and save them in this report.', '2 फ़ोटो लें (पास से और किसी निशान के साथ दूर से), नज़दीकी पता लिखें।', [], '10 minutes', '10 मिनट'),
      S('File it with the right authority', 'सही विभाग में शिकायत करें', 'Roads inside a city are handled by the municipal body; state services have a grievance line.', 'शहर की सड़कें नगर निगम के पास हैं; राज्य स्तर पर शिकायत हेल्पलाइन है।', 'Use the ConnectNow draft, then submit it on your city or state grievance portal (in MP: CM Helpline 181) or CPGRAMS. Save the complaint number you receive.', 'ConnectNow ड्राफ़्ट से अपने शहर/राज्य पोर्टल (MP में 181) या CPGRAMS पर शिकायत करें। शिकायत नंबर सँभालें।', ['mpcm181', 'cpgrams'], 'Within 2 days', '2 दिन में'),
    ] },
  { id: 'garbage', cat: 'civic', also: ['environment', 'health'], kw: ['garbage', 'trash', 'waste', 'dump', 'dumping', 'kachra', 'kooda', 'kuda', 'safai', 'dustbin', 'overflowing', 'कचरा', 'कूड़ा', 'गंदगी', 'सफाई'],
    title: 'Garbage not collected / dumping', titleh: 'कचरा नहीं उठ रहा / कचरा फेंका जा रहा', ask: ['How many days has the garbage been there?', 'Is it near a school, hospital or water source?'], askh: ['कचरा कितने दिनों से पड़ा है?', 'क्या यह स्कूल, अस्पताल या पानी के पास है?'],
    steps: [
      S('Avoid health risks around the pile', 'कचरे के पास स्वास्थ्य जोखिम से बचें', 'Garbage attracts flies, mosquitoes and stray animals.', 'कचरे से मक्खी, मच्छर और आवारा जानवर आते हैं।', 'Keep children away, do not burn it (smoke is harmful), and cover any stored water nearby.', 'बच्चों को दूर रखें, कचरा न जलाएँ, पास रखे पानी को ढकें।', [], 'Today', 'आज'),
      S('Report on the sanitation channel', 'स्वच्छता शिकायत दर्ज करें', 'Cities that use the Swachhata app route complaints to the ward sanitation team.', 'स्वच्छता ऐप वाले शहरों में शिकायत वार्ड टीम तक जाती है।', 'Post a photo with the location on the Swachhata-MoHUA app, or use your state grievance line (MP: 181).', 'स्वच्छता-MoHUA ऐप पर फ़ोटो व लोकेशन डालें, या राज्य हेल्पलाइन (MP: 181) पर शिकायत करें।', ['swachhata', 'mpcm181'], 'Within 1 day', '1 दिन में'),
      S('Bring neighbours together', 'पड़ोसियों को साथ लाएँ', 'Repeated dumping stops faster when residents ask together.', 'मिलकर माँग करने से बार-बार कचरा फेंकना जल्दी रुकता है।', 'Share the complaint number in your residents group and ask the ward office for a fixed pickup time or a bin. Follow up after 3 days on CPGRAMS if nothing changes.', 'शिकायत नंबर मोहल्ले के ग्रुप में साझा करें, तय समय पर कचरा गाड़ी माँगें। 3 दिन में कुछ न हो तो CPGRAMS पर दर्ज करें।', ['cpgrams'], 'This week', 'इस सप्ताह'),
    ] },
  { id: 'water', cat: 'civic', also: ['services'], kw: ['water leak', 'leakage', 'pipe burst', 'pipeline', 'no water', 'water supply', 'dirty water', 'paani', 'pani', 'nal', 'tap', 'पानी', 'पाइप', 'नल', 'रिसाव', 'लीकेज'],
    title: 'Water leakage / supply problem', titleh: 'पानी का रिसाव / आपूर्ति की समस्या', ask: ['Is clean water being wasted or is dirty water coming in taps?', 'Since when?'], askh: ['क्या साफ़ पानी बह रहा है या नल में गंदा पानी आ रहा है?', 'कब से?'],
    steps: [
      S('Protect your drinking water', 'पीने का पानी सुरक्षित रखें', 'Leaking pipes can let dirty water mix into the supply.', 'टूटे पाइप से गंदा पानी सप्लाई में मिल सकता है।', 'If tap water looks or smells unusual, boil or filter it before drinking and store it covered.', 'नल का पानी अजीब दिखे या बदबू आए तो उबालकर या छानकर पिएँ, ढककर रखें।', [], 'Today', 'आज'),
      S('Note the exact location and flow', 'सही जगह और बहाव नोट करें', 'Water departments fix faster when they know the exact pipe point.', 'सही जगह पता हो तो विभाग जल्दी ठीक करता है।', 'Take a short video of the leak and note the nearest house number or landmark and since when it has been leaking.', 'रिसाव का छोटा वीडियो लें, नज़दीकी मकान नंबर/निशान और कब से है, लिखें।', [], '10 minutes', '10 मिनट'),
      S('Complain to the water authority', 'जल विभाग में शिकायत करें', 'Water supply is a municipal / state service.', 'जल आपूर्ति नगर/राज्य सेवा है।', 'Use the ConnectNow draft on your state grievance channel (MP: 181) or CPGRAMS, and keep the complaint number.', 'ConnectNow ड्राफ़्ट से राज्य शिकायत (MP: 181) या CPGRAMS पर दर्ज करें।', ['mpcm181', 'cpgrams'], 'Within 1 day', '1 दिन में'),
    ] },
  { id: 'streetlight', cat: 'civic', also: ['safety'], kw: ['streetlight', 'street light', 'street lamp', 'light not working', 'dark road', 'andhera', 'batti', 'बत्ती', 'स्ट्रीट लाइट', 'अंधेरा'],
    title: 'Street light not working', titleh: 'स्ट्रीट लाइट खराब', ask: ['Is there a pole number written on it?', 'How many lights are out?'], askh: ['क्या खंभे पर नंबर लिखा है?', 'कितनी लाइटें बंद हैं?'],
    steps: [
      S('Stay safe on the dark stretch', 'अंधेरे रास्ते पर सुरक्षित रहें', 'Dark roads increase accident and safety risks.', 'अंधेरी सड़क पर दुर्घटना और असुरक्षा बढ़ती है।', 'Use a phone torch, walk in groups at night, and share your live location with family if you feel unsafe. In danger, call 112.', 'टॉर्च रखें, रात में समूह में चलें, असुरक्षित लगे तो परिवार से लोकेशन साझा करें। खतरे में 112।', ['erss112'], 'Tonight', 'आज रात'),
      S('Note the pole number', 'खंभे का नंबर लिखें', 'Most poles carry a number that lets the electrical team find it.', 'अधिकतर खंभों पर नंबर होता है जिससे टीम उसे ढूँढ लेती है।', 'Photograph the pole and its number in daylight and add the nearest landmark.', 'दिन में खंभे और उसके नंबर की फ़ोटो लें, पास का निशान लिखें।', [], '5 minutes', '5 मिनट'),
      S('Report to the city / state', 'शहर/राज्य में शिकायत करें', 'Street lighting is maintained by the urban local body.', 'स्ट्रीट लाइट नगर निकाय देखता है।', 'Submit the ConnectNow draft on your grievance portal (MP: 181) or CPGRAMS and save the complaint number.', 'ConnectNow ड्राफ़्ट शिकायत पोर्टल (MP: 181) या CPGRAMS पर जमा करें।', ['mpcm181', 'cpgrams'], 'Within 2 days', '2 दिन में'),
    ] },
  { id: 'drain', cat: 'civic', also: ['health', 'environment'], kw: ['drain', 'drainage', 'sewer', 'sewage', 'nali', 'naali', 'gutter', 'waterlogging', 'nala', 'नाली', 'सीवर', 'जलभराव', 'गटर'],
    title: 'Blocked drain / sewage overflow', titleh: 'नाली जाम / सीवर ओवरफ़्लो', ask: ['Is sewage entering homes or the road?', 'Since when?'], askh: ['क्या गंदा पानी घरों या सड़क पर आ रहा है?', 'कब से?'],
    steps: [
      S('Keep away from dirty water', 'गंदे पानी से दूर रहें', 'Sewage water can spread infections.', 'सीवर का पानी संक्रमण फैला सकता है।', 'Avoid walking barefoot in it, keep children away, wash hands with soap after contact.', 'नंगे पैर न चलें, बच्चों को दूर रखें, छूने पर साबुन से हाथ धोएँ।', [], 'Today', 'आज'),
      S('Document the blockage', 'रुकावट का सबूत लें', 'Photos with location help the drainage team.', 'लोकेशन वाली फ़ोटो से टीम को मदद मिलती है।', 'Take photos of the blocked point and overflow, and note the address.', 'जाम जगह और बहते पानी की फ़ोटो लें, पता लिखें।', [], '10 minutes', '10 मिनट'),
      S('File and follow up', 'शिकायत करें और फ़ॉलो-अप करें', 'Drainage is a municipal responsibility.', 'नाली नगर निगम की ज़िम्मेदारी है।', 'Submit the ConnectNow draft via Swachhata app or your state line (MP: 181). Escalate on CPGRAMS if unresolved in a week.', 'स्वच्छता ऐप या राज्य हेल्पलाइन (MP: 181) पर शिकायत करें। एक सप्ताह में हल न हो तो CPGRAMS।', ['swachhata', 'mpcm181', 'cpgrams'], 'Within 1 day', '1 दिन में'),
    ] },
  { id: 'scholarship', cat: 'education', also: ['services'], kw: ['scholarship', 'fees', 'fee', 'cannot afford', 'chhatravritti', 'vazifa', 'छात्रवृत्ति', 'फीस', 'स्कॉलरशिप'],
    title: 'Need help paying for studies', titleh: 'पढ़ाई का खर्च / छात्रवृत्ति', ask: ['Which class or course are you in?', 'Which state are you studying in?'], askh: ['आप किस कक्षा या कोर्स में हैं?', 'किस राज्य में पढ़ रहे हैं?'],
    steps: [
      S('Check which scholarships fit you', 'देखें कौन सी छात्रवृत्ति आपके लिए है', 'Many central and state scholarships are listed in one place.', 'केंद्र व राज्य की कई छात्रवृत्तियाँ एक जगह मिलती हैं।', 'Open the National Scholarship Portal, filter by your class and state, and note the last dates.', 'राष्ट्रीय छात्रवृत्ति पोर्टल खोलें, कक्षा व राज्य से छाँटें, अंतिम तिथि लिखें।', ['nsp'], 'Today', 'आज'),
      S('Keep documents ready', 'दस्तावेज़ तैयार रखें', 'Applications usually need ID, marksheets, income proof and bank details.', 'आवेदन में आमतौर पर पहचान, अंकसूची, आय प्रमाण और बैंक विवरण लगते हैं।', 'Ask your school or college scholarship desk for the exact list, then scan the documents clearly.', 'स्कूल/कॉलेज के छात्रवृत्ति डेस्क से सटीक सूची लें, दस्तावेज़ साफ़ स्कैन करें।', [], 'This week', 'इस सप्ताह'),
      S('Apply and keep learning free meanwhile', 'आवेदन करें, तब तक मुफ़्त पढ़ाई जारी रखें', 'Free government courses can fill gaps while you wait.', 'इंतज़ार में मुफ़्त सरकारी कोर्स मदद करते हैं।', 'Submit before the deadline and save the application ID. Use SWAYAM for free courses.', 'अंतिम तिथि से पहले जमा करें, आवेदन आईडी सँभालें। मुफ़्त कोर्स के लिए SWAYAM।', ['swayam'], 'Before deadline', 'अंतिम तिथि से पहले'),
    ] },
  { id: 'learning', cat: 'education', kw: ['study', 'studies', 'learn', 'online class', 'teacher absent', 'no teacher', 'school', 'tuition', 'padhai', 'syllabus', 'books', 'पढ़ाई', 'स्कूल', 'शिक्षक', 'किताब'],
    title: 'Difficulty with studies / school', titleh: 'पढ़ाई या स्कूल में कठिनाई', ask: ['Which class and subject?', 'Is the problem with the school itself (teachers, building)?'], askh: ['कौन सी कक्षा और विषय?', 'क्या समस्या स्कूल से है (शिक्षक, भवन)?'],
    steps: [
      S('Use free government learning', 'मुफ़्त सरकारी पढ़ाई का उपयोग करें', 'Free lessons for school students are available online, on TV and radio.', 'स्कूली छात्रों के लिए मुफ़्त पाठ ऑनलाइन, टीवी व रेडियो पर हैं।', 'Open PM eVidya and choose your class and subject (DIKSHA lessons, TV channels).', 'पीएम ई-विद्या खोलें, अपनी कक्षा व विषय चुनें।', ['pmevidya'], 'Today', 'आज'),
      S('Make a small weekly plan', 'छोटा साप्ताहिक प्लान बनाएँ', 'Short daily practice beats long irregular sessions.', 'रोज़ थोड़ा अभ्यास लंबे अनियमित पढ़ाई से बेहतर है।', 'Pick 3 topics for this week, 30–45 minutes a day, and mark them done in this ActionMap.', 'इस सप्ताह 3 विषय चुनें, रोज़ 30–45 मिनट, ActionMap में पूरा होने पर टिक करें।', [], 'This week', 'इस सप्ताह'),
      S('Raise school-level problems', 'स्कूल की समस्या उठाएँ', 'Missing teachers or broken facilities should be reported.', 'शिक्षक न होना या टूटी सुविधा की शिकायत करनी चाहिए।', 'Speak to the head teacher / School Management Committee first; if unresolved, file on CPGRAMS (or MP CM Helpline 181).', 'पहले प्रधानाध्यापक/स्कूल प्रबंधन समिति से बात करें; हल न हो तो CPGRAMS (या MP 181)।', ['cpgrams', 'mpcm181'], 'Within 2 weeks', '2 सप्ताह में'),
    ] },
  { id: 'ragging', cat: 'education', also: ['safety'], kw: ['ragging', 'ragged', 'seniors harass', 'bullying', 'bully', 'रैगिंग'],
    title: 'Ragging or bullying at college', titleh: 'कॉलेज में रैगिंग / बुलिंग', ask: ['Are you in immediate danger?', 'Is it in a college hostel or campus?'], askh: ['क्या आप अभी खतरे में हैं?', 'क्या यह हॉस्टल या कैंपस में है?'],
    steps: [
      S('Get safe first', 'पहले सुरक्षित हों', 'Your safety matters more than anything else.', 'आपकी सुरक्षा सबसे ज़रूरी है।', 'Move to a safe place and tell a trusted friend or family member. If you are in danger now, call 112.', 'सुरक्षित जगह जाएँ, किसी भरोसेमंद व्यक्ति को बताएँ। अभी खतरा हो तो 112।', ['erss112'], 'Now', 'अभी'),
      S('Complain to the anti-ragging helpline', 'एंटी-रैगिंग हेल्पलाइन पर शिकायत करें', 'A national 24x7 helpline exists for students.', 'छात्रों के लिए 24x7 राष्ट्रीय हेल्पलाइन है।', 'Call 1800-180-5522 or email helpline@antiragging.in with dates, place and what happened.', '1800-180-5522 पर कॉल करें या helpline@antiragging.in पर तारीख, जगह और घटना लिखें।', ['antiragging'], 'Today', 'आज'),
      S('Look after your mind', 'मन का ध्यान रखें', 'Bullying can cause stress and fear; talking helps.', 'बुलिंग से तनाव होता है; बात करने से मदद मिलती है।', 'Free counselling is available on Tele-MANAS 14416, any time.', 'टेली-मानस 14416 पर कभी भी मुफ़्त परामर्श।', ['telemanas'], 'Anytime', 'कभी भी'),
    ] },
  { id: 'stress', cat: 'health', also: ['education'], kw: ['stress', 'stressed', 'anxiety', 'anxious', 'depressed', 'depression', 'exam pressure', 'cannot sleep', 'lonely', 'tension', 'pareshan', 'tanav', 'तनाव', 'चिंता', 'परेशान', 'डिप्रेशन'],
    title: 'Stress, anxiety or exam pressure', titleh: 'तनाव, चिंता या परीक्षा का दबाव', ask: ['How long have you been feeling this way?', 'Do you have someone you can talk to?'], askh: ['कितने समय से ऐसा लग रहा है?', 'क्या कोई है जिससे आप बात कर सकें?'],
    steps: [
      S('Talk to a trained counsellor', 'प्रशिक्षित परामर्शदाता से बात करें', 'Talking early helps; it is free and confidential.', 'जल्दी बात करने से मदद मिलती है; यह मुफ़्त और गोपनीय है।', 'Call Tele-MANAS on 14416 or 1800-89-14416 (24x7) and choose your language.', 'टेली-मानस 14416 या 1800-89-14416 (24x7) पर कॉल करें, अपनी भाषा चुनें।', ['telemanas'], 'Today', 'आज'),
      S('Tell someone you trust', 'किसी भरोसेमंद को बताएँ', 'A parent, teacher, friend or elder can share the load.', 'माता-पिता, शिक्षक, दोस्त या बड़े बोझ बाँट सकते हैं।', 'Pick one person and tell them how you feel this week. You do not need to explain everything.', 'इस सप्ताह किसी एक व्यक्ति को अपनी भावना बताएँ। सब समझाना ज़रूरी नहीं।', [], 'This week', 'इस सप्ताह'),
      S('Build a small daily routine', 'छोटी दैनिक दिनचर्या बनाएँ', 'Sleep, movement and breaks support your mood. This is general wellbeing advice, not treatment.', 'नींद, चलना-फिरना और ब्रेक मूड में मदद करते हैं। यह सामान्य सलाह है, इलाज नहीं।', 'Aim for regular sleep, a short walk, and study breaks. If feelings get worse, contact a doctor or 14416 again.', 'नियमित नींद, थोड़ी सैर, पढ़ाई में ब्रेक। हालत बिगड़े तो डॉक्टर या 14416 से संपर्क करें।', ['telemanas'], 'Daily', 'रोज़'),
    ] },
  { id: 'mosquito', cat: 'health', also: ['civic', 'environment'], kw: ['mosquito', 'mosquitoes', 'dengue', 'malaria', 'machhar', 'stagnant water', 'मच्छर', 'डेंगू', 'मलेरिया'],
    title: 'Mosquitoes / dengue awareness', titleh: 'मच्छर / डेंगू जागरूकता', ask: ['Is there stagnant water nearby?', 'Is anyone at home unwell with fever?'], askh: ['क्या पास में रुका पानी है?', 'क्या घर में किसी को बुखार है?'],
    steps: [
      S('Remove standing water', 'रुका पानी हटाएँ', 'Mosquitoes breed in still water in coolers, pots and tyres.', 'मच्छर कूलर, गमले, टायर के रुके पानी में पनपते हैं।', 'Empty and scrub containers weekly, cover water tanks, and use nets or repellent.', 'हर सप्ताह बर्तन खाली कर साफ़ करें, टंकी ढकें, मच्छरदानी/रिपेलेंट लगाएँ।', [], 'This week', 'इस सप्ताह'),
      S('See a doctor for fever', 'बुखार हो तो डॉक्टर को दिखाएँ', 'Only a doctor or test can confirm dengue or malaria. We do not diagnose.', 'डेंगू या मलेरिया की पुष्टि सिर्फ़ डॉक्टर या जाँच से होती है।', 'Visit your nearest government health centre for fever. In an emergency, call 112.', 'बुखार में नज़दीकी सरकारी स्वास्थ्य केंद्र जाएँ। आपात स्थिति में 112।', ['erss112', 'pmjay'], 'If fever', 'बुखार होने पर'),
      S('Report public breeding spots', 'सार्वजनिक जगहों की शिकायत करें', 'Blocked drains and open pits in public areas need the city to act.', 'सार्वजनिक जगह की नाली या गड्ढों के लिए नगर निगम को कार्रवाई करनी होगी।', 'Report the spot on the Swachhata app or your state grievance line (MP: 181).', 'स्वच्छता ऐप या राज्य हेल्पलाइन (MP: 181) पर शिकायत करें।', ['swachhata', 'mpcm181'], 'Within 2 days', '2 दिन में'),
    ] },
  { id: 'healthcost', cat: 'health', also: ['services'], kw: ['hospital bill', 'treatment cost', 'cannot afford treatment', 'ayushman', 'health card', 'medical expense', 'ilaj', 'इलाज', 'आयुष्मान', 'अस्पताल का खर्च'],
    title: 'Paying for hospital treatment', titleh: 'अस्पताल इलाज का खर्च', ask: ['Is this an emergency right now?', 'Which state do you live in?'], askh: ['क्या अभी आपात स्थिति है?', 'आप किस राज्य में रहते हैं?'],
    steps: [
      S('Emergency care comes first', 'पहले आपात इलाज', 'Do not delay urgent care because of cost questions.', 'खर्च की चिंता में आपात इलाज न टालें।', 'For any emergency call 112 and go to the nearest government hospital.', 'आपात स्थिति में 112 पर कॉल करें, नज़दीकी सरकारी अस्पताल जाएँ।', ['erss112'], 'If urgent', 'आपात में'),
      S('Check government health assurance', 'सरकारी स्वास्थ्य योजना देखें', 'Eligible families can get hospital care under PM-JAY.', 'पात्र परिवारों को PM-JAY में अस्पताल इलाज मिल सकता है।', 'Read the eligibility on the official PM-JAY site and ask the hospital help desk (Ayushman Mitra) about it.', 'आधिकारिक PM-JAY साइट पर पात्रता पढ़ें, अस्पताल हेल्प डेस्क से पूछें।', ['pmjay'], 'Today', 'आज'),
      S('Raise billing problems', 'बिल की समस्या उठाएँ', 'Overcharging or service issues can be escalated.', 'ज़्यादा बिल या सेवा की समस्या ऊपर उठाई जा सकती है।', 'Keep all bills. For government services use CPGRAMS; for private overcharging, the National Consumer Helpline 1915.', 'सभी बिल रखें। सरकारी सेवा: CPGRAMS; निजी ज़्यादा वसूली: उपभोक्ता हेल्पलाइन 1915।', ['cpgrams', 'nch'], 'Within a week', 'एक सप्ताह में'),
    ] },
  { id: 'cyber', cat: 'safety', kw: ['fraud', 'scam', 'cheated', 'otp', 'upi', 'hacked', 'cyber', 'fake call', 'money deducted', 'online thagi', 'thagi', 'dhokha', 'ठगी', 'धोखा', 'फ्रॉड', 'साइबर'],
    title: 'Online fraud / cyber crime', titleh: 'ऑनलाइन ठगी / साइबर अपराध', ask: ['When did the money leave your account?', 'Which bank/app was used?'], askh: ['पैसे कब कटे?', 'कौन सा बैंक/ऐप?'],
    steps: [
      S('Call 1930 immediately', 'तुरंत 1930 पर कॉल करें', 'Reporting quickly gives the best chance of stopping the money.', 'जल्दी शिकायत से पैसे रुकने की संभावना सबसे ज़्यादा।', 'Dial 1930 and share the transaction ID, time, amount and the fraudster\'s number/UPI ID.', '1930 डायल करें, ट्रांज़ैक्शन आईडी, समय, राशि और ठग का नंबर/UPI बताएँ।', ['cyber1930'], 'Right now', 'अभी'),
      S('Secure your accounts', 'खाते सुरक्षित करें', 'Stop further loss.', 'आगे का नुकसान रोकें।', 'Call your bank using the number printed on your card/passbook to block the card/UPI. Change passwords. Never share OTP.', 'कार्ड/पासबुक पर छपे नंबर से बैंक को कॉल कर कार्ड/UPI ब्लॉक कराएँ। पासवर्ड बदलें। OTP कभी न बताएँ।', [], 'Within 1 hour', '1 घंटे में'),
      S('File the written complaint', 'लिखित शिकायत दर्ज करें', 'An online complaint gives you an acknowledgement number.', 'ऑनलाइन शिकायत से पावती नंबर मिलता है।', 'File on cybercrime.gov.in with screenshots and keep the acknowledgement.', 'cybercrime.gov.in पर स्क्रीनशॉट के साथ शिकायत करें, पावती सँभालें।', ['cyber1930'], 'Today', 'आज'),
    ] },
  { id: 'unsafe', cat: 'safety', kw: ['unsafe', 'harass', 'harassment', 'eve teasing', 'stalking', 'followed', 'threat', 'women safety', 'chhed', 'छेड़छाड़', 'असुरक्षित', 'धमकी', 'पीछा'],
    title: 'Feeling unsafe / harassment', titleh: 'असुरक्षा / उत्पीड़न', ask: ['Are you safe right now?', 'Is it happening repeatedly at the same place?'], askh: ['क्या आप अभी सुरक्षित हैं?', 'क्या एक ही जगह बार-बार हो रहा है?'],
    steps: [
      S('Reach help immediately if in danger', 'खतरे में तुरंत मदद लें', '112 connects police, and the 112 India app can share your location.', '112 पुलिस से जोड़ता है, 112 India ऐप लोकेशन भेज सकता है।', 'Call 112 or use the SOS in the 112 India app. Move to a crowded, lit place.', '112 पर कॉल करें या 112 India ऐप का SOS। भीड़ वाली रोशनी वाली जगह जाएँ।', ['erss112'], 'Now', 'अभी'),
      S('Keep a record', 'रिकॉर्ड रखें', 'Dates, places and screenshots support any complaint.', 'तारीख, जगह और स्क्रीनशॉट शिकायत में मदद करते हैं।', 'Write down what happened, when and where; save messages. For online harassment, report on cybercrime.gov.in.', 'क्या, कब, कहाँ हुआ लिखें; मैसेज सँभालें। ऑनलाइन उत्पीड़न: cybercrime.gov.in।', ['cyber1930'], 'Today', 'आज'),
      S('Get support', 'सहायता लें', 'You do not have to handle this alone.', 'आपको अकेले सामना नहीं करना है।', 'Tell a trusted person. If you feel anxious or afraid, Tele-MANAS 14416 offers free counselling. For a child, call 1098.', 'किसी भरोसेमंद को बताएँ। डर/चिंता हो तो टेली-मानस 14416। बच्चे के लिए 1098।', ['telemanas', 'child1098'], 'This week', 'इस सप्ताह'),
    ] },
  { id: 'child', cat: 'safety', also: ['education'], kw: ['child labour', 'child labor', 'child marriage', 'missing child', 'child abuse', 'beggar child', 'bal shram', 'bal vivah', 'बाल श्रम', 'बाल विवाह', 'बच्चा लापता'],
    title: 'A child needs protection', titleh: 'बच्चे को सुरक्षा चाहिए', ask: ['Is the child in immediate danger?', 'Where is the child now?'], askh: ['क्या बच्चा अभी खतरे में है?', 'बच्चा अभी कहाँ है?'],
    steps: [
      S('Call 1098 or 112', '1098 या 112 पर कॉल करें', 'Child Helpline runs 24 hours; 112 for immediate danger.', 'चाइल्ड हेल्पलाइन 24 घंटे; तुरंत खतरे में 112।', 'Share the place, the child\'s approximate age and what you saw. Do not confront anyone yourself.', 'जगह, बच्चे की अनुमानित उम्र और क्या देखा बताएँ। खुद किसी से न उलझें।', ['child1098', 'erss112'], 'Now', 'अभी'),
      S('Note facts, not photos of the child', 'तथ्य लिखें, बच्चे की फ़ोटो नहीं', 'Protect the child\'s privacy.', 'बच्चे की निजता बचाएँ।', 'Write the time, place and description. Do not post the child\'s photo on social media.', 'समय, जगह, विवरण लिखें। बच्चे की फ़ोटो सोशल मीडिया पर न डालें।', [], 'Today', 'आज'),
      S('Follow up with authorities', 'अधिकारियों से फ़ॉलो-अप करें', 'Keep the call reference if one is given.', 'कॉल संदर्भ मिले तो रखें।', 'If you are unsure action was taken, call 1098 again with the earlier details.', 'कार्रवाई पर संदेह हो तो पुराने विवरण के साथ फिर 1098 पर कॉल करें।', ['child1098'], 'Within 2 days', '2 दिन में'),
    ] },
  { id: 'pollution', cat: 'environment', also: ['health'], kw: ['pollution', 'smoke', 'air quality', 'aqi', 'burning', 'dust', 'noise', 'loudspeaker', 'tree cutting', 'trees cut', 'pradushan', 'dhuan', 'प्रदूषण', 'धुआँ', 'शोर', 'पेड़ कटाई'],
    title: 'Pollution / environment damage', titleh: 'प्रदूषण / पर्यावरण नुकसान', ask: ['What kind: smoke, dust, noise or tree cutting?', 'Is it from a factory, construction site or burning?'], askh: ['किस प्रकार का: धुआँ, धूल, शोर या पेड़ कटाई?', 'फ़ैक्ट्री, निर्माण या जलाने से?'],
    steps: [
      S('Reduce exposure today', 'आज संपर्क कम करें', 'Smoke and dust are hardest on children, elders and people with breathing problems.', 'धुआँ और धूल बच्चों, बुज़ुर्गों और साँस के मरीज़ों पर भारी।', 'Check the official air quality bulletin, keep windows closed during heavy smoke, and limit outdoor exercise.', 'आधिकारिक AQI बुलेटिन देखें, भारी धुएँ में खिड़की बंद रखें, बाहर व्यायाम कम करें।', ['cpcb'], 'Today', 'आज'),
      S('Record the source', 'स्रोत का रिकॉर्ड रखें', 'Authorities need to know who and where.', 'अधिकारियों को कौन और कहाँ पता होना चाहिए।', 'Note time, place and photos (from a safe distance) of the source: burning, site, vehicle or machine.', 'स्रोत का समय, जगह और सुरक्षित दूरी से फ़ोटो लें।', [], 'Today', 'आज'),
      S('Complain to the right body', 'सही विभाग में शिकायत करें', 'Garbage burning and dust are municipal; other pollution goes to the state pollution board.', 'कचरा जलाना/धूल नगर निगम; अन्य प्रदूषण राज्य प्रदूषण बोर्ड।', 'Report garbage burning on the Swachhata app; for others use your state grievance line (MP: 181) or CPGRAMS.', 'कचरा जलाना स्वच्छता ऐप पर; बाकी राज्य हेल्पलाइन (MP: 181) या CPGRAMS।', ['swachhata', 'mpcm181', 'cpgrams'], 'Within 2 days', '2 दिन में'),
    ] },
  { id: 'aadhaar', cat: 'services', kw: ['aadhaar', 'aadhar', 'uidai', 'आधार'],
    title: 'Aadhaar problem', titleh: 'आधार की समस्या', ask: ['Is it a new enrolment, update, or lost Aadhaar?'], askh: ['नया नामांकन, अपडेट या खोया आधार?'],
    steps: [
      S('Call the official Aadhaar helpline', 'आधिकारिक आधार हेल्पलाइन पर कॉल करें', 'UIDAI\'s 1947 helps with status, centres and lost Aadhaar.', 'UIDAI का 1947 स्थिति, केंद्र और खोए आधार में मदद करता है।', 'Dial 1947 (free). Agents answer 7 AM – 11 PM Mon–Sat.', '1947 (मुफ़्त) डायल करें। सोम–शनि सुबह 7 – रात 11।', ['uidai'], 'Today', 'आज'),
      S('Visit an authorised centre', 'अधिकृत केंद्र जाएँ', 'Biometric updates need a visit.', 'बायोमेट्रिक अपडेट के लिए केंद्र जाना होता है।', 'Find a centre via 1947 or uidai.gov.in and carry your original documents. Use only official websites.', '1947 या uidai.gov.in से केंद्र खोजें, मूल दस्तावेज़ ले जाएँ। सिर्फ़ आधिकारिक वेबसाइट।', ['uidai'], 'This week', 'इस सप्ताह'),
      S('Escalate if stuck', 'अटकें तो शिकायत करें', 'Unresolved service problems can be raised as grievances.', 'हल न हो तो शिकायत दर्ज करें।', 'Keep your enrolment/update request number and lodge a grievance on CPGRAMS if needed.', 'नामांकन/अपडेट नंबर रखें, ज़रूरत हो तो CPGRAMS पर शिकायत करें।', ['cpgrams'], 'After 2 weeks', '2 सप्ताह बाद'),
    ] },
  { id: 'voter', cat: 'services', kw: ['voter id', 'voter card', 'epic', 'election', 'vote', 'matdata', 'वोटर', 'मतदाता', 'चुनाव'],
    title: 'Voter ID / voting help', titleh: 'वोटर आईडी / मतदान सहायता', ask: ['New registration, correction or name missing from list?'], askh: ['नया पंजीकरण, सुधार या सूची से नाम गायब?'],
    steps: [
      S('Use the official voter portal', 'आधिकारिक वोटर पोर्टल खोलें', 'Registration and corrections are done online.', 'पंजीकरण और सुधार ऑनलाइन होते हैं।', 'Open voters.eci.gov.in and pick the right form for your need.', 'voters.eci.gov.in खोलें और अपनी ज़रूरत का फ़ॉर्म चुनें।', ['voter1950'], 'Today', 'आज'),
      S('Call the Voter Helpline', 'वोटर हेल्पलाइन पर कॉल करें', 'For doubts, 1950 / 1800-11-1950 (8 AM – 8 PM).', 'संदेह हो तो 1950 / 1800-11-1950 (सुबह 8 – रात 8)।', 'Ask about documents and timelines, or book a call with your Booth Level Officer.', 'दस्तावेज़ और समय पूछें, या BLO से कॉल बुक करें।', ['voter1950'], 'This week', 'इस सप्ताह'),
      S('Track your application', 'आवेदन ट्रैक करें', 'Save your reference number.', 'संदर्भ नंबर सँभालें।', 'Check status on the portal; if delayed beyond the stated time, call 1950 again.', 'पोर्टल पर स्थिति देखें; देर हो तो फिर 1950।', ['voter1950'], 'Weekly', 'हर सप्ताह'),
    ] },
  { id: 'consumer', cat: 'services', kw: ['refund', 'overcharged', 'mrp', 'defective', 'shopkeeper', 'online order', 'delivery', 'consumer', 'warranty', 'dukandar', 'उपभोक्ता', 'रिफंड', 'खराब सामान'],
    title: 'Consumer complaint', titleh: 'उपभोक्ता शिकायत', ask: ['Which product/service and seller?', 'Do you have the bill?'], askh: ['कौन सा सामान/सेवा और विक्रेता?', 'क्या बिल है?'],
    steps: [
      S('Write to the seller first', 'पहले विक्रेता को लिखें', 'A written complaint creates a record.', 'लिखित शिकायत से रिकॉर्ड बनता है।', 'Email or message the seller with order ID, bill and what you want (refund/replacement). Give them a few days.', 'ऑर्डर आईडी, बिल और माँग (रिफंड/बदलाव) के साथ विक्रेता को लिखें।', [], 'Today', 'आज'),
      S('Contact the National Consumer Helpline', 'राष्ट्रीय उपभोक्ता हेल्पलाइन से संपर्क करें', 'NCH mediates many complaints before they reach a commission.', 'NCH कई शिकायतें सुलझाने में मदद करती है।', 'Call 1915 / 1800-11-4000 (8 AM – 8 PM) or WhatsApp +91 8800001915, or register on consumerhelpline.gov.in.', '1915 / 1800-11-4000 (सुबह 8 – रात 8) या WhatsApp +91 8800001915।', ['nch'], 'If no reply in 3 days', '3 दिन में जवाब न मिले तो'),
      S('Keep every document', 'हर दस्तावेज़ रखें', 'Bills, screenshots and the docket number matter later.', 'बिल, स्क्रीनशॉट और डॉकेट नंबर बाद में काम आते हैं।', 'Save them in this report. We do not promise legal outcomes; for a consumer commission case consider legal advice.', 'इन्हें रिपोर्ट में सहेजें। हम कानूनी परिणाम का वादा नहीं करते।', [], 'Ongoing', 'लगातार'),
    ] },
];

/** Urgent / dangerous triggers: safety guidance replaces the ordinary 3-step plan. */
export const URGENT: { kw: string[]; kind: 'selfharm' | 'medical' | 'fire' | 'violence' }[] = [
  { kind: 'selfharm', kw: ['suicide', 'kill myself', 'end my life', 'want to die', 'self harm', 'khudkushi', 'aatmhatya', 'mar jaana', 'आत्महत्या', 'खुदकुशी', 'मरना चाहता', 'मरना चाहती'] },
  { kind: 'medical', kw: ['heart attack', 'not breathing', 'unconscious', 'heavy bleeding', 'bleeding a lot', 'snake bite', 'poison', 'stroke', 'behosh', 'बेहोश', 'साँस नहीं', 'खून बह', 'सांप ने काटा'] },
  { kind: 'fire', kw: ['fire', 'aag', 'gas leak', 'building collapse', 'आग', 'गैस लीक'] },
  { kind: 'violence', kw: ['attack', 'attacking', 'being beaten', 'kidnap', 'assault', 'knife', 'gun', 'maar raha', 'मार रहा', 'हमला', 'अपहरण'] },
];
