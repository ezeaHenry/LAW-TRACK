import { USER_ROLES, HTTP_STATUS, ERROR_MESSAGES } from '../config/constants.js';

/**
 * Role-based authorization middleware
 * @param {...String} allowedRoles - Roles that are allowed to access the route
 */
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: ERROR_MESSAGES.UNAUTHORIZED,
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: ERROR_MESSAGES.FORBIDDEN,
      });
    }

    next();
  };
};

/**
 * Admin only middleware
 */
export const adminOnly = authorize(USER_ROLES.ADMIN);

/**
 * Lecturer only middleware
 */
export const lecturerOnly = authorize(USER_ROLES.LECTURER);

/**
 * Student only middleware
 */
export const studentOnly = authorize(USER_ROLES.STUDENT);

/**
 * Admin or Lecturer middleware
 */
export const adminOrLecturer = authorize(USER_ROLES.ADMIN, USER_ROLES.LECTURER);
