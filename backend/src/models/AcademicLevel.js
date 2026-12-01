import mongoose from 'mongoose';

const academicLevelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  level: {
    type: Number,
    required: true,
    unique: true,
    min: 100,
    max: 900,
  },
  description: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

// Indexes (level already has unique: true, no need for duplicate index)

const AcademicLevel = mongoose.model('AcademicLevel', academicLevelSchema);

export default AcademicLevel;
