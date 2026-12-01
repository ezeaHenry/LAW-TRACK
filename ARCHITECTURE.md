# LAWTRACK System Architecture Documentation

## Project Overview
LAWTRACK is a QR code-based automated attendance management system for the Department of Law, Nnamdi Azikiwe University (UNIZIK), Awka, Nigeria.

## Technology Stack

### Frontend
- **Framework**: React.js 18+
- **Language**: JavaScript (ES6+)
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **QR Code Generation**: qrcode.react
- **QR Code Scanning**: react-qr-reader (html5-qrcode)
- **Charts**: Recharts
- **PDF Export**: jsPDF
- **Excel Export**: xlsx
- **Icons**: Lucide React
- **Forms**: React Hook Form + Zod validation

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: JavaScript (ES6+)
- **API Architecture**: RESTful
- **Real-time**: Socket.IO
- **QR Code**: qrcode
- **CSV Parsing**: papaparse
- **PDF Generation**: pdfkit
- **Excel Generation**: exceljs
- **Password Hashing**: bcrypt
- **JWT**: jsonwebtoken
- **Validation**: Joi
- **Rate Limiting**: express-rate-limit
- **Security**: helmet, cors, express-validator

### Database
- **Database**: PostgreSQL 14+
- **ORM**: Prisma
- **Connection Pooling**: pg (via Prisma)

### Authentication & Security
- **Authentication**: JWT (HTTP-only cookies)
- **Password Hashing**: bcrypt (cost factor: 12)
- **Biometric**: WebAuthn/Passkeys (@simplewebauthn/browser, @simplewebauthn/server)
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS**: Configured for frontend origin
- **Security Headers**: Helmet.js
- **Input Validation**: Joi schemas
- **SQL Injection Prevention**: Prisma ORM (parameterized queries)

### Deployment
- **Frontend**: Vercel
- **Backend**: Render or Railway
- **Database**: Supabase PostgreSQL or Render PostgreSQL
- **Environment**: Production, Staging, Development

## System Architecture

### High-Level Architecture
```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│   Frontend      │         │    Backend     │         │   PostgreSQL    │
│   (React.js)    │◄────────►│   (Express.js) │◄────────►│   (Prisma ORM)  │
│                 │  HTTPS   │                 │  TCP    │                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
                                    │
                                    ▼
                            ┌─────────────────┐
                            │   Socket.IO     │
                            │   (Real-time)   │
                            └─────────────────┘
```

### Frontend Architecture
```
frontend/
├── src/
│   ├── components/
│   │   ├── common/           # Reusable UI components
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Table.jsx
│   │   │   └── LoadingSpinner.jsx
│   │   ├── layout/           # Layout components
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── Footer.jsx
│   │   ├── auth/             # Authentication components
│   │   │   ├── LoginForm.jsx
│   │   │   ├── ActivateAccount.jsx
│   │   │   └── PasskeySetup.jsx
│   │   ├── admin/            # Admin-specific components
│   │   │   ├── StudentManagement.jsx
│   │   │   ├── LecturerManagement.jsx
│   │   │   ├── CourseManagement.jsx
│   │   │   └── ImportStudents.jsx
│   │   ├── lecturer/         # Lecturer-specific components
│   │   │   ├── QRCodeDisplay.jsx
│   │   │   ├── AttendanceMonitor.jsx
│   │   │   └── CourseList.jsx
│   │   └── student/          # Student-specific components
│   │       ├── QRScanner.jsx
│   │       ├── AttendanceHistory.jsx
│   │       └── CourseProgress.jsx
│   ├── pages/
│   │   ├── LandingPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── ActivatePage.jsx
│   │   ├── AdminDashboard.jsx
│   │   ├── LecturerDashboard.jsx
│   │   ├── StudentDashboard.jsx
│   │   └── NotFoundPage.jsx
│   ├── context/
│   │   ├── AuthContext.jsx   # Authentication state
│   │   └── ThemeContext.jsx  # Theme management
│   ├── services/
│   │   ├── api.js            # Axios instance
│   │   ├── authService.js
│   │   ├── studentService.js
│   │   ├── lecturerService.js
│   │   └── adminService.js
│   ├── utils/
│   │   ├── validators.js
│   │   ├── formatters.js
│   │   └── constants.js
│   ├── hooks/
│   │   ├── useAuth.js
│   │   ├── useAttendance.js
│   │   └── useCourses.js
│   ├── App.jsx
│   └── index.jsx
├── public/
│   ├── index.html
│   └── favicon.ico
├── tailwind.config.js
├── package.json
└── .env.example
```

