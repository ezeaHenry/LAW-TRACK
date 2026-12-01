import mongoose from 'mongoose';

const lecturerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  staffId: {
    type: String,
    unique: true,
    sparse: true,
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
  title: {
    type: String,
    trim: true,
    enum: ['Prof', 'Dr', 'Mr', 'Mrs', 'Miss', ''],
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
    required: true,
  },
  gender: {
    type: String,
    enum: ['MALE', 'FEMALE', ''],
    default: '',
  },
  residentialAddress: {
    type: String,
    trim: true,
  },
  qualification: {
    type: String,
    trim: true,
  },
  rank: {
    type: String,
    trim: true,
  },
  employmentStatus: {
    type: String,
    enum: ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INACTIVE'],
    default: 'FULL_TIME',
  },
  dateOfAppointment: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Indexes (staffId and userId already have unique: true, no need for duplicate index)
lecturerSchema.index({ departmentId: 1 });

const Lecturer = mongoose.model('Lecturer', lecturerSchema);

export default Lecturer;
