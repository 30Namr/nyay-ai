import express from 'express'; import cors from 'cors'; import mongoose from 'mongoose'; import multer from 'multer';
import Law from './models/Law.js'; import Case from './models/Case.js';
const app = express(); app.use(cors(), express.json());
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5e6 } });
let conn; // cached for serverless
app.use(async (_q, _s, next) => { try { conn ||= mongoose.connect(process.env.MONGODB_URI); await conn; next(); } catch (e) { next(e); } });

app.get('/api/laws', async (q, r) => r.json(await Law.find(q.query.category ? { category: q.query.category } : {})));

async function aiSummary(c, laws, lang) {
  const hi = lang === 'hi';
  if (!process.env.ANTHROPIC_API_KEY) return hi ? 'AI सारांश बंद है (ANTHROPIC_API_KEY सेट करें)।' : 'AI summary is off (set ANTHROPIC_API_KEY).';
  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: 'claude-sonnet-4-6', max_tokens: 800,
        system: 'You assist an Indian judge. Use ONLY the provided laws. Summarise facts, applicable sections, evidence strength, gaps. Never give a final verdict; the judge decides. Reply in ' + (hi ? 'simple Hindi (Devanagari script)' : 'simple English') + '.',
        messages: [{ role: 'user', content: JSON.stringify({ case: c, laws }) }] }) });
    return (await res.json()).content?.[0]?.text || (hi ? 'सारांश नहीं बन पाया।' : 'Could not generate summary.');
  } catch { return (hi ? 'AI सारांश विफल रहा।' : 'AI summary failed.'); }
}

app.post('/api/cases', upload.array('evidence', 8), async (q, r) => {
  const b = q.body, text = `${b.title} ${b.description}`.toLowerCase();
  const laws = (await Law.find({ category: b.category })).filter(l => l.keywords.some(k => text.includes(k.toLowerCase())));
  const files = (q.files || []).map(f => ({ name: f.originalname, mimeType: f.mimetype, size: f.size }));
  const matchedLaws = laws.map(l => ({ act: l.act, section: l.section, title: l.title, fineMin: l.fineMin, fineMax: l.fineMax, imprisonment: l.imprisonment, titleHi: l.titleHi, imprisonmentHi: l.imprisonmentHi }));
  const missingEvidence = files.length ? [] : [...new Set(laws.flatMap(l => l.evidenceNeeded))];
  const missingEvidenceHi = files.length ? [] : [...new Set(laws.flatMap(l => l.evidenceHi || []))];
  const doc = await Case.create({ ...b, evidence: files, matchedLaws, missingEvidence, missingEvidenceHi, aiSummary: await aiSummary(b, matchedLaws, b.lang) });
  r.json(doc);
});
app.get('/api/cases/:id', async (q, r) => r.json(await Case.findById(q.params.id)));
app.use((e, _q, r, _n) => r.status(500).json({ error: e.message }));
export default app;
