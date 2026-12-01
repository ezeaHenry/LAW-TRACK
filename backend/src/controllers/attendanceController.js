import crypto from 'crypto';
import AttendanceSession from '../models/AttendanceSession.js';
import AttendanceRecord from '../models/AttendanceRecord.js';
import Student from '../models/Student.js';
import Lecturer from '../models/Lecturer.js';
import StudentCourseRegistration from '../models/StudentCourseRegistration.js';
import CourseAssignment from '../models/CourseAssignment.js';
import { HTTP_STATUS, SESSION_STATUS, ERROR_MESSAGES } from '../config/constants.js';
import AuditLog from '../models/AuditLog.js';

/**
 * Generate cryptographically secure token
 */
const generateSessionToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

/**
 * Start attendance session (generate QR code)
 */
export const startAttendanceSession = async (req, res, next) => {
  try {
    const { courseId, durationMinutes = 60, location, geofenceLat, geofenceLng, geofenceRadius, academicSessionId } = req.body;

    const lecturer = await Lecturer.findOne({ userId: req.user._id });
    if (!lecturer) return res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: 'Lecturer profile not found' });

    const assignment = await CourseAssignment.findOne({ courseId, lecturerId: lecturer._id });
    if (!assignment) return res.status(HTTP_STATUS.FORBIDDEN).json({ success: false, message: 'You are not assigned to this course' });

    const course = await CourseAssignment.findById(assignment._id).populate('courseId', 'academicSessionId');
    const resolvedSessionId = academicSessionId || course?.courseId?.academicSessionId;
    if (!resolvedSessionId) return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, message: 'Academic session is required' });

    // Generate unique session token
    const sessionToken = generateSessionToken();

    // Calculate session end time
    const endTime = new Date();
    endTime.setMinutes(endTime.getMinutes() + durationMinutes);

    const session = await AttendanceSession.create({
      sessionToken,
      courseId,
      lecturerId: lecturer._id,
      academicSessionId: resolvedSessionId,
      startTime: new Date(),
      endTime,
      durationMinutes,
      location,
      geofenceLat,
      geofenceLng,
      geofenceRadius,
      qrRotatesAt: new Date(Date.now() + 30 * 1000),
      qrRotationSeconds: 30,
      status: SESSION_STATUS.ACTIVE,
    });

    await AuditLog.create({
      userId: req.user._id,
      action: 'ATTENDANCE_SESSION_STARTED',
      entityType: 'AttendanceSession',
      entityId: session._id.toString(),
      description: `Started attendance session for course ${courseId}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    req.app.get('io')?.to(`course:${courseId}`).emit('attendance-session-started', { sessionId: session._id, courseId });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Attendance session started',
      data: { session: { id: session._id, sessionToken, courseId, startTime: session.startTime, endTime, status: session.status, qrRotationSeconds: 30 } },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get attendance session by token (for QR validation)
 */
export const getSessionByToken = async (req, res, next) => {
  try {
    const { token } = req.params;

    const session = await AttendanceSession.findOne({ sessionToken: token })
      .populate('courseId', 'code title')
      .populate('lecturerId');

    if (!session) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Invalid attendance session',
      });
    }

    // Check if session is active
    if (session.status !== SESSION_STATUS.ACTIVE) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: session.status === SESSION_STATUS.CLOSED ? ERROR_MESSAGES.SESSION_CLOSED : 'Session cancelled',
      });
    }

    // Check if session has expired
    if (session.endTime && new Date() > session.endTime) {
      await AttendanceSession.findByIdAndUpdate(session._id, { status: SESSION_STATUS.CLOSED });
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: ERROR_MESSAGES.SESSION_EXPIRED,
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        session: {
          id: session._id,
          courseId: session.courseId._id,
          courseCode: session.courseId.code,
          courseTitle: session.courseId.title,
          startTime: session.startTime,
          endTime: session.endTime,
          status: session.status,
        },
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Record attendance (student scans QR)
 */
export const recordAttendance = async (req, res, next) => {
  try {
    const { sessionToken } = req.body;
    const student = await Student.findOne({ userId: req.user._id });

    if (!student) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Student profile not found',
      });
    }

    // Get session
    const session = await AttendanceSession.findOne({ sessionToken });

    if (!session) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Invalid attendance session',
      });
    }

    // Check session status
    if (session.status !== SESSION_STATUS.ACTIVE) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: ERROR_MESSAGES.SESSION_CLOSED,
      });
    }

    // Check session expiry
    if (session.endTime && new Date() > session.endTime) {
      await AttendanceSession.findByIdAndUpdate(session._id, { status: SESSION_STATUS.CLOSED });
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: ERROR_MESSAGES.SESSION_EXPIRED,
      });
    }

    // Verify student is registered for this course
    const registration = await StudentCourseRegistration.findOne({
      studentId: student._id,
      courseId: session.courseId,
      academicSessionId: session.academicSessionId,
    });

    if (!registration) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'You are not registered for this course',
      });
    }

    // Check for duplicate attendance
    const existingRecord = await AttendanceRecord.findOne({
      sessionId: session._id,
      studentId: student._id,
    });

    if (existingRecord) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: ERROR_MESSAGES.ALREADY_ATTENDED,
      });
    }

    // Enforce optional server-side geofencing before recording attendance.
    if (session.geofenceLat != null && session.geofenceLng != null && session.geofenceRadius != null) {
      const { locationLat, locationLng } = req.body;
      if (locationLat == null || locationLng == null) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({ success: false, message: 'Location verification is required. Enable location access or ask the lecturer to use manual verification.' });
      }
      const toRadians = (degrees) => degrees * Math.PI / 180;
      const earthRadiusMeters = 6371000;
      const lat1 = toRadians(session.geofenceLat);
      const lat2 = toRadians(locationLat);
      const deltaLat = toRadians(locationLat - session.geofenceLat);
      const deltaLng = toRadians(locationLng - session.geofenceLng);
      const a = Math.sin(deltaLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;
      const distanceMeters = 2 * earthRadiusMeters * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      if (distanceMeters > session.geofenceRadius) {
        return res.status(HTTP_STATUS.FORBIDDEN).json({ success: false, message: 'You appear to be outside the permitted lecture venue.' });
      }
    }

    // Record attendance
    const record = await AttendanceRecord.create({
      sessionId: session._id,
      studentId: student._id,
      courseId: session.courseId,
      scannedAt: new Date(),
      status: 'PRESENT',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
      locationLat: req.body.locationLat,
      locationLng: req.body.locationLng,
    });

    req.app.get('io')?.to(`session:${session._id}`).emit('attendance-recorded', {
      sessionId: session._id,
      studentId: student._id,
      matricNumber: student.matricNumber,
      status: record.status,
      scannedAt: record.scannedAt,
    });

    await AuditLog.create({
      userId: req.user._id,
      action: 'ATTENDANCE_RECORDED',
      entityType: 'AttendanceRecord',
      entityId: record._id.toString(),
      description: `Attendance recorded for student ${student.matricNumber}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Attendance recorded successfully',
      data: {
        record: {
          id: record._id,
          scannedAt: record.scannedAt,
          status: record.status,
        },
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Close attendance session
 */
export const closeAttendanceSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const session = await AttendanceSession.findById(sessionId);

    if (!session) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Session not found',
      });
    }

    // Verify lecturer owns this session
    const lecturer = await Lecturer.findOne({ userId: req.user._id });
    if (session.lecturerId.toString() !== lecturer._id.toString()) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'You can only close your own sessions',
      });
    }

    await AttendanceSession.findByIdAndUpdate(sessionId, {
      status: SESSION_STATUS.CLOSED,
      endTime: new Date(),
    });

    await AuditLog.create({
      userId: req.user._id,
      action: 'ATTENDANCE_SESSION_CLOSED',
      entityType: 'AttendanceSession',
      entityId: sessionId,
      description: `Closed attendance session`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Attendance session closed',
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get session attendance records
 */
export const getSessionAttendance = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const records = await AttendanceRecord.find({ sessionId })
      .populate('studentId', 'matricNumber firstName lastName')
      .populate('courseId', 'code title')
      .sort({ scannedAt: 1 });

    const total = records.length;
    const present = records.filter(r => r.status === 'PRESENT').length;
    const absent = records.filter(r => r.status === 'ABSENT').length;

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        records,
        statistics: {
          total,
          present,
          absent,
        },
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get lecturer's active sessions
 */
export const getActiveSessions = async (req, res, next) => {
  try {
    const lecturer = await Lecturer.findOne({ userId: req.user._id });

    const sessions = await AttendanceSession.find({
      lecturerId: lecturer._id,
      status: SESSION_STATUS.ACTIVE,
    })
      .populate('courseId', 'code title')
      .sort({ startTime: -1 });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { sessions },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get lecturer's session history
 */
export const getSessionHistory = async (req, res, next) => {
  try {
    const lecturer = await Lecturer.findOne({ userId: req.user._id });
    const { limit = 50, skip = 0 } = req.query;

    const sessions = await AttendanceSession.find({ lecturerId: lecturer._id })
      .populate('courseId', 'code title')
      .sort({ startTime: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await AttendanceSession.countDocuments({ lecturerId: lecturer._id });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        sessions,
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
 * Rotate attendance token (for active sessions)
 */
export const rotateAttendanceToken = async (req, res, next) => {
  try {
    const { sessionId } = req.body;
    const lecturer = await Lecturer.findOne({ userId: req.user._id });
    if (!lecturer) return res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: 'Lecturer profile not found' });

    const session = await AttendanceSession.findOne({ _id: sessionId, lecturerId: lecturer._id, status: SESSION_STATUS.ACTIVE });
    if (!session) return res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: 'Active session not found' });
    if (session.endTime && new Date() > session.endTime) {
      session.status = SESSION_STATUS.CLOSED;
      await session.save();
      return res.status(HTTP_STATUS.FORBIDDEN).json({ success: false, message: ERROR_MESSAGES.SESSION_EXPIRED });
    }

    const previousToken = session.sessionToken;
    const nextToken = generateSessionToken();
    session.sessionToken = nextToken;
    session.qrRotatesAt = new Date(Date.now() + (session.qrRotationSeconds || 30) * 1000);
    await session.save();

    req.app.get('io')?.to(`session:${sessionId}`).emit('qr-rotated', { sessionId, previousTokenExpired: true, sessionToken: nextToken });

    res.status(HTTP_STATUS.OK).json({ success: true, data: { sessionToken: nextToken, qrRotatesAt: session.qrRotatesAt, qrRotationSeconds: session.qrRotationSeconds } });
  } catch (error) {
    next(error);
  }
};
