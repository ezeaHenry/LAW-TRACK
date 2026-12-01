import mongoose from 'mongoose';

const passkeyCredentialSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  credentialId: {
    type: String,
    required: true,
    unique: true,
  },
  publicKey: {
    type: String,
    required: true,
  },
  counter: {
    type: Number,
    default: 0,
  },
  transports: {
    type: [String],
    default: [],
  },
  deviceType: {
    type: String,
    enum: ['singleDevice', 'multiDevice'],
  },
  backupEligible: {
    type: Boolean,
    default: false,
  },
  backupState: {
    type: Boolean,
    default: false,
  },
}, {
  timestamps: true,
});

// Indexes (credentialId already has unique: true, no need for duplicate index)
passkeyCredentialSchema.index({ userId: 1 });

const PasskeyCredential = mongoose.model('PasskeyCredential', passkeyCredentialSchema);

export default PasskeyCredential;
