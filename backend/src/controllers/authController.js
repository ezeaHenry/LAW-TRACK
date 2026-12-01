import User from '../models/User.js';
import Student from '../models/Student.js';
import Lecturer from '../models/Lecturer.js';
import Administrator from '../models/Administrator.js';
import Department from '../models/Department.js';
import AcademicLevel from '../models/AcademicLevel.js';
import AcademicSession from '../models/AcademicSession.js';
import PasskeyCredential from '../models/PasskeyCredential.js';
import { generateToken } from '../config/jwt.js';
import { HTTP_STATUS, ERROR_MESSAGES, ACCOUNT_STATUS } from '../config/constants.js';
import AuditLog from '../models/AuditLog.js';
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from '@simplewebauthn/server';

/**
 * Register student controller
 */
export const registerStudent = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      middleName,
      matricNumber,
      email,
      phoneNumber,
      gender,
      academicLevel,
      password,
    } = req.body;

    // Check if matric number already exists
    const existingStudent = await Student.findOne({ matricNumber: matricNumber.toUpperCase() });
    if (existingStudent) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: 'Matriculation number already registered',
      });
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(HTTP_STATUS.CONFLICT).json({
        success: false,
        message: 'Email already registered',
      });
    }

    // Get or create default department (Law)
    let department = await Department.findOne({ code: 'LAW' });
    if (!department) {
      department = await Department.create({
        name: 'Law',
        code: 'LAW',
        faculty: 'Law',
        description: 'Faculty of Law',
      });
    }

    // Get academic level
    const levelNum = parseInt(academicLevel);
    let academicLevelDoc = await AcademicLevel.findOne({ level: levelNum });
    if (!academicLevelDoc) {
      academicLevelDoc = await AcademicLevel.create({
        name: `${levelNum} Level`,
        level: levelNum,
        description: `${levelNum} Level Law Programme`,
      });
    }

    // Get or create current academic session
    let academicSession = await AcademicSession.findOne({ isActive: true });
    if (!academicSession) {
      const currentYear = new Date().getFullYear();
      academicSession = await AcademicSession.create({
        name: `${currentYear}/${currentYear + 1}`,
        startDate: new Date(currentYear, 8, 1), // September 1st
        endDate: new Date(currentYear + 1, 6, 30), // July 30th
        isActive: true,
      });
    }

    // Create user account
    const user = await User.create({
      email: email.toLowerCase(),
      passwordHash: await User.hashPassword(password),
      role: 'STUDENT',
      accountStatus: ACCOUNT_STATUS.PENDING_ACTIVATION,
    });

    // Create student profile
    const student = await Student.create({
      userId: user._id,
      matricNumber: matricNumber.toUpperCase(),
      firstName,
      lastName,
      middleName,
      email: email.toLowerCase(),
      phoneNumber,
      gender,
      departmentId: department._id,
      academicLevelId: academicLevelDoc._id,
      currentSessionId: academicSession._id,
      accountActivated: false,
    });

    // Log registration
    await AuditLog.create({
      userId: user._id,
      action: 'USER_REGISTERED',
      entityType: 'Student',
      entityId: student._id.toString(),
      description: `Student registration for ${matricNumber}`,
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: 'Registration successful. Please activate your account to proceed.',
      data: {
        student: {
          id: student._id,
          matricNumber: student.matricNumber,
          firstName: student.firstName,
          lastName: student.lastName,
          email: student.email,
        },
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Login controller
 */
export const login = async (req, res, next) => {
  try {
    const { email, matricNumber, password } = req.body;

    // Find user by email or matric number
    let user;
    if (email) {
      user = await User.findOne({ email: email.toLowerCase() });
    } else if (matricNumber) {
      const student = await Student.findOne({ matricNumber: matricNumber.toUpperCase() });
      if (student) {
        user = await User.findById(student.userId);
      }
    }

    if (!user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: ERROR_MESSAGES.INVALID_CREDENTIALS,
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      // Log failed login attempt
      await AuditLog.create({
        userId: user._id,
        action: 'LOGIN_ATTEMPT',
        entityType: 'User',
        entityId: user._id.toString(),
        description: 'Failed login attempt - invalid password',
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: ERROR_MESSAGES.INVALID_CREDENTIALS,
      });
    }

    // Check account status
    if (user.accountStatus === ACCOUNT_STATUS.SUSPENDED) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Account is suspended. Please contact administrator.',
      });
    }

    if (user.accountStatus === ACCOUNT_STATUS.DEACTIVATED) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Account is deactivated.',
      });
    }

    // Allow PENDING_ACTIVATION but redirect to activation page after login
    if (user.accountStatus === ACCOUNT_STATUS.PENDING_ACTIVATION && user.role === 'STUDENT') {
      // Student needs to activate account - allow login but frontend will redirect
    }

    // Update last login
    user.lastLoginAt = new Date();
    await user.save();

    // Generate token
    const token = generateToken({ userId: user._id, role: user.role });

    // Get user details based on role
    let userDetails = {};
    if (user.role === 'STUDENT') {
      const student = await Student.findOne({ userId: user._id })
        .populate('departmentId', 'name code')
        .populate('academicLevelId', 'name level')
        .populate('currentSessionId', 'name');
      userDetails = student;
    } else if (user.role === 'LECTURER') {
      const lecturer = await Lecturer.findOne({ userId: user._id })
        .populate('departmentId', 'name code');
      userDetails = lecturer;
    } else if (user.role === 'ADMIN') {
      const admin = await Administrator.findOne({ userId: user._id })
        .populate('departmentId', 'name code');
      userDetails = admin;
    }

    // Log successful login
    await AuditLog.create({
      userId: user._id,
      action: 'LOGIN_ATTEMPT',
      entityType: 'User',
      entityId: user._id.toString(),
      description: 'Successful login',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    // Set HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
          accountStatus: user.accountStatus,
          ...userDetails._doc,
        },
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Logout controller
 */
export const logout = async (req, res, next) => {
  try {
    res.clearCookie('token');

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Logout successful',
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get current user
 */
export const getCurrentUser = async (req, res, next) => {
  try {
    const user = req.user;

    let userDetails = {};
    if (user.role === 'STUDENT') {
      const student = await Student.findOne({ userId: user._id })
        .populate('departmentId', 'name code')
        .populate('academicLevelId', 'name level')
        .populate('currentSessionId', 'name');
      userDetails = student;
    } else if (user.role === 'LECTURER') {
      const lecturer = await Lecturer.findOne({ userId: user._id })
        .populate('departmentId', 'name code');
      userDetails = lecturer;
    } else if (user.role === 'ADMIN') {
      const admin = await Administrator.findOne({ userId: user._id })
        .populate('departmentId', 'name code');
      userDetails = admin;
    }

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
          accountStatus: user.accountStatus,
          lastLoginAt: user.lastLoginAt,
          ...userDetails._doc,
        },
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Change password
 */
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = req.user;

    // Verify current password
    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    // Hash new password
    user.passwordHash = await User.hashPassword(newPassword);
    await user.save();

    // Log password change
    await AuditLog.create({
      userId: user._id,
      action: 'PASSWORD_CHANGED',
      entityType: 'User',
      entityId: user._id.toString(),
      description: 'Password changed',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Password changed successfully',
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Generate passkey registration options
 */
export const generatePasskeyRegistrationOptions = async (req, res, next) => {
  try {
    const user = req.user;

    // Check if user already has passkeys
    const existingCredentials = await PasskeyCredential.find({ userId: user._id });
    const excludeCredentials = existingCredentials.map(c => c.credentialId);

    const options = await generateRegistrationOptions({
      rpName: 'LAWTRACK - UNIZIK Law Department',
      rpID: process.env.RP_ID || 'localhost',
      userID: Buffer.from(user._id.toString()).toString('base64'),
      userName: user.email || user._id.toString(),
      excludeCredentials,
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'preferred',
      },
    });

    // Store challenge in session (or in a temporary storage)
    req.session.currentChallenge = options.challenge;

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { options },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Verify passkey registration
 */
export const verifyPasskeyRegistration = async (req, res, next) => {
  try {
    const { credential } = req.body;
    const user = req.user;

    const currentChallenge = req.session.currentChallenge;
    if (!currentChallenge) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Registration challenge expired or missing',
      });
    }

    const verification = await verifyRegistrationResponse({
      response: credential,
      expectedChallenge: currentChallenge,
      expectedOrigin: process.env.ORIGIN || 'http://localhost:5175',
      expectedRPID: process.env.RP_ID || 'localhost',
    });

    if (!verification.verified) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Passkey verification failed',
      });
    }

    // Save the credential
    await PasskeyCredential.create({
      userId: user._id,
      credentialId: verification.registrationInfo.credentialID,
      publicKey: verification.registrationInfo.credentialPublicKey,
      counter: verification.registrationInfo.counter,
      transports: credential.response.transports,
      deviceType: verification.registrationInfo.credentialDeviceType,
      backupEligible: verification.registrationInfo.credentialBackedUp,
      backupState: verification.registrationInfo.credentialBackedUp,
    });

    // Clear challenge
    delete req.session.currentChallenge;

    // Log passkey registration
    await AuditLog.create({
      userId: user._id,
      action: 'PASSKEY_REGISTERED',
      entityType: 'User',
      entityId: user._id.toString(),
      description: 'Passkey registered successfully',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Passkey registered successfully',
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Generate passkey authentication options
 */
export const generatePasskeyAuthenticationOptions = async (req, res, next) => {
  try {
    const { email, matricNumber } = req.body;

    // Find user
    let user;
    if (email) {
      user = await User.findOne({ email: email.toLowerCase() });
    } else if (matricNumber) {
      const student = await Student.findOne({ matricNumber: matricNumber.toUpperCase() });
      if (student) {
        user = await User.findById(student.userId);
      }
    }

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'User not found',
      });
    }

    // Get user's passkeys
    const credentials = await PasskeyCredential.find({ userId: user._id });

    if (credentials.length === 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'No passkeys registered for this account',
      });
    }

    const options = await generateAuthenticationOptions({
      rpID: process.env.RP_ID || 'localhost',
      userVerification: 'preferred',
      allowCredentials: credentials.map(c => ({
        id: c.credentialId,
        transports: c.transports,
      })),
    });

    // Store challenge and user ID in session
    req.session.currentChallenge = options.challenge;
    req.session.authenticatingUserId = user._id.toString();

    res.status(HTTP_STATUS.OK).json({
      success: true,
      data: { options },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Verify passkey authentication
 */
export const verifyPasskeyAuthentication = async (req, res, next) => {
  try {
    const { credential } = req.body;

    const currentChallenge = req.session.currentChallenge;
    const authenticatingUserId = req.session.authenticatingUserId;

    if (!currentChallenge || !authenticatingUserId) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: 'Authentication challenge expired or missing',
      });
    }

    // Get the credential
    const passkeyCredential = await PasskeyCredential.findOne({
      credentialId: credential.id,
    });

    if (!passkeyCredential) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'Credential not found',
      });
    }

    const verification = await verifyAuthenticationResponse({
      response: credential,
      expectedChallenge: currentChallenge,
      expectedOrigin: process.env.ORIGIN || 'http://localhost:5175',
      expectedRPID: process.env.RP_ID || 'localhost',
      authenticator: {
        credentialID: passkeyCredential.credentialId,
        credentialPublicKey: passkeyCredential.publicKey,
        counter: passkeyCredential.counter,
      },
    });

    if (!verification.verified) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'Passkey verification failed',
      });
    }

    // Update counter
    passkeyCredential.counter = verification.authenticationInfo.newCounter;
    await passkeyCredential.save();

    // Get user
    const user = await User.findById(authenticatingUserId);

    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        message: 'User not found',
      });
    }

    // Check account status
    if (user.accountStatus === ACCOUNT_STATUS.SUSPENDED) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Account is suspended. Please contact administrator.',
      });
    }

    if (user.accountStatus === ACCOUNT_STATUS.DEACTIVATED) {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: 'Account is deactivated.',
      });
    }

    // Update last login
    user.lastLoginAt = new Date();
    await user.save();

    // Generate token
    const token = generateToken({ userId: user._id, role: user.role });

    // Get user details based on role
    let userDetails = {};
    if (user.role === 'STUDENT') {
      const student = await Student.findOne({ userId: user._id })
        .populate('departmentId', 'name code')
        .populate('academicLevelId', 'name level')
        .populate('currentSessionId', 'name');
      userDetails = student;
    } else if (user.role === 'LECTURER') {
      const lecturer = await Lecturer.findOne({ userId: user._id })
        .populate('departmentId', 'name code');
      userDetails = lecturer;
    } else if (user.role === 'ADMIN') {
      const admin = await Administrator.findOne({ userId: user._id })
        .populate('departmentId', 'name code');
      userDetails = admin;
    }

    // Log successful login
    await AuditLog.create({
      userId: user._id,
      action: 'LOGIN_ATTEMPT',
      entityType: 'User',
      entityId: user._id.toString(),
      description: 'Successful passkey login',
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    // Clear session data
    delete req.session.currentChallenge;
    delete req.session.authenticatingUserId;

    // Set HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(HTTP_STATUS.OK).json({
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
          accountStatus: user.accountStatus,
          ...userDetails._doc,
        },
      },
    });

  } catch (error) {
    next(error);
  }
};
