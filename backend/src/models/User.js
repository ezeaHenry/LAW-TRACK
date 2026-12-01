import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: false,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
  },
  passwordHash: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['ADMIN', 'LECTURER', 'STUDENT'],
    required: true,
  },
  accountStatus: {
    type: String,
    enum: ['ACTIVE', 'SUSPENDED', 'DEACTIVATED', 'PENDING_ACTIVATION'],
    default: 'PENDING_ACTIVATION',
  },
  lastLoginAt: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Index for faster queries (email already has unique: true, no need for duplicate index)
userSchema.index({ role: 1 });
userSchema.index({ accountStatus: 1 });

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Method to hash password (static method)
userSchema.statics.hashPassword = async function(password) {
  return bcrypt.hash(password, 12);
};

const User = mongoose.model('User', userSchema);

export default User;
