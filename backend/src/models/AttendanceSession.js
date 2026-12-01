import mongoose from 'mongoose';

const attendanceSessionSchema = new mongoose.Schema({
  sessionToken: {
    type: String,
    required: true,
    unique: true,
  },
  qrRotatesAt: {
    type: Date,
  },
  qrRotationSeconds: {
    type: Number,
    default: 30,
    min: 10,
    max: 300,
  },
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: true,
  },
  lecturerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lecturer',
    required: true,
  },
  academicSessionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AcademicSession',
    required: true,
  },
  // Session Configuration
  startTime: {
    type: Date,
    default: Date.now,
  },
  endTime: {
    type: Date,
  },
  durationMinutes: {
    type: Number,
    default: 60,
    min: 5,
    max: 300,
  },
  location: {
    type: String,
    trim: true,
  },
  geofenceLat: {
    type: Number,
  },
  geofenceLng: {
    type: Number,
  },
  geofenceRadius: {
    type: Number, // in meters
  },
  status: {
    type: String,
    enum: ['ACTIVE', 'CLOSED', 'CANCELLED'],
    default: 'ACTIVE',
  },
}, {
  timestamps: true,
});

// Indexes (sessionToken already has unique: true, no need for duplicate index)
attendanceSessionSchema.index({ courseId: 1 });
attendanceSessionSchema.index({ lecturerId: 1 });
attendanceSessionSchema.index({ status: 1 });
attendanceSessionSchema.index({ startTime: 1 });

const AttendanceSession = mongoose.model('AttendanceSession', attendanceSessionSchema);

export default AttendanceSession;
