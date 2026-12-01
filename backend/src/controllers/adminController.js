import Student from '../models/Student.js';
import Lecturer from '../models/Lecturer.js';
import Administrator from '../models/Administrator.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import AcademicLevel from '../models/AcademicLevel.js';
import AcademicSession from '../models/AcademicSession.js';
import Course from '../models/Course.js';
import CourseAssignment from '../models/CourseAssignment.js';
import { HTTP_STATUS, ACCOUNT_STATUS } from '../config/constants.js';
import AuditLog from '../models/AuditLog.js';
import { parseCSV, validateStudentImport, importStudents } from '../services/importService.js';
import AttendanceSession from '../models/AttendanceSession.js';
import AttendanceRecord from '../models/AttendanceRecord.js';

/**
 * Get admin dashboard statistics
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalLecturers,
      totalCourses,
      totalDepartments,
      activeStudents,
      suspendedStudents,
    ] = await Promise.all([
      Student.countDocuments(),
      Lecturer.countDocuments(),
      Course.countDocuments(),
      Department.countDocuments(),
      Student.countDocuments({ accountActivated: true }),
      Student.countDocuments({ accountActivated: false }),
    ]);

    // Get students by level
    const studentsByLevel = await AcademicLevel.find().sort({ level: 1 }).lean();
    for (const level of studentsByLevel) {
      level.count = await Student.countDocuments({ academicLevelId: level._id });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        totalStudents,
        totalLecturers,
        totalCourses,
        totalDepartments,
        activeStudents,
        suspendedStudents,
        studentsByLevel,
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Create department
 */
