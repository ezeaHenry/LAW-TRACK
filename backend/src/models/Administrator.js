import mongoose from 'mongoose';

const administratorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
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
  phoneNumber: {
    type: String,
    trim: true,
  },
  profilePicture: {
    type: String,
  },
  departmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
  },
}, {
  timestamps: true,
});

// Indexes (userId already has unique: true, no need for duplicate index)
administratorSchema.index({ departmentId: 1 });

const Administrator = mongoose.model('Administrator', administratorSchema);

export default Administrator;