### Backend Architecture
```
backend/
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── migrations/           # Database migrations
├── src/
│   ├── config/
│   │   ├── database.js       # Prisma client
│   │   ├── jwt.js            # JWT configuration
│   │   ├── cors.js           # CORS configuration
│   │   └── constants.js      # Application constants
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── studentController.js
│   │   ├── lecturerController.js
│   │   ├── adminController.js
│   │   ├── courseController.js
│   │   ├── attendanceController.js
│   │   └── reportController.js
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT verification
│   │   ├── roleMiddleware.js     # Role-based access control
│   │   ├── validationMiddleware.js
│   │   ├── rateLimitMiddleware.js
│   │   └── errorMiddleware.js    # Global error handler
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── lecturerRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── courseRoutes.js
│   │   ├── attendanceRoutes.js
│   │   └── reportRoutes.js
│   ├── services/
│   │   ├── authService.js
│   │   ├── studentService.js
│   │   ├── lecturerService.js
│   │   ├── courseService.js
│   │   ├── attendanceService.js
│   │   ├── qrService.js          # QR code generation
│   │   ├── importService.js      # CSV/Excel import
│   │   ├── exportService.js      # PDF/Excel export
│   │   └── reportService.js
│   ├── validators/
│   │   ├── authValidator.js
│   │   ├── studentValidator.js
│   │   ├── lecturerValidator.js
│   │   └── attendanceValidator.js
│   ├── utils/
│   │   ├── crypto.js             # Token generation
│   │   ├── logger.js             # Logging utility
│   │   └── helpers.js
│   ├── socket/
│   │   ├── socketHandler.js      # Socket.IO setup
│   │   └── attendanceEvents.js   # Real-time attendance events
│   └── app.js                    # Express app setup
├── tests/
│   ├── unit/
│   └── integration/
├── package.json
├── .env.example
└── .gitignore
```

## Database Design Decisions

### 1. User-Role Polymorphism
- **Decision**: Separate tables for Student, Lecturer, and Administrator linked to a base User table
- **Rationale**: 
  - Clean separation of role-specific data
  - Easy to extend with new roles
  - Maintains referential integrity
  - Simplifies authentication (single User table for auth)

### 2. Student Registration Workflow
- **Decision**: Hybrid registration - Admin imports students, then students activate accounts
- **Rationale**:
  - Prevents unauthorized self-registration
  - Ensures data accuracy (admin-controlled import)
  - Validates matriculation numbers against official records
  - Reduces fraud and impersonation

### 3. Attendance Session Design
- **Decision**: Separate AttendanceSession and AttendanceRecord tables
- **Rationale**:
  - One session can have multiple student records
  - Session-level metadata (duration, location, status)
  - Record-level details (scan time, location, verification)
  - Efficient querying for session statistics

### 4. Unique Constraint on Attendance
- **Decision**: @@unique([sessionId, studentId]) in AttendanceRecord
- **Rationale**:
  - Database-level prevention of duplicate attendance
  - Ensures one record per student per session
  - Maintains data integrity even if application logic fails

### 5. Cryptographic Session Tokens
- **Decision**: Separate sessionToken field in AttendanceSession
- **Rationale**:
  - QR codes contain only short-lived tokens, not sensitive data
  - Tokens are validated server-side
  - Prevents token reuse after session expiration
  - Tokens are cryptographically secure (cuid + random)

### 6. Audit Logging
- **Decision**: Comprehensive AuditLog table with action types
- **Rationale**:
  - Track all critical system changes
  - Security compliance and accountability
  - Debugging and forensic analysis
  - User activity monitoring

### 7. Academic Structure
- **Decision**: Normalized academic entities (Department, Level, Session, Semester)
- **Rationale**:
  - Flexible academic structure
  - Easy to add new departments/levels
  - Historical data preservation
  - Cross-session reporting

### 8. Passkey/WebAuthn Support
- **Decision**: Separate PasskeyCredential table
- **Rationale**:
  - Supports multiple passkeys per user
  - Future-proof authentication
  - Optional biometric authentication
  - Separate from password auth

## Security Architecture

