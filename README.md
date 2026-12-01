# LAWTRACK - UNIZIK Law Department Attendance Management System

A modern, secure, QR code-based automated attendance management system for the Department of Law, Nnamdi Azikiwe University (UNIZIK), Awka, Nigeria.

## 🚀 Features

### For Students
- **Account Activation**: Activate accounts using matriculation numbers
- **QR Code Scanning**: Scan classroom QR codes to mark attendance
- **Attendance History**: View complete attendance records
- **Attendance Statistics**: Track attendance percentages per course
- **Mobile-Friendly**: Optimized for smartphone use

### For Lecturers
- **Course Management**: View assigned courses and enrolled students
- **QR Code Generation**: Generate dynamic, secure QR codes for attendance
- **Real-Time Monitoring**: Track attendance as students scan QR codes
- **Session Control**: Start, monitor, and close attendance sessions
- **Attendance Reports**: View and export attendance records

### For Administrators
- **User Management**: Manage students, lecturers, and administrators
- **Student Import**: Bulk import students via CSV/Excel files
- **Course Management**: Create courses and assign lecturers
- **Department Management**: Manage departments, levels, and sessions
- **Attendance Monitoring**: View all attendance sessions and records
- **Audit Logs**: Track all system activities
- **Reports**: Generate and export attendance reports (PDF/Excel)

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (HTTP-only cookies)
- **Password Hashing**: bcrypt (cost factor: 12)
- **Real-time**: Socket.IO
- **QR Code**: qrcode
- **CSV Parsing**: papaparse
- **PDF Generation**: pdfkit
- **Excel Generation**: exceljs
- **Validation**: express-validator, Joi
- **Security**: helmet, cors, express-rate-limit

### Frontend
- **Framework**: React.js 18+
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **QR Code**: qrcode.react
- **QR Scanner**: react-qr-reader
- **Charts**: Recharts
- **Icons**: Lucide React
- **Forms**: React Hook Form

## 📋 Prerequisites

- Node.js 18+ and npm 9+
- MongoDB (local or MongoDB Atlas)
- Git

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd "Law Attandance"
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/lawtrack
# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/lawtrack?retryWrites=true&w=majority

# Server Configuration
NODE_ENV=development
PORT=3000

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Frontend Configuration
FRONTEND_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# QR Code Configuration
QR_TOKEN_EXPIRY_MINUTES=60
```

### 3. Seed the Database

```bash
npm run seed
```

This will create:
- Default administrator account
- Sample lecturer account
- Sample student accounts
- Department, academic levels, and sessions
- Sample courses

**Default Credentials:**
- Admin: `admin@lawtrack.unizik.edu.ng` / `Password123!`
- Lecturer: `lecturer@lawtrack.unizik.edu.ng` / `Password123!`
- Students: `2024001@lawtrack.unizik.edu.ng` / `Password123!` (and similar for other matric numbers)

### 4. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:3000
```

## 🚀 Running the Application

### Start Backend

```bash
cd backend
npm run dev
```

The backend will run on `http://localhost:3000`

### Start Frontend

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:5173`

## 📱 Usage

### Student Workflow

1. **Account Activation**:
   - Visit `/activate`
   - Enter matriculation number
   - Create password
   - Account is now activated

2. **Login**:
   - Visit `/login`
   - Enter matriculation number and password
   - Access student dashboard

3. **Mark Attendance**:
   - Open QR scanner in dashboard
   - Scan lecturer's QR code
   - Receive confirmation

### Lecturer Workflow

1. **Login**:
   - Visit `/login`
   - Enter email and password
   - Access lecturer dashboard

2. **Start Attendance**:
   - Select course
   - Set duration
   - Generate QR code
   - Display for students

3. **Monitor**:
   - View real-time attendance
   - Close session when done

### Administrator Workflow

1. **Login**:
   - Visit `/login`
   - Enter admin credentials
   - Access admin dashboard

2. **Manage Students**:
   - Import via CSV
   - View and filter students
   - Activate/suspend accounts

3. **Manage Courses**:
   - Create courses
   - Assign lecturers
   - View enrollments

## 📁 Project Structure

```
lawtrack/
├── backend/                 # Node.js/Express API
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Auth, validation, error handling
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── validators/     # Input validation schemas
│   │   └── app.js          # Express app setup
│   ├── package.json
│   └── .env.example
├── frontend/               # React.js SPA
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React Context (Auth)
│   │   ├── pages/          # Page components
│   │   ├── services/       # API client
│   │   ├── utils/          # Helper functions
│   │   ├── App.jsx         # Root component
│   │   └── main.jsx        # Entry point
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## 🔐 Security Features

