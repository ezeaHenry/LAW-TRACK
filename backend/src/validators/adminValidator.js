import { body } from 'express-validator';

export const createDepartmentValidator = [
  body('name')
    .notEmpty()
    .withMessage('Department name is required')
    .trim(),
  body('code')
    .notEmpty()
    .withMessage('Department code is required')
    .isLength({ min: 2, max: 10 })
    .withMessage('Code must be between 2 and 10 characters')
    .trim(),
  body('faculty')
    .optional()
    .trim(),
  body('description')
    .optional()
    .trim(),
];

export const createAcademicLevelValidator = [
  body('name')
    .notEmpty()
    .withMessage('Level name is required')
    .trim(),
  body('level')
    .notEmpty()
    .withMessage('Level number is required')
    .isInt({ min: 100, max: 900 })
    .withMessage('Level must be between 100 and 900'),
  body('description')
    .optional()
    .trim(),
];

export const createAcademicSessionValidator = [
  body('name')
    .notEmpty()
    .withMessage('Session name is required')
    .trim(),
  body('startDate')
    .notEmpty()
    .withMessage('Start date is required')
    .isISO8601()
    .withMessage('Invalid start date'),
  body('endDate')
    .notEmpty()
    .withMessage('End date is required')
    .isISO8601()
    .withMessage('Invalid end date'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

export const createCourseValidator = [
  body('code')
    .notEmpty()
    .withMessage('Course code is required')
    .isLength({ min: 3, max: 20 })
    .withMessage('Code must be between 3 and 20 characters')
    .trim(),
  body('title')
    .notEmpty()
    .withMessage('Course title is required')
    .trim(),
  body('creditUnits')
    .notEmpty()
    .withMessage('Credit units are required')
    .isInt({ min: 1, max: 10 })
    .withMessage('Credit units must be between 1 and 10'),
  body('departmentId')
    .notEmpty()
    .withMessage('Department ID is required')
    .isMongoId()
    .withMessage('Invalid department ID'),
  body('academicLevelId')
    .notEmpty()
    .withMessage('Academic level ID is required')
    .isMongoId()
    .withMessage('Invalid academic level ID'),
  body('academicSessionId')
    .notEmpty()
    .withMessage('Academic session ID is required')
    .isMongoId()
    .withMessage('Invalid academic session ID'),
  body('description')
    .optional()
    .trim(),
];

export const assignLecturerValidator = [
  body('courseId')
    .notEmpty()
    .withMessage('Course ID is required')
    .isMongoId()
    .withMessage('Invalid course ID'),
  body('lecturerId')
    .notEmpty()
    .withMessage('Lecturer ID is required')
    .isMongoId()
    .withMessage('Invalid lecturer ID'),
];

export const updateStudentStatusValidator = [
  body('accountStatus')
    .notEmpty()
    .withMessage('Account status is required')
    .isIn(['ACTIVE', 'SUSPENDED', 'DEACTIVATED'])
    .withMessage('Invalid account status'),
];