### Authentication Flow
1. **Password-based**:
  ``   User → POST /api/auth/login
   → Validate credentials
   → Generate JWT token
   → Set HTTP-only cookie
   → Return user data
   ```

2. **Passkey-based**:
   ```
   User → WebAuthn challenge
   → Verify credential
   → Generate JWT token
   → Set HTTP-only cookie
   → Return user data
   ```

### Authorization Model
- **Role-Based Access Control (RBAC)**:
  - Middleware checks user role before route access
  - Role-specific route guards
  - Resource-level ownership checks (e.g., lecturers can only access their own courses)

### QR Code Security
- **Token Generation**: Cryptographically random tokens (32 bytes)
- **Token Expiration**: Tokens valid only for session duration
- **One-Time Use**: Tokens invalidated after session close
- **Server Validation**: All attendance validated server-side
- **Rate Limiting**: Prevent brute-force token guessing

### API Security
- **JWT Validation**: All protected routes require valid JWT
- **HTTP-only Cookies**: Tokens stored in secure cookies, not localStorage
- **CSRF Protection**: SameSite cookie attribute
- **CORS**: Restricted to frontend origin
- **Rate Limiting**: Per-IP and per-user limits
- **Input Validation**: Joi schemas for all inputs
- **SQL Injection Prevention**: Prisma ORM parameterized queries
- **XSS Prevention**: React's built-in escaping + Content Security Policy

### Data Protection
- **Password Hashing**: bcrypt with cost factor 12
- **Sensitive Data**: No sensitive data in QR codes
- **PII**: Limited collection, stored securely
- **Audit Trail**: All modifications logged

## Real-Time Architecture
- **Socket.IO** for real-time attendance updates
- **Events**:
  - `attendance:recorded` - When student scans QR
  - `session:started` - When lecturer starts session
  - `session:closed` - When lecturer closes session
  - `session:updated` - Real-time attendance count updates

## Performance Considerations
- **Database Indexing**: Strategic indexes on frequently queried fields
- **Connection Pooling**: Prisma connection pooling
- **Caching**: Consider Redis for session tokens (future enhancement)
- **Pagination**: All list endpoints support pagination
- **Lazy Loading**: Frontend lazy loads components and data

## Scalability Considerations
- **Horizontal Scaling**: Stateless backend (JWT auth)
- **Database**: PostgreSQL can scale vertically; consider read replicas for reporting
- **File Storage**: Cloud storage for profile pictures, exports
- **Load Balancing**: Can be added behind reverse proxy
- **Microservices Ready**: Modular architecture allows future separation

## Deployment Architecture
```
┌─────────────────┐
│   Vercel CDN    │
│  (Frontend)     │
└────────┬────────┘
         │ HTTPS
         ▼
┌─────────────────┐
│   Render/Railway│
│   (Backend)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Supabase/Render│
│  (PostgreSQL)   │
└─────────────────┘
```

## Environment Variables

### Frontend (.env)
```
VITE_API_URL=https://lawtrack-api.example.com
VITE_APP_NAME=LAWTRACK
```

### Backend (.env)
```
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://user:pass@host:5432/lawtrack
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
FRONTEND_URL=https://lawtrack.vercel.app
CORS_ORIGIN=https://lawtrack.vercel.app
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Development Workflow
1. **Database Changes**: Modify schema.prisma → Run migration
2. **API Changes**: Update controller/service → Update routes → Add tests
3. **Frontend Changes**: Update component → Update service → Add tests
4. **Testing**: Run unit tests → Run integration tests → Manual testing
5. **Deployment**: Git push → CI/CD pipeline → Automatic deployment

## Monitoring & Logging
- **Application Logs**: Winston or Pino
- **Error Tracking**: Sentry (optional)
- **Performance Monitoring**: New Relic or Datadog (optional)
- **Database Monitoring**: Supabase dashboard or pgAdmin
- **API Monitoring**: Custom middleware for request logging

## Backup Strategy
- **Database**: Daily automated backups (Supabase/Render)
- **Retention**: 30-day retention for backups
- **Export**: Regular export of critical data (students, attendance)

## Compliance & Privacy
- **Data Protection**: Nigerian Data Protection Act compliance
- **Privacy Policy**: Clear data collection and usage policy
- **Consent**: User consent for data processing
- **Data Retention**: Configurable data retention policies
- **Right to Deletion**: Account deletion with data removal
