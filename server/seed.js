import 'dotenv/config'; import mongoose from 'mongoose'; import Law from './models/Law.js';
const MV = 'Motor Vehicles (Amendment) Act, 2019', BNS = 'Bharatiya Nyaya Sanhita, 2023';
const laws = [
 { act: MV, section: '184', title: 'Dangerous driving / red light jumping', category: 'traffic', keywords: ['red light','signal','dangerous','rash','wrong side'], fineMin: 1000, fineMax: 5000, imprisonment: 'Up to 6 months (1st offence)', evidenceNeeded: ['Photo/video', 'Location', 'Vehicle number'] },
 { act: MV, section: '185', title: 'Drunk driving', category: 'traffic', keywords: ['drunk','alcohol','sharab'], fineMin: 10000, fineMax: 10000, imprisonment: 'Up to 6 months', evidenceNeeded: ['Breathalyser report', 'Vehicle number'] },
 { act: MV, section: '194D', title: 'Riding without helmet', category: 'traffic', keywords: ['helmet'], fineMin: 1000, fineMax: 1000, imprisonment: 'License disqualification 3 months', evidenceNeeded: ['Photo/video', 'Vehicle number'] },
 { act: MV, section: '194B', title: 'No seat belt', category: 'traffic', keywords: ['seat belt','seatbelt'], fineMin: 1000, fineMax: 1000, imprisonment: 'None', evidenceNeeded: ['Photo/video'] },
 { act: MV, section: '181', title: 'Driving without licence', category: 'traffic', keywords: ['licence','license'], fineMin: 5000, fineMax: 5000, imprisonment: 'Up to 3 months', evidenceNeeded: ['Driver ID', 'Vehicle number'] },
 { act: MV, section: '196', title: 'Driving without insurance', category: 'traffic', keywords: ['insurance'], fineMin: 2000, fineMax: 2000, imprisonment: 'Up to 3 months', evidenceNeeded: ['Vehicle RC', 'Insurance status'] },
 { act: MV, section: '183', title: 'Over-speeding', category: 'traffic', keywords: ['speed','overspeed'], fineMin: 1000, fineMax: 2000, imprisonment: 'None', evidenceNeeded: ['Speed camera record'] },
 { act: BNS, section: '303', title: 'Theft', category: 'theft', keywords: ['chori','theft','stolen','snatch','pocket'], fineMin: 0, fineMax: 0, imprisonment: 'Up to 3 years and/or fine (court decides)', evidenceNeeded: ['FIR copy', 'CCTV', 'Item bill/proof of ownership'] },
 { act: BNS, section: '318', title: 'Cheating / fraud', category: 'scam', keywords: ['scam','fraud','cheat','fake','otp','upi'], fineMin: 0, fineMax: 0, imprisonment: 'Up to 7 years and fine (court decides)', evidenceNeeded: ['Bank statement', 'Chat/call screenshots', 'Transaction IDs'] },
 { act: 'Information Technology Act, 2000', section: '66D', title: 'Cheating by impersonation online', category: 'scam', keywords: ['online','phishing','impersonat','digital','fake call'], fineMin: 0, fineMax: 100000, imprisonment: 'Up to 3 years', evidenceNeeded: ['URL/app name', 'Screenshots', 'cybercrime.gov.in complaint no.'] },
 { act: BNS, section: '85', title: 'Cruelty by husband or relatives', category: 'family', keywords: ['dowry','cruelty','harass','domestic','dahej'], fineMin: 0, fineMax: 0, imprisonment: 'Up to 3 years and fine (court decides)', evidenceNeeded: ['Medical reports', 'Messages', 'Witness statements'] }
];
const HI = {
 '184': ['खतरनाक ड्राइविंग / रेड लाइट जंप', 'पहली बार में 6 महीने तक', ['फोटो/वीडियो','जगह','गाड़ी का नंबर'], ['रेड लाइट','सिग्नल','खतरनाक','तेज़ और लापरवाह']],
 '185': ['शराब पीकर गाड़ी चलाना', '6 महीने तक', ['ब्रेथएनालाइज़र रिपोर्ट','गाड़ी का नंबर'], ['शराब','नशे']],
 '194D': ['बिना हेलमेट सवारी', 'लाइसेंस 3 महीने के लिए निलंबित', ['फोटो/वीडियो','गाड़ी का नंबर'], ['हेलमेट']],
 '194B': ['सीट बेल्ट न लगाना', 'कोई नहीं', ['फोटो/वीडियो'], ['सीट बेल्ट']],
 '181': ['बिना लाइसेंस गाड़ी चलाना', '3 महीने तक', ['ड्राइवर की ID','गाड़ी का नंबर'], ['लाइसेंस']],
 '196': ['बिना बीमा गाड़ी चलाना', '3 महीने तक', ['गाड़ी की RC','बीमा की स्थिति'], ['बीमा']],
 '183': ['ओवर-स्पीडिंग', 'कोई नहीं', ['स्पीड कैमरा रिकॉर्ड'], ['स्पीड','तेज़ रफ्तार']],
 '303': ['चोरी', '3 साल तक और/या जुर्माना (कोर्ट तय करेगा)', ['FIR की कॉपी','CCTV','सामान का बिल/मालिकाना सबूत'], ['चोरी','छीना','जेबकतरी']],
 '318': ['धोखाधड़ी', '7 साल तक और जुर्माना (कोर्ट तय करेगा)', ['बैंक स्टेटमेंट','चैट/कॉल के स्क्रीनशॉट','ट्रांज़ैक्शन ID'], ['धोखा','ठगी','फर्जी','ओटीपी']],
 '66D': ['ऑनलाइन पहचान बदलकर धोखाधड़ी', '3 साल तक', ['URL/ऐप का नाम','स्क्रीनशॉट','cybercrime.gov.in शिकायत नंबर'], ['ऑनलाइन','फिशिंग','फर्जी कॉल']],
 '85': ['पति या रिश्तेदारों द्वारा क्रूरता', '3 साल तक और जुर्माना (कोर्ट तय करेगा)', ['मेडिकल रिपोर्ट','मैसेज','गवाहों के बयान'], ['दहेज','प्रताड़ना','घरेलू','मारपीट','क्रूरता']]
};
for (const l of laws) { const [t, i, e, k] = HI[l.section]; Object.assign(l, { titleHi: t, imprisonmentHi: i, evidenceHi: e }); l.keywords.push(...k); }
await mongoose.connect(process.env.MONGODB_URI); await Law.deleteMany({}); await Law.insertMany(laws);
console.log(`Seeded ${laws.length} laws`); process.exit();
