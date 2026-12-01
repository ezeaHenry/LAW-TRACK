import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  matricNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
  },
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  middleName: {
    type: String,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  phoneNumber: {
    type: String,
    required: true,
    trim: true,
  },
  gender: {
    type: String,
    enum: ['MALE', 'FEMALE'],
    required: true,
  },
  profilePicture: {
    type: String,
  },
  dateOfBirth: { type: Date },
  // Academic Information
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
  currentSessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AcademicSession',
    required: true,
  },
  currentSemester: {
    type: String,
    enum: ['FIRST', 'SECOND'],
    default: 'FIRST',
  },
  // Account Status
  accountActivated: {
    type: Boolean,
    default: false,
  },
  activatedAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Indexes (matricNumber and userId already have unique: true, no need for duplicate index)
studentSchema.index({ departmentId: 1 });
studentSchema.index({ academicLevelId: 1 });
studentSchema.index({ currentSessionId: 1 });
studentSchema.index({ accountActivated: 1 });

const Student = mongoose.model('Student', studentSchema);

export default Student;
