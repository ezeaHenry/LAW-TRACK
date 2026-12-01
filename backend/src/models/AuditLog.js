import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  action: {
    type: String,
    required: true,
    enum: [
      'USER_CREATED',
      'USER_UPDATED',
      'USER_DELETED',
      'USER_SUSPENDED',
      'USER_ACTIVATED',
      'STUDENT_IMPORTED',
      'COURSE_CREATED',
      'COURSE_UPDATED',
      'COURSE_DELETED',
      'LECTURER_ASSIGNED',
      'ATTENDANCE_SESSION_STARTED',
      'ATTENDANCE_SESSION_CLOSED',
      'ATTENDANCE_RECORDED',
      'ATTENDANCE_MODIFIED',
      'REPORT_GENERATED',
      'LOGIN_ATTEMPT',
      'PASSWORD_CHANGED',
      'PASSKEY_REGISTERED',
      'PASSKEY_REMOVED',
    ],
  },
  entityType: {
    type: String,
    required: true,
  },
  entityId: {
    type: String,
  },
  description: {
    type: String,
    required: true,
  },
  ipAddress: {
    type: String,
  },
  userAgent: {
    type: String,
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
  },
}, {
  timestamps: true,
});

// Indexes
auditLogSchema.index({ userId: 1 });
auditLogSchema.index({ action: 1 });
auditLogSchema.index({ entityType: 1 });
auditLogSchema.index({ createdAt: 1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

export default AuditLog;
