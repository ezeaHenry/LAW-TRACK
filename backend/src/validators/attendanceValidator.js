import { body } from 'express-validator';

export const startSessionValidator = [
  body('courseId')
    .notEmpty()
    .withMessage('Course ID is required')
    .isMongoId()
    .withMessage('Invalid course ID'),
  body('durationMinutes')
    .optional()
    .isInt({ min: 5, max: 300 })
    .withMessage('Duration must be between 5 and 300 minutes'),
  body('location')
    .optional()
    .trim(),
  body('geofenceLat')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Invalid latitude'),
  body('geofenceLng')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Invalid longitude'),
  body('geofenceRadius')
    .optional()
    .isInt({ min: 10, max: 1000 })
    .withMessage('Radius must be between 10 and 1000 meters'),
];

export const recordAttendanceValidator = [
  body('sessionToken')
    .notEmpty()
    .withMessage('Session token is required')
    .isLength({ min: 32, max: 128 })
    .withMessage('Invalid session token'),
  body('locationLat')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Invalid latitude'),
  body('locationLng')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Invalid longitude'),
];
