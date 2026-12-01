import express from 'express';
import {
  getStudentProfile,
  activateAccount,
  getStudentCourses,
  getAttendanceHistory,
  getAttendanceStats,
} from '../controllers/studentController.js';
import { authenticate, studentOnly } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { activateAccountValidator } from '../validators/authValidator.js';

const router = express.Router();

// Public route for account activation
router.post('/activate', activateAccountValidator, validate, activateAccount);

// Protected student routes
router.get('/profile', authenticate, studentOnly, getStudentProfile);
router.get('/courses', authenticate, studentOnly, getStudentCourses);
router.get('/attendance', authenticate, studentOnly, getAttendanceHistory);
router.get('/attendance/stats', authenticate, studentOnly, getAttendanceStats);

export default router;
