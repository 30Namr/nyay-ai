import { useState, useEffect } from 'react';
const T = {
  en: { title: 'Nyay AI', sub: 'Register a case. AI matches laws, estimates the fine and lists missing evidence. The final decision is always the judge’s.',
    type: 'Case type', cats: { traffic: 'Traffic', theft: 'Theft', family: 'Family / Couple', scam: 'Digital scam' },
    ctitle: 'Title', ph: 'e.g. Jumped a red light', desc: 'What happened (in detail)', loc: 'Location', date: 'Date', parties: 'Parties (names / vehicle no.)',
    files: 'Documents / photos / videos (max 5 MB each)', submit: 'Submit case', busy: 'Analysing...', analysis: 'Analysis', fine: 'Fine', est: 'Estimated fine',
    none: 'No matching law found. Add more detail to the description.', need: 'Evidence needed', status: 'Status', note: 'This is only an aid. The judge’s decision is final.',
    pending: 'Pending judge review' },
  hi: { title: 'न्याय AI', sub: 'अपना केस दर्ज करें। AI कानून मिलाकर जुर्माने का अनुमान और ज़रूरी सबूत बताएगा। अंतिम फैसला हमेशा जज का होगा।',
    type: 'केस का प्रकार', cats: { traffic: 'ट्रैफिक', theft: 'चोरी', family: 'परिवार / पति-पत्नी', scam: 'डिजिटल स्कैम' },
    ctitle: 'शीर्षक', ph: 'जैसे: रेड लाइट जंप की', desc: 'क्या हुआ (विस्तार से)', loc: 'जगह', date: 'तारीख', parties: 'पक्ष (नाम / गाड़ी नंबर)',
    files: 'दस्तावेज़ / फोटो / वीडियो (हर फाइल अधिकतम 5 MB)', submit: 'केस जमा करें', busy: 'विश्लेषण हो रहा है...', analysis: 'विश्लेषण', fine: 'जुर्माना', est: 'अनुमानित जुर्माना',
    none: 'कोई मिलता-जुलता कानून नहीं मिला। विवरण में और जानकारी लिखें।', need: 'ज़रूरी सबूत', status: 'स्थिति', note: 'यह सिर्फ सहायता है। जज का फैसला अंतिम होगा।',
    pending: 'जज की समीक्षा लंबित' }
};
export default function App() {
  const [lang, setLang] = useState(() => localStorage.getItem('lang') || (navigator.language.startsWith('hi') ? 'hi' : 'en'));
  const [res, setRes] = useState(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const t = T[lang], hi = lang === 'hi', n = x => x.toLocaleString('en-IN');
  useEffect(() => { localStorage.setItem('lang', lang); document.documentElement.lang = lang; document.title = t.title; }, [lang]);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const r = await fetch('/api/cases', { method: 'POST', body: new FormData(e.target) });
      if (!r.ok) throw new Error((await r.json()).error); setRes(await r.json());
    } catch (x) { setErr(x.message); } setBusy(false);
  }
  const min = res?.matchedLaws.reduce((s, l) => s + l.fineMin, 0), max = res?.matchedLaws.reduce((s, l) => s + l.fineMax, 0);
  const need = res && (hi && res.missingEvidenceHi?.length ? res.missingEvidenceHi : res.missingEvidence);
  return (<main>
    <div className="top"><h1>{t.title}</h1>
      <div className="lang" role="group" aria-label="Language">
        <button type="button" aria-pressed={!hi} onClick={() => setLang('en')}>English</button>
        <button type="button" aria-pressed={hi} onClick={() => setLang('hi')}>हिंदी</button></div></div>
    <p className="sub">{t.sub}</p>
    <form onSubmit={submit}>
      <input type="hidden" name="lang" value={lang} />
      <label>{t.type}<select name="category">{Object.entries(t.cats).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label>{t.ctitle}<input name="title" required placeholder={t.ph} /></label>
      <label>{t.desc}<textarea name="description" rows="5" required /></label>
      <label>{t.loc}<input name="location" /></label>
      <label>{t.date}<input name="incidentDate" type="date" /></label>
      <label>{t.parties}<input name="parties" /></label>
      <label>{t.files}<input name="evidence" type="file" multiple /></label>
      <button className="go" disabled={busy}>{busy ? t.busy : t.submit}</button>
      {err && <p className="err">{err}</p>}
    </form>
    {res && <section className="out">
      <h2>{t.analysis}</h2>
      {res.matchedLaws.length ? <>
        <ul>{res.matchedLaws.map(l => <li key={l.section}><b>{l.act}, Sec {l.section}</b>: {hi && l.titleHi ? l.titleHi : l.title}<br />
          {t.fine}: ₹{n(l.fineMin)}{l.fineMax !== l.fineMin && `–₹${n(l.fineMax)}`} · {hi && l.imprisonmentHi ? l.imprisonmentHi : l.imprisonment}</li>)}</ul>
        {max > 0 && <p><b>{t.est}: ₹{n(min)}–₹{n(max)}</b></p>}
      </> : <p>{t.none}</p>}
      {need.length > 0 && <p><b>{t.need}:</b> {need.join(', ')}</p>}
      <pre>{res.aiSummary}</pre>
      <p className="note">{t.status}: {t.pending}. {t.note}</p>
    </section>}
  </main>);
}
