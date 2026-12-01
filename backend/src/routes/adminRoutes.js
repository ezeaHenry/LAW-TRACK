import express from 'express';
import {
  getDashboardStats,
  createDepartment,
  getDepartments,
  createAcademicLevel,
  getAcademicLevels,
  createAcademicSession,
  getAcademicSessions,
  createCourse,
  getCourses,
  assignLecturerToCourse,
  getStudents,
  getLecturers,
  updateStudentStatus,
  getAuditLogs,
  importStudentsCSV,
  createLecturer,
  updateLecturerStatus,
  removeLecturerCourseAssignment,
  updateCourse,
  updateDepartment,
  getManagementOverview,
  getReportsAnalytics,
  createStudent,
} from '../controllers/adminController.js';
import { authenticate, adminOnly } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { uploadCSV } from '../middleware/uploadMiddleware.js';
import {
  createDepartmentValidator,
  createAcademicLevelValidator,
  createAcademicSessionValidator,
  createCourseValidator,
  assignLecturerValidator,
  updateStudentStatusValidator,
} from '../validators/adminValidator.js';

const router = express.Router();

// Dashboard
router.get('/dashboard/stats', authenticate, adminOnly, getDashboardStats);

// Departments
router.post('/departments', authenticate, adminOnly, createDepartmentValidator, validate, createDepartment);
router.get('/departments', authenticate, adminOnly, getDepartments);
router.put('/departments/:departmentId', authenticate, adminOnly, updateDepartment);

// Academic Levels
router.post('/academic-levels', authenticate, adminOnly, createAcademicLevelValidator, validate, createAcademicLevel);
router.get('/academic-levels', authenticate, adminOnly, getAcademicLevels);

// Academic Sessions
router.post('/academic-sessions', authenticate, adminOnly, createAcademicSessionValidator, validate, createAcademicSession);
router.get('/academic-sessions', authenticate, adminOnly, getAcademicSessions);

// Courses
router.post('/courses', authenticate, adminOnly, createCourseValidator, validate, createCourse);
router.get('/courses', authenticate, adminOnly, getCourses);
router.post('/courses/assign-lecturer', authenticate, adminOnly, assignLecturerValidator, validate, assignLecturerToCourse);
router.put('/courses/:courseId', authenticate, adminOnly, updateCourse);

// Students
router.post('/students/import', authenticate, adminOnly, uploadCSV.single('file'), importStudentsCSV);
router.get('/students', authenticate, adminOnly, getStudents);
router.put('/students/:studentId/status', authenticate, adminOnly, updateStudentStatusValidator, validate, updateStudentStatus);
router.post('/students', authenticate, adminOnly, createStudent);

// Lecturers
router.post('/lecturers', authenticate, adminOnly, createLecturer);
router.get('/lecturers', authenticate, adminOnly, getLecturers);
router.put('/lecturers/:lecturerId/status', authenticate, adminOnly, updateLecturerStatus);
router.delete('/courses/:courseId/lecturers/:lecturerId', authenticate, adminOnly, removeLecturerCourseAssignment);

// Audit Logs
router.get('/audit-logs', authenticate, adminOnly, getAuditLogs);

// Management Overview & Reports Analytics
router.get('/management/overview', authenticate, adminOnly, getManagementOverview);
router.get('/reports/analytics', authenticate, adminOnly, getReportsAnalytics);

export default router;
