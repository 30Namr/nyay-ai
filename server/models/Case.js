import mongoose from 'mongoose';
export default mongoose.models.Case || mongoose.model('Case', new mongoose.Schema({
  title: String, category: String, description: String, location: String,
  incidentDate: Date, parties: String,
  evidence: [{ name: String, mimeType: String, size: Number }],
  matchedLaws: [{ act: String, section: String, title: String, fineMin: Number, fineMax: Number, imprisonment: String, titleHi: String, imprisonmentHi: String }],
  missingEvidence: [String], missingEvidenceHi: [String], lang: String, aiSummary: String,
  status: { type: String, default: 'pending_judge_review' }
}, { timestamps: true }));
