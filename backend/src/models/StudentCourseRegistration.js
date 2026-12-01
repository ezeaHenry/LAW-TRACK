import mongoose from 'mongoose';

const studentCourseRegistrationSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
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
    required: true,
  },
  registeredAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

// Compound unique index - prevent duplicate registration
studentCourseRegistrationSchema.index(
  { studentId: 1, courseId: 1, academicSessionId: 1, semester: 1 },
  { unique: true }
);
studentCourseRegistrationSchema.index({ studentId: 1 });
studentCourseRegistrationSchema.index({ courseId: 1 });
studentCourseRegistrationSchema.index({ academicSessionId: 1 });

const StudentCourseRegistration = mongoose.model('StudentCourseRegistration', studentCourseRegistrationSchema);

export default StudentCourseRegistration;
