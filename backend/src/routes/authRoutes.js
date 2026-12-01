import express from 'express';
import {
  login,
  logout,
  getCurrentUser,
  changePassword,
  registerStudent,
  generatePasskeyRegistrationOptions,
  verifyPasskeyRegistration,
  generatePasskeyAuthenticationOptions,
  verifyPasskeyAuthentication,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { loginValidator, changePasswordValidator, studentRegistrationValidator } from '../validators/authValidator.js';
import { authLimiter } from '../middleware/rateLimitMiddleware.js';

const router = express.Router();

router.post('/register/student', studentRegistrationValidator, validate, registerStudent);
router.post('/login', authLimiter, loginValidator, validate, login);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, getCurrentUser);
router.put('/change-password', authenticate, changePasswordValidator, validate, changePassword);

// Passkey routes
router.post('/passkey/register/options', authenticate, generatePasskeyRegistrationOptions);
router.post('/passkey/register/verify', authenticate, verifyPasskeyRegistration);
router.post('/passkey/authenticate/options', generatePasskeyAuthenticationOptions);
router.post('/passkey/authenticate/verify', verifyPasskeyAuthentication);

export default router;
