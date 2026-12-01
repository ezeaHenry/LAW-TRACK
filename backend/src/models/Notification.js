import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  recipientUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  message: { type: String, required: true, trim: true },
  type: { type: String, enum: ['ATTENDANCE', 'ACCOUNT', 'COURSE', 'ANNOUNCEMENT', 'SYSTEM'], default: 'SYSTEM' },
  entityType: { type: String, trim: true },
  entityId: { type: String, trim: true },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date },
}, { timestamps: true });

notificationSchema.index({ recipientUserId: 1, isRead: 1, createdAt: -1 });

export default mongoose.model('Notification', notificationSchema);