export const createDepartment = async (req, res, next) => {
  try {
    const { name, code, description, faculty, headOfDepartment, email, contactNumber, status } = req.body;

    const department = await Department.create({
      name,
      code: code.toUpperCase(),
      description,
      faculty,
      headOfDepartment,
      email,
      contactNumber,
      status,
    });

    await AuditLog.create({
      userId: req.user._id,
      action: 'USER_CREATED',
      entityType: 'Department',
      entityId: department._id.toString(),
      description: `Created department: ${name}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Department created successfully',
      data: { department },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get all departments
 */
export const getDepartments = async (req, res, next) => {
  try {
    const departments = await Department.find().sort({ name: 1 });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { departments },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Create academic level
 */
export const createAcademicLevel = async (req, res, next) => {
  try {
    const { name, level, description } = req.body;

    const academicLevel = await AcademicLevel.create({
      name,
      level,
      description,
    });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Academic level created successfully',
      data: { academicLevel },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get all academic levels
 */
export const getAcademicLevels = async (req, res, next) => {
  try {
    const levels = await AcademicLevel.find().sort({ level: 1 });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { levels },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Create academic session
 */
export const createAcademicSession = async (req, res, next) => {
  try {
    const { name, startDate, endDate, isActive } = req.body;

    // If setting as active, deactivate all other sessions
    if (isActive) {
      await AcademicSession.updateMany({}, { isActive: false });
    }

    const session = await AcademicSession.create({
      name,
      startDate,
      endDate,
      isActive: isActive || false,
    });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Academic session created successfully',
      data: { session },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get all academic sessions
 */
export const getAcademicSessions = async (req, res, next) => {
  try {
    const sessions = await AcademicSession.find().sort({ createdAt: -1 });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { sessions },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Create course
 */
export const createCourse = async (req, res, next) => {
  try {
    const { code, title, creditUnits, description, departmentId, academicLevelId, academicSessionId } = req.body;

    const course = await Course.create({
      code: code.toUpperCase(),
      title,
      creditUnits,
      description,
      departmentId,
      academicLevelId,
      academicSessionId,
    });

    await AuditLog.create({
      userId: req.user._id,
      action: 'COURSE_CREATED',
      entityType: 'Course',
      entityId: course._id.toString(),
      description: `Created course: ${code} - ${title}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Course created successfully',
      data: { course },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get all courses
 */
export const getCourses = async (req, res, next) => {
  try {
    const { departmentId, academicLevelId, academicSessionId } = req.query;

    const query = {};
    if (departmentId) query.departmentId = departmentId;
    if (academicLevelId) query.academicLevelId = academicLevelId;
    if (academicSessionId) query.academicSessionId = academicSessionId;

    const courses = await Course.find(query)
      .populate('departmentId', 'name code')
      .populate('academicLevelId', 'name level')
      .populate('academicSessionId', 'name')
      .sort({ code: 1 });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { courses },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Assign lecturer to course
 */
export const assignLecturerToCourse = async (req, res, next) => {
  try {
    const { courseId, lecturerId } = req.body;

    const assignment = await CourseAssignment.create({
      courseId,
      lecturerId,
    });

    await AuditLog.create({
      userId: req.user._id,
      action: 'LECTURER_ASSIGNED',
      entityType: 'CourseAssignment',
      entityId: assignment._id.toString(),
      description: `Assigned lecturer to course`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Lecturer assigned to course successfully',
      data: { assignment },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Remove lecturer from course
 */
export const removeLecturerCourseAssignment = async (req, res, next) => {
  try {
    const deleted = await CourseAssignment.findOneAndDelete({
      courseId: req.params.courseId,
      lecturerId: req.params.lecturerId,
    });
    if (!deleted) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: 'Course assignment not found' });
    }
    res.status(HTTP_STATUS.OK).json({ success: true, message: 'Course assignment removed' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all students
 */
export const getStudents = async (req, res, next) => {
  try {
    const { departmentId, academicLevelId, accountActivated, search, limit = 50, skip = 0 } = req.query;

    const query = {};
    if (departmentId) query.departmentId = departmentId;
    if (academicLevelId) query.academicLevelId = academicLevelId;
    if (accountActivated !== undefined) query.accountActivated = accountActivated === 'true';
    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [
        { matricNumber: regex },
        { firstName: regex },
        { lastName: regex },
        { email: regex },
      ];
    }

    const students = await Student.find(query)
      .populate('departmentId', 'name code')
      .populate('academicLevelId', 'name level')
      .populate('currentSessionId', 'name')
      .populate('userId', 'email accountStatus')
      .sort({ lastName: 1, firstName: 1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Student.countDocuments(query);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        students,
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get all lecturers
 */
export const getLecturers = async (req, res, next) => {
  try {
    const { departmentId, search, limit = 50, skip = 0 } = req.query;

    const query = {};
    if (departmentId) query.departmentId = departmentId;
    if (search) {
      const regex = new RegExp(search, 'i');
      query.$or = [
        { staffId: regex },
        { firstName: regex },
        { lastName: regex },
        { email: regex },
      ];
    }

    const lecturers = await Lecturer.find(query)
      .populate('departmentId', 'name code')
      .populate('userId', 'email accountStatus')
      .sort({ lastName: 1, firstName: 1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Lecturer.countDocuments(query);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        lecturers,
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Suspend/activate student account
 */
export const updateStudentStatus = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const { accountStatus } = req.body;

    const student = await Student.findById(studentId).populate('userId');

    if (!student) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Student not found',
      });
    }

    // Update user account status
    await User.findByIdAndUpdate(student.userId._id, { accountStatus });

    const action = accountStatus === ACCOUNT_STATUS.SUSPENDED ? 'USER_SUSPENDED' : 'USER_ACTIVATED';

    await AuditLog.create({
      userId: req.user._id,
      action,
      entityType: 'Student',
      entityId: studentId,
      description: `Student account ${accountStatus.toLowerCase()}: ${student.matricNumber}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: `Student account ${accountStatus.toLowerCase()} successfully`,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get audit logs
 */
export const getAuditLogs = async (req, res, next) => {
  try {
    const { action, entityType, limit = 100, skip = 0 } = req.query;

    const query = {};
    if (action) query.action = action;
    if (entityType) query.entityType = entityType;

    const logs = await AuditLog.find(query)
      .populate('userId', 'email role')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await AuditLog.countDocuments(query);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        logs,
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Import students from CSV
 */
export const importStudentsCSV = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    // Parse CSV
    const csvText = req.file.buffer.toString('utf-8');
    const students = await parseCSV(csvText);

    // Validate students
    const validation = await validateStudentImport(students);

    if (validation.errors.length > 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Validation errors found',
        data: {
          errors: validation.errors,
          validCount: validation.validStudents.length,
          errorCount: validation.errors.length,
        },
      });
    }

    // Import valid students
    const importResult = await importStudents(validation.validStudents, req.user._id);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Student import completed',
      data: importResult,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Create lecturer
 */
export const createLecturer = async (req, res, next) => {
  try {
    const { firstName, middleName, lastName, gender, email, phoneNumber, residentialAddress, staffId, qualification, rank, departmentId, employmentStatus, dateOfAppointment, password } = req.body;
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(HTTP_STATUS.CONFLICT).json({ success: false, message: 'Email already registered' });
    if (staffId && await Lecturer.findOne({ staffId: staffId.toUpperCase() })) return res.status(HTTP_STATUS.CONFLICT).json({ success: false, message: 'Lecturer ID already exists' });

    const generatedStaffId = staffId?.trim().toUpperCase() || `LAW-L-${Date.now().toString().slice(-8)}`;
    const user = await User.create({ email: email.toLowerCase(), passwordHash: await User.hashPassword(password), role: 'LECTURER', accountStatus: ACCOUNT_STATUS.ACTIVE });
    const lecturer = await Lecturer.create({ userId: user._id, staffId: generatedStaffId, firstName, middleName, lastName, gender, phoneNumber, residentialAddress, qualification, rank, departmentId, employmentStatus, dateOfAppointment });

    await AuditLog.create({ userId: req.user._id, action: 'LECTURER_CREATED', entityType: 'Lecturer', entityId: lecturer._id.toString(), description: `Created lecturer ${firstName} ${lastName}`, ipAddress: req.ip, userAgent: req.get('user-agent') });
    res.status(HTTP_STATUS.CREATED).json({ success: true, data: { lecturer } });
  } catch (error) { next(error); }
};

/**
 * Update lecturer status
 */
export const updateLecturerStatus = async (req, res, next) => {
  try {
    const lecturer = await Lecturer.findById(req.params.lecturerId);
    if (!lecturer) return res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: 'Lecturer not found' });
    await User.findByIdAndUpdate(lecturer.userId, { accountStatus: req.body.accountStatus });
    res.status(HTTP_STATUS.OK).json({ success: true, message: 'Lecturer account status updated' });
  } catch (error) { next(error); }
};

/**
 * Update course
 */
export const updateCourse = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.code) updates.code = updates.code.toUpperCase();
    const course = await Course.findByIdAndUpdate(req.params.courseId, updates, { new: true, runValidators: true });
    if (!course) return res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: 'Course not found' });
    res.status(HTTP_STATUS.OK).json({ success: true, data: { course } });
  } catch (error) { next(error); }
};

/**
 * Update department
 */
export const updateDepartment = async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.code) updates.code = updates.code.toUpperCase();
    const department = await Department.findByIdAndUpdate(req.params.departmentId, updates, { new: true, runValidators: true });
    if (!department) return res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: 'Department not found' });
    res.status(HTTP_STATUS.OK).json({ success: true, data: { department } });
  } catch (error) { next(error); }
};

/**
 * Get management overview
 */
export const getManagementOverview = async (req, res, next) => {
  try {
    const [students, activeStudents, pendingStudents, lecturers, activeLecturers, courses, activeCourses, assignments, sessions, records] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ accountActivated: true }),
      Student.countDocuments({ accountActivated: false }),
      Lecturer.countDocuments(),
      User.countDocuments({ role: 'LECTURER', accountStatus: 'ACTIVE' }),
      Course.countDocuments(),
      Course.countDocuments({ status: 'ACTIVE' }),
      CourseAssignment.distinct('courseId'),
      AttendanceSession.countDocuments(),
      AttendanceRecord.countDocuments(),
    ]);

    const presentRecords = await AttendanceRecord.countDocuments({ status: 'PRESENT' });
    const averageAttendance = records ? Math.round((presentRecords / records) * 100) : 0;

    res.status(HTTP_STATUS.OK).json({ success: true, data: {
      students, activeStudents, inactiveStudents: students - activeStudents, pendingStudents,
      lecturers, activeLecturers, inactiveLecturers: lecturers - activeLecturers,
      courses, activeCourses, inactiveCourses: courses - activeCourses,
      coursesWithLecturers: assignments.length, coursesWithoutLecturers: courses - assignments.length,
      sessions, records, averageAttendance,
    } });
  } catch (error) { next(error); }
};

/**
 * Get reports analytics
 */
export const getReportsAnalytics = async (req, res, next) => {
  try {
    const { courseId, academicLevelId, departmentId } = req.query;
    const recordQuery = {};
    if (courseId) recordQuery.courseId = courseId;

    const records = await AttendanceRecord.find(recordQuery)
      .populate('studentId', 'matricNumber firstName lastName academicLevelId departmentId')
      .populate('courseId', 'code title departmentId academicLevelId')
      .sort({ scannedAt: -1 });

    const filtered = records.filter((record) => {
      if (departmentId && record.courseId?.departmentId?.toString() !== departmentId) return false;
      if (academicLevelId && record.courseId?.academicLevelId?.toString() !== academicLevelId) return false;
      return true;
    });

    const statusCounts = filtered.reduce((counts, record) => {
      counts[record.status] = (counts[record.status] || 0) + 1;
      return counts;
    }, {});

    res.status(HTTP_STATUS.OK).json({ success: true, data: { records: filtered, statusCounts, total: filtered.length } });
  } catch (error) { next(error); }
};

/**
 * Create student
 */
export const createStudent = async (req, res, next) => {
  try {
    const { firstName, middleName, lastName, matricNumber, email, phoneNumber, gender, dateOfBirth, departmentId, academicLevelId, academicSessionId, currentSemester = 'FIRST', password } = req.body;
    const normalizedMatric = matricNumber.toUpperCase();
    const normalizedEmail = email.toLowerCase();
    if (await Student.findOne({ matricNumber: normalizedMatric })) return res.status(HTTP_STATUS.CONFLICT).json({ success: false, message: 'Matriculation number already exists' });
    if (await User.findOne({ email: normalizedEmail })) return res.status(HTTP_STATUS.CONFLICT).json({ success: false, message: 'Email address already exists' });

    const user = await User.create({ email: normalizedEmail, passwordHash: await User.hashPassword(password), role: 'STUDENT', accountStatus: ACCOUNT_STATUS.PENDING_ACTIVATION });
    const student = await Student.create({
      userId: user._id, matricNumber: normalizedMatric, firstName, middleName, lastName, email: normalizedEmail,
      phoneNumber, gender, dateOfBirth, departmentId, academicLevelId,
      currentSessionId: academicSessionId, currentSemester, accountActivated: false,
    });

    await AuditLog.create({ userId: req.user._id, action: 'STUDENT_CREATED', entityType: 'Student', entityId: student._id.toString(), description: `Created student ${normalizedMatric}`, ipAddress: req.ip, userAgent: req.get('user-agent') });
    res.status(HTTP_STATUS.CREATED).json({ success: true, data: { student } });
  } catch (error) { next(error); }
};
