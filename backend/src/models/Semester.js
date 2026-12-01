import mongoose from 'mongoose';

const semesterSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, enum: ['FIRST', 'SECOND'] },
  academicSessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'AcademicSession', required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  isActive: { type: Boolean, default: false },
}, { timestamps: true });

semesterSchema.index({ academicSessionId: 1, name: 1 }, { unique: true });

export default mongoose.model('Semester', semesterSchema);
