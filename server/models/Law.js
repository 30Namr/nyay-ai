import mongoose from 'mongoose';
export default mongoose.models.Law || mongoose.model('Law', new mongoose.Schema({
  act: String, section: String, title: String,
  category: { type: String, enum: ['traffic','theft','family','scam'] },
  keywords: [String], description: String,
  fineMin: { type: Number, default: 0 }, fineMax: { type: Number, default: 0 },
  imprisonment: String, evidenceNeeded: [String],
  titleHi: String, imprisonmentHi: String, evidenceHi: [String]
}));
