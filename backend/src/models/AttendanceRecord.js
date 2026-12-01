import mongoose from 'mongoose';

const attendanceRecordSchema = new mongoose.Schema({
  sessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AttendanceSession',
    required: true,
  },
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
  // Attendance Details
  scannedAt: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['PRESENT', 'LATE', 'ABSENT', 'EXCUSED'],
    default: 'PRESENT',
  },
  ipAddress: {
    type: String,
  },
  userAgent: {
    type: String,
  },
  locationLat: {
    type: Number,
  },
  locationLng: {
    type: Number,
  },
  // Verification
  isVerified: {
    type: Boolean,
    default: true,
  },
  verificationNotes: {
    type: String,
    trim: true,
  },
}, {
  timestamps: true,
});

// Compound unique index - one attendance per student per session
attendanceRecordSchema.index(
  { sessionId: 1, studentId: 1 },
  { unique: true }
);
attendanceRecordSchema.index({ sessionId: 1 });
attendanceRecordSchema.index({ studentId: 1 });
attendanceRecordSchema.index({ courseId: 1 });
attendanceRecordSchema.index({ scannedAt: 1 });

const AttendanceRecord = mongoose.model('AttendanceRecord', attendanceRecordSchema);

export default AttendanceRecord;