- **JWT Authentication**: Secure token-based authentication with HTTP-only cookies
- **Password Hashing**: bcrypt with cost factor 12
- **Rate Limiting**: Configurable rate limits per endpoint
- **Input Validation**: Comprehensive input validation and sanitization
- **Role-Based Access Control**: Strict role-based permissions
- **Dynamic QR Codes**: Short-lived, cryptographically secure session tokens
- **Audit Logging**: Complete audit trail of all system activities
- **CORS Protection**: Configured CORS for frontend origin
- **Security Headers**: Helmet.js for secure HTTP headers

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/change-password` - Change password

### Students
- `POST /api/students/activate` - Activate student account
- `GET /api/students/profile` - Get student profile
- `GET /api/students/courses` - Get student courses
- `GET /api/students/attendance` - Get attendance history
- `GET /api/students/attendance/stats` - Get attendance statistics

### Lecturers
- `GET /api/lecturers/profile` - Get lecturer profile
- `GET /api/lecturers/courses` - Get assigned courses
- `GET /api/lecturers/courses/:courseId/students` - Get course students

### Administrators
- `GET /api/admin/dashboard/stats` - Dashboard statistics
- `POST /api/admin/students/import` - Import students (CSV)
- `GET /api/admin/students` - Get all students
- `PUT /api/admin/students/:studentId/status` - Update student status
- `GET /api/admin/lecturers` - Get all lecturers
- `GET /api/admin/courses` - Get all courses
- `POST /api/admin/courses` - Create course
- `POST /api/admin/courses/assign-lecturer` - Assign lecturer to course
- `GET /api/admin/departments` - Get departments
- `POST /api/admin/departments` - Create department
- `GET /api/admin/academic-levels` - Get academic levels
- `POST /api/admin/academic-levels` - Create academic level
- `GET /api/admin/academic-sessions` - Get academic sessions
- `POST /api/admin/academic-sessions` - Create academic session
- `GET /api/admin/audit-logs` - Get audit logs

### Attendance
- `POST /api/attendance/session/start` - Start attendance session
- `GET /api/attendance/session/token/:token` - Validate session token
- `POST /api/attendance/record` - Record attendance
- `PUT /api/attendance/session/:sessionId/close` - Close session
- `GET /api/attendance/session/:sessionId/attendance` - Get session attendance
- `GET /api/attendance/sessions/active` - Get active sessions
- `GET /api/attendance/sessions/history` - Get session history

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests (to be implemented)
cd frontend
npm test
```

## 📦 Deployment

### Backend Deployment (Render/Railway)

1. Push backend code to GitHub
2. Connect repository to Render/Railway
3. Set environment variables
4. Deploy

### Frontend Deployment (Vercel)

1. Push frontend code to GitHub
2. Connect repository to Vercel
3. Set environment variable: `VITE_API_URL`
4. Deploy

### Database (MongoDB Atlas)

1. Create MongoDB Atlas account
2. Create cluster
3. Get connection string
4. Update `MONGODB_URI` in backend `.env`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Development Team

LAWTRACK Development Team
Department of Law, Nnamdi Azikiwe University, Awka

## 📞 Support

For support, email admin@lawtrack.unizik.edu.ng

---

**Note**: This is a production-ready application. Ensure you change all default passwords and secrets before deploying to production.
