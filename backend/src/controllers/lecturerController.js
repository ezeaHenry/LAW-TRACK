import Lecturer from '../models/Lecturer.js';
import CourseAssignment from '../models/CourseAssignment.js';
import Course from '../models/Course.js';
import StudentCourseRegistration from '../models/StudentCourseRegistration.js';
import { HTTP_STATUS } from '../config/constants.js';

/**
 * Get lecturer profile
 */
export const getLecturerProfile = async (req, res, next) => {
  try {
    const lecturer = await Lecturer.findOne({ userId: req.user._id })
      .populate('departmentId', 'name code faculty');

    if (!lecturer) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Lecturer profile not found',
      });
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { lecturer },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get lecturer's assigned courses
 */
export const getAssignedCourses = async (req, res, next) => {
  try {
    const lecturer = await Lecturer.findOne({ userId: req.user._id });

    if (!lecturer) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Lecturer profile not found',
      });
    }

    const assignments = await CourseAssignment.find({ lecturerId: lecturer._id })
      .populate({
        path: 'courseId',
        populate: [
          { path: 'departmentId', select: 'name code' },
          { path: 'academicLevelId', select: 'name level' },
          { path: 'academicSessionId', select: 'name' },
        ],
      });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { courses: assignments.map(a => a.courseId) },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get students enrolled in a course
 */
export const getCourseStudents = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    // Verify lecturer is assigned to this course
    const lecturer = await Lecturer.findOne({ userId: req.user._id });
    const assignment = await CourseAssignment.findOne({
      courseId,
      lecturerId: lecturer._id,
    });

    if (!assignment) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'You are not assigned to this course',
      });
    }

    const registrations = await StudentCourseRegistration.find({ courseId })
      .populate({
        path: 'studentId',
        populate: [
          { path: 'departmentId', select: 'name code' },
          { path: 'academicLevelId', select: 'name level' },
        ],
      });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { 
        students: registrations.map(r => r.studentId),
        total: registrations.length,
      },
    });

  } catch (error) {
    next(error);
  }
};
