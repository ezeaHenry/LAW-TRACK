import mongoose from 'mongoose';

const courseAssignmentSchema = new mongoose.Schema({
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
}, {
  timestamps: true,
});

// Compound unique index - one lecturer per course assignment
courseAssignmentSchema.index({ courseId: 1, lecturerId: 1 }, { unique: true });
courseAssignmentSchema.index({ lecturerId: 1 });
courseAssignmentSchema.index({ courseId: 1 });

const CourseAssignment = mongoose.model('CourseAssignment', courseAssignmentSchema);

export default CourseAssignment;
