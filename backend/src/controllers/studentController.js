import Student from '../models/Student.js';
import User from '../models/User.js';
import StudentCourseRegistration from '../models/StudentCourseRegistration.js';
import AttendanceRecord from '../models/AttendanceRecord.js';
import { HTTP_STATUS, ACCOUNT_STATUS } from '../config/constants.js';
import AuditLog from '../models/AuditLog.js';

/**
 * Get student profile
 */
export const getStudentProfile = async (req, res, next) => {
  try {
    const student = await Student.findOne({ userId: req.user._id })
      .populate('departmentId', 'name code faculty')
      .populate('academicLevelId', 'name level')
      .populate('currentSessionId', 'name startDate endDate');

    if (!student) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { student },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Activate student account
 */
export const activateAccount = async (req, res, next) => {
  try {
    const { matricNumber, password } = req.body;

    // Find student by matric number
    const student = await Student.findOne({ matricNumber: matricNumber.toUpperCase() });

    if (!student) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Matriculation number not found in the system',
      });
    }

    // Check if already activated
    if (student.accountActivated) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: 'Account is already activated',
      });
    }

    // Get user
    const user = await User.findById(student.userId);

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'User account not found',
      });
    }

    // Activation does not bypass administrator approval.
    if (user.accountStatus !== ACCOUNT_STATUS.PENDING_ACTIVATION) {
      return res.status(HTTP_STATUS.CONFLICT).json({ success: false, message: 'This account is not awaiting activation' });
    }

    user.passwordHash = await User.hashPassword(password);
    await user.save();

    // Update student
    student.accountActivated = true;
    student.activatedAt = new Date();
    await student.save();

    // Log activation
    await AuditLog.create({
      userId: user._id,
      action: 'USER_ACTIVATED',
      entityType: 'Student',
      entityId: student._id.toString(),
      description: `Student account activated for ${matricNumber}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Account details submitted. An administrator must approve the account before login.',
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get student courses
 */
export const getStudentCourses = async (req, res, next) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });

    if (!student) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    const registrations = await StudentCourseRegistration.find({
      studentId: student._id,
      academicSessionId: student.currentSessionId,
      semester: student.currentSemester,
    }).populate('courseId', 'code title creditUnits');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { courses: registrations.map(r => r.courseId) },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get student attendance history
 */
export const getAttendanceHistory = async (req, res, next) => {
  try {
    const { courseId, limit = 50, skip = 0 } = req.query;

    const student = await Student.findOne({ userId: req.user._id });

    if (!student) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    const query = { studentId: student._id };
    if (courseId) {
      query.courseId = courseId;
    }

    const records = await AttendanceRecord.find(query)
      .populate('sessionId', 'startTime endTime location')
      .populate('courseId', 'code title')
      .sort({ scannedAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await AttendanceRecord.countDocuments(query);

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        records,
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
 * Get student attendance statistics
 */
export const getAttendanceStats = async (req, res, next) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });

    if (!student) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    // Get all attendance records for the student in current session
    const allRecords = await AttendanceRecord.find({
      studentId: student._id,
    }).populate('courseId', 'code title');

    // Calculate statistics per course
    const courseStats = {};
    allRecords.forEach(record => {
      const courseId = record.courseId._id.toString();
      if (!courseStats[courseId]) {
        courseStats[courseId] = {
          course: record.courseId,
          totalSessions: 0,
          present: 0,
          absent: 0,
          excused: 0,
        };
      }
      courseStats[courseId].totalSessions++;
      if (record.status === 'PRESENT') courseStats[courseId].present++;
      else if (record.status === 'ABSENT') courseStats[courseId].absent++;
      else if (record.status === 'EXCUSED') courseStats[courseId].excused++;
    });

    // Calculate percentages
    Object.keys(courseStats).forEach(courseId => {
      const stats = courseStats[courseId];
      const eligibleSessions = stats.present + stats.absent; // Exclude excused
      stats.percentage = eligibleSessions > 0 
        ? Math.round((stats.present / eligibleSessions) * 100) 
        : 0;
    });

    // Overall statistics
    const totalPresent = allRecords.filter(r => r.status === 'PRESENT').length;
    const totalAbsent = allRecords.filter(r => r.status === 'ABSENT').length;
    const totalExcused = allRecords.filter(r => r.status === 'EXCUSED').length;
    const totalEligible = totalPresent + totalAbsent;
    const overallPercentage = totalEligible > 0 
      ? Math.round((totalPresent / totalEligible) * 100) 
      : 0;

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        overall: {
          totalSessions: allRecords.length,
          present: totalPresent,
          absent: totalAbsent,
          excused: totalExcused,
          percentage: overallPercentage,
        },
        byCourse: Object.values(courseStats),
      },
    });

  } catch (error) {
    next(error);
  }
};
