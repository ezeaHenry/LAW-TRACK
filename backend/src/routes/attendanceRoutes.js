import express from 'express';
import {
  startAttendanceSession,
  getSessionByToken,
  recordAttendance,
  closeAttendanceSession,
  getSessionAttendance,
  getActiveSessions,
  getSessionHistory,
  rotateAttendanceToken,
} from '../controllers/attendanceController.js';
import { authenticate, lecturerOnly, studentOnly } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { startSessionValidator, recordAttendanceValidator } from '../validators/attendanceValidator.js';
import { qrScanLimiter } from '../middleware/rateLimitMiddleware.js';

const router = express.Router();

// Public route to validate session token (for QR scanning)
router.get('/session/token/:token', getSessionByToken);

// Lecturer routes
router.post('/session/start', authenticate, lecturerOnly, startSessionValidator, validate, startAttendanceSession);
router.put('/session/:sessionId/close', authenticate, lecturerOnly, closeAttendanceSession);
router.get('/session/:sessionId/attendance', authenticate, lecturerOnly, getSessionAttendance);
router.get('/sessions/active', authenticate, lecturerOnly, getActiveSessions);
router.get('/sessions/history', authenticate, lecturerOnly, getSessionHistory);
router.put('/session/rotate', authenticate, lecturerOnly, rotateAttendanceToken);

// Student routes
router.post('/record', authenticate, studentOnly, qrScanLimiter, recordAttendanceValidator, validate, recordAttendance);

export default router;
