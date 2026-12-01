import express from 'express';
import {
  getLecturerProfile,
  getAssignedCourses,
  getCourseStudents,
} from '../controllers/lecturerController.js';
import { authenticate, lecturerOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/profile', authenticate, lecturerOnly, getLecturerProfile);
router.get('/courses', authenticate, lecturerOnly, getAssignedCourses);
router.get('/courses/:courseId/students', authenticate, lecturerOnly, getCourseStudents);

export default router;
