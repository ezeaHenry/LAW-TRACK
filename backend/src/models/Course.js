import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  title: {
    type: String,
    required: true,
    trim: true,
  },
  creditUnits: {
    type: Number,
    required: true,
    min: 1,
    max: 10,
  },
  description: {
    type: String,
    trim: true,
  },
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: true,
  },
  academicLevelId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AcademicLevel',
    required: true,
  },
  academicSessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AcademicSession',
    required: true,
  },
  semester: {
    type: String,
    enum: ['FIRST', 'SECOND'],
    default: 'FIRST',
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'INACTIVE'],
    default: 'ACTIVE',
  },
}, {
  timestamps: true,
});

// Indexes (code already has unique: true, no need for duplicate index)
courseSchema.index({ departmentId: 1 });
courseSchema.index({ academicLevelId: 1 });
courseSchema.index({ academicSessionId: 1 });

const Course = mongoose.model('Course', courseSchema);

export default Course;
