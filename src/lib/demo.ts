// Clearly labelled FICTIONAL demonstration reports (synthetic data – no real people or places).
import { INTENTS } from './kb';
import { localise } from './engine';
import type { Report } from './store';
import { photo } from './photos';

const items: [string, Report['input'], number, number, string, string, string?][] = [
  ['pothole', 'image', 1, 1, 'Big pothole near the bus stop on the main road, scooters keep slipping since last week.', 'मुख्य सड़क पर बस स्टॉप के पास बड़ा गड्ढा, पिछले सप्ताह से स्कूटर फिसल रहे हैं।', 'pothole'],
  ['garbage', 'voice', 3, 2, 'Kachra 5 din se nahi utha, gali ke kone pe dher lag gaya hai.', 'कचरा 5 दिन से नहीं उठा, गली के कोने पर ढेर लग गया है।', 'garbage'],
  ['scholarship', 'text', 5, 3, 'I am in class 11 and my family cannot pay the coaching and school fees this year.', 'मैं कक्षा 11 में हूँ और इस साल परिवार फीस नहीं भर पा रहा।'],
  ['stress', 'voice', 6, 1, 'Board exams are close and I feel very stressed, cannot sleep properly.', 'बोर्ड परीक्षा पास है, बहुत तनाव है, ठीक से नींद नहीं आती।'],
  ['cyber', 'text', 8, 3, 'Got a fake KYC call, shared OTP and 4,000 rupees were deducted from my account yesterday.', 'फ़र्ज़ी KYC कॉल आया, OTP बताया और कल खाते से 4,000 रुपये कट गए।'],
  ['water', 'image', 10, 0, 'Water pipeline leaking on the colony road for 3 days, clean water is being wasted.', 'कॉलोनी की सड़क पर 3 दिन से पाइपलाइन लीक है, साफ़ पानी बह रहा है।', 'leak'],
  ['mosquito', 'text', 13, 2, 'Lots of mosquitoes because of stagnant water in the empty plot next to our school.', 'स्कूल के पास खाली प्लॉट में रुके पानी से बहुत मच्छर हैं।'],
  ['streetlight', 'voice', 15, 1, 'Street light on the lane to the market has been off for two weeks, it is very dark at night.', 'बाज़ार वाली गली की स्ट्रीट लाइट दो हफ़्ते से बंद है, रात में बहुत अंधेरा रहता है।', 'streetlight'],
  ['pollution', 'image', 18, 0, 'Someone burns garbage every evening near the park, smoke everywhere.', 'पार्क के पास रोज़ शाम कोई कचरा जलाता है, हर तरफ़ धुआँ।', 'garbage2'],
  ['consumer', 'text', 21, 3, 'Online order arrived defective and the seller is not giving a refund for 10 days.', 'ऑनलाइन ऑर्डर खराब आया, विक्रेता 10 दिन से रिफंड नहीं दे रहा।'],
  ['drain', 'voice', 24, 3, 'Naali jam hai, baarish ka paani ghar ke saamne bhar jaata hai.', 'नाली जाम है, बारिश का पानी घर के सामने भर जाता है।', 'drain'],
  ['learning', 'text', 27, 2, 'No maths teacher in our government school since October.', 'हमारे सरकारी स्कूल में अक्टूबर से गणित शिक्षक नहीं हैं।'],
];

export function demoReports(owner: string, lang: 'en' | 'hi'): Report[] {
  return items.map(([intentId, input, daysAgo, done, en, hi, img], n) => {
    const it = INTENTS.find((i) => i.id === intentId)!;
    const at = new Date(Date.now() - daysAgo * 86400000 - n * 3600000).toISOString();
    const steps = localise(it, lang).map((s, i) => ({ ...s, done: i < done, doneAt: i < done ? at : undefined }));
    return {
      id: `DEMO-${String(n + 1).padStart(3, '0')}`, owner, title: lang === 'hi' ? it.titleh : it.title, description: lang === 'hi' ? hi : en,
      cat: it.cat, cats: [it.cat, ...(it.also || [])], createdAt: at, updatedAt: at, input, language: input === 'voice' && /[a-z]/.test(en) && intentId.match(/garbage|drain/) ? 'Hinglish' : lang === 'hi' ? 'Hindi (Devanagari)' : 'English',
      engine: 'rules', steps, status: done === 3 ? 'completed' : done ? 'in_progress' : 'open', demo: true,
      image: img ? photo(img as any, 800) : undefined, imageNote: img ? 'Illustrative stock photo (Unsplash), not citizen evidence.' : undefined,
    } as Report;
  });
}
