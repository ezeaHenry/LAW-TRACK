import Papa from 'papaparse';
import Student from '../models/Student.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import AcademicLevel from '../models/AcademicLevel.js';
import AcademicSession from '../models/AcademicSession.js';
import { HTTP_STATUS } from '../config/constants.js';
import AuditLog from '../models/AuditLog.js';

/**
 * Parse CSV file
 * @param {String} csvText - CSV text content
 * @returns {Array} Parsed data
 */
export const parseCSV = (csvText) => {
  return new Promise((resolve, reject) => {
    Papa.parse(csvText, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        resolve(results.data);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
};

/**
 * Validate student import data
 * @param {Array} students - Array of student objects
 * @returns {Object} Validation result with errors
 */
export const validateStudentImport = async (students) => {
  const errors = [];
  const validStudents = [];

  // Get reference data
  const departments = await Department.find();
  const levels = await AcademicLevel.find();
  const sessions = await AcademicSession.findOne({ isActive: true });

  if (!sessions) {
    return {
      success: false,
      errors: ['No active academic session found'],
      validStudents: [],
    };
  }

  const departmentMap = new Map(departments.map(d => [d.code.toLowerCase(), d._id]));
  const levelMap = new Map(levels.map(l => l.level, l._id));

  for (let i = 0; i < students.length; i++) {
    const student = students[i];
    const rowErrors = [];

    // Check required fields
    if (!student.matricNumber || !student.matricNumber.trim()) {
      rowErrors.push('Matric number is required');
    }
    if (!student.firstName || !student.firstName.trim()) {
      rowErrors.push('First name is required');
    }
    if (!student.lastName || !student.lastName.trim()) {
      rowErrors.push('Last name is required');
    }

    // Validate department
    const deptCode = student.departmentCode || student.department;
    if (!deptCode) {
      rowErrors.push('Department code is required');
    } else if (!departmentMap.has(deptCode.toLowerCase())) {
      rowErrors.push(`Invalid department code: ${deptCode}`);
    }

    // Validate academic level
    const level = student.academicLevel || student.level;
    if (!level) {
      rowErrors.push('Academic level is required');
    } else if (!levelMap.has(parseInt(level))) {
      rowErrors.push(`Invalid academic level: ${level}`);
    }

    // Check for duplicate matric number in the import
    const duplicateInImport = validStudents.some(
      s => s.matricNumber.toUpperCase() === student.matricNumber.toUpperCase()
    );
    if (duplicateInImport) {
      rowErrors.push('Duplicate matric number in import file');
    }

    // Check if matric number already exists in database
    const existingStudent = await Student.findOne({
      matricNumber: student.matricNumber.toUpperCase(),
    });
    if (existingStudent) {
      rowErrors.push('Matric number already exists in database');
    }

    if (rowErrors.length === 0) {
      validStudents.push({
        matricNumber: student.matricNumber.toUpperCase().trim(),
        firstName: student.firstName.trim(),
        lastName: student.lastName.trim(),
        middleName: student.middleName ? student.middleName.trim() : '',
        email: student.email ? student.email.trim().toLowerCase() : null,
        phoneNumber: student.phoneNumber ? student.phoneNumber.trim() : '',
        departmentId: departmentMap.get(deptCode.toLowerCase()),
        academicLevelId: levelMap.get(parseInt(level)),
        currentSessionId: sessions._id,
      });
    } else {
      errors.push({
        row: i + 1,
        matricNumber: student.matricNumber,
        errors: rowErrors,
      });
    }
  }

  return {
    success: true,
    errors,
    validStudents,
  };
};

/**
 * Import students to database
 * @param {Array} students - Array of validated student objects
 * @param {String} adminUserId - ID of admin performing import
 * @returns {Object} Import result
 */
export const importStudents = async (students, adminUserId) => {
  const imported = [];
  const failed = [];

  // Default password hash
  const passwordHash = await User.hashPassword('Password123!');

  for (const studentData of students) {
    try {
      // Create user
      const user = await User.create({
        email: studentData.email || `${studentData.matricNumber}@lawtrack.unizik.edu.ng`,
        passwordHash,
        role: 'STUDENT',
        accountStatus: 'PENDING_ACTIVATION',
      });

      // Create student
      const student = await Student.create({
        userId: user._id,
        matricNumber: studentData.matricNumber,
        firstName: studentData.firstName,
        lastName: studentData.lastName,
        middleName: studentData.middleName,
        phoneNumber: studentData.phoneNumber,
        departmentId: studentData.departmentId,
        academicLevelId: studentData.academicLevelId,
        currentSessionId: studentData.currentSessionId,
        accountActivated: false,
      });

      imported.push(student);
    } catch (error) {
      failed.push({
        matricNumber: studentData.matricNumber,
        error: error.message,
      });
    }
  }

  // Log import
  await AuditLog.create({
    userId: adminUserId,
    action: 'STUDENT_IMPORTED',
    entityType: 'Student',
    description: `Imported ${imported.length} students`,
    ipAddress: null, // Not available in bulk import
    userAgent: null,
  });

  return {
    imported,
    failed,
    total: students.length,
    successCount: imported.length,
    failureCount: failed.length,
  };
};
