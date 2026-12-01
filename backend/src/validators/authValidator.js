import { body } from 'express-validator';

export const loginValidator = [
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('matricNumber')
    .optional()
    .isLength({ min: 6, max: 20 })
    .withMessage('Matric number must be between 6 and 20 characters')
    .trim(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
];

export const changePasswordValidator = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters'),
];

export const activateAccountValidator = [
  body('matricNumber')
    .notEmpty()
    .withMessage('Matriculation number is required')
    .isLength({ min: 6, max: 20 })
    .withMessage('Matric number must be between 6 and 20 characters')
    .trim(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
];

export const studentRegistrationValidator = [
  body('firstName')
    .notEmpty()
    .withMessage('First name is required')
    .trim(),
  body('lastName')
    .notEmpty()
    .withMessage('Last name is required')
    .trim(),
  body('middleName')
    .optional()
    .trim(),
  body('matricNumber')
    .notEmpty()
    .withMessage('Matriculation number is required')
    .isLength({ min: 6, max: 20 })
    .withMessage('Matric number must be between 6 and 20 characters')
    .trim(),
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),
  body('phoneNumber')
    .notEmpty()
    .withMessage('Phone number is required')
    .trim(),
  body('gender')
    .notEmpty()
    .withMessage('Gender is required')
    .isIn(['MALE', 'FEMALE'])
    .withMessage('Gender must be MALE or FEMALE'),
  body('academicLevel')
    .notEmpty()
    .withMessage('Academic level is required')
    .isIn(['100', '200', '300', '400', '500'])
    .withMessage('Academic level must be 100, 200, 300, 400, or 500'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('Please confirm your password')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
];
