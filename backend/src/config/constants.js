// Application Constants

export const USER_ROLES = {
  ADMIN: 'ADMIN',
  LECTURER: 'LECTURER',
  STUDENT: 'STUDENT',
};

export const ACCOUNT_STATUS = {
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
  DEACTIVATED: 'DEACTIVATED',
  PENDING_ACTIVATION: 'PENDING_ACTIVATION',
};

export const ATTENDANCE_STATUS = {
  PRESENT: 'PRESENT',
  LATE: 'LATE',
  ABSENT: 'ABSENT',
  EXCUSED: 'EXCUSED',
};

export const SESSION_STATUS = {
  ACTIVE: 'ACTIVE',
  CLOSED: 'CLOSED',
  CANCELLED: 'CANCELLED',
};

export const SEMESTER_TYPE = {
  FIRST: 'FIRST',
  SECOND: 'SECOND',
};

export const ACADEMIC_LEVELS = [100, 200, 300, 400, 500];

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
};

export const ERROR_MESSAGES = {
  INVALID_CREDENTIALS: 'Invalid email or password',
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Access forbidden',
  USER_NOT_FOUND: 'User not found',
  EMAIL_EXISTS: 'Email already exists',
  MATRIC_NUMBER_EXISTS: 'Matriculation number already exists',
  SESSION_EXPIRED: 'Attendance session has expired',
  SESSION_CLOSED: 'Attendance session is closed',
  ALREADY_ATTENDED: 'Attendance already recorded for this session',
  INVALID_TOKEN: 'Invalid or expired token',
  DUPLICATE_ATTENDANCE: 'Duplicate attendance not allowed',
};
