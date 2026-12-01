import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { lecturerService } from '../services/lecturerService';
import { attendanceService } from '../services/attendanceService';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { QrCode, Users, LogOut, BookOpen, Play, Square } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { io } from 'socket.io-client';

const LecturerDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [activeSessions, setActiveSessions] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [sessionDuration, setSessionDuration] = useState(60);
  const [qrCode, setQrCode] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadActiveSessions, 10000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activeSessionId) return undefined;

    const socket = io(import.meta.env.VITE_API_URL || 'http://localhost:3000', { withCredentials: true });
    socket.emit('join-session', activeSessionId);

    const rotation = setInterval(async () => {
      try {
        const result = await attendanceService.rotateSessionToken(activeSessionId);
        setQrCode(result.data.sessionToken);
      } catch (error) {
        if (error.response?.status === 403) {
          setActiveSessionId(null);
          setQrCode(null);
          await loadActiveSessions();
        }
      }
    }, 30000);

    return () => {
      clearInterval(rotation);
      socket.disconnect();
    };
  }, [activeSessionId]);

  const loadDashboardData = async () => {
    try {
      const [profileRes, coursesRes] = await Promise.all([
        lecturerService.getProfile(),
        lecturerService.getAssignedCourses(),
      ]);
      setProfile(profileRes.data.lecturer);
      setCourses(coursesRes.data.courses);
      await loadActiveSessions();
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadActiveSessions = async () => {
    try {
      const res = await attendanceService.getActiveSessions();
      setActiveSessions(res.data.sessions);
    } catch (error) {
      console.error('Failed to load active sessions:', error);
    }
  };

  const handleStartSession = async () => {
    if (!selectedCourse) {
      alert('Please select a course');
      return;
    }

    try {
      const res = await attendanceService.startSession({
        courseId: selectedCourse,
        durationMinutes: sessionDuration,
        academicSessionId: profile?.departmentId, // This should come from active session
      });
      
      setQrCode(res.data.session.sessionToken);
      setActiveSessionId(res.data.session.id);
      loadActiveSessions();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to start session');
    }
  };

  const handleCloseSession = async (sessionId) => {
    if (!confirm('Are you sure you want to close this attendance session?')) {
      return;
    }

    try {
      await attendanceService.closeSession(sessionId);
      setQrCode(null);
      setActiveSessionId(null);
      loadActiveSessions();
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to close session');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-primary-700">LAWTRACK</h1>
            <p className="text-sm text-gray-600">Lecturer Dashboard</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {profile?.title} {profile?.firstName} {profile?.lastName}
            </span>
            <Button variant="secondary" onClick={handleLogout}>
              <LogOut className="w-4 h-4 inline mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <Card>
            <div className="flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Assigned Courses</p>
                <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-4">
              <div className="bg-green-100 p-3 rounded-full">
                <QrCode className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Sessions</p>
                <p className="text-2xl font-bold text-gray-900">{activeSessions.length}</p>
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-4">
              <div className="bg-purple-100 p-3 rounded-full">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Students</p>
                <p className="text-2xl font-bold text-gray-900">
                  {courses.reduce((sum, c) => sum + (c.studentCount || 0), 0)}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Start New Session */}
        <Card className="mb-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">Start Attendance Session</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Select Course</label>
              <select
                className="input-field"
                value={selectedCourse || ''}
                onChange={(e) => setSelectedCourse(e.target.value)}
              >
                <option value="">-- Select Course --</option>
                {courses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.code} - {course.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Duration (minutes)</label>
              <input
                type="number"
                className="input-field"
                value={sessionDuration}
                onChange={(e) => setSessionDuration(parseInt(e.target.value))}
                min="5"
                max="300"
              />
            </div>

            <div className="flex items-end">
              <Button onClick={handleStartSession} className="w-full">
                <Play className="w-4 h-4 inline mr-2" />
                Start Session
              </Button>
            </div>
          </div>

          {qrCode && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg text-center">
              <p className="text-sm text-gray-600 mb-2">QR Code Token (for demo):</p>
              <div className="flex justify-center mb-4">
                <QRCodeSVG value={qrCode} size={220} level="M" includeMargin />
              </div>
              <code className="bg-white px-3 py-2 rounded border block mb-4 break-all">{qrCode}</code>
            </div>
          )}
        </Card>

        {/* Active Sessions */}
        <Card>
          <h3 className="text-lg font-bold text-gray-900 mb-4">Active Sessions</h3>
          
          {activeSessions.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No active sessions</p>
          ) : (
            <div className="space-y-4">
              {activeSessions.map((session) => (
                <div key={session._id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {session.courseId?.code} - {session.courseId?.title}
                      </h4>
                      <p className="text-sm text-gray-600">
                        Started: {new Date(session.startTime).toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-600">
                        Ends: {new Date(session.endTime).toLocaleString()}
                      </p>
                    </div>
                    <Button
                      variant="danger"
                      onClick={() => handleCloseSession(session._id)}
                    >
                      <Square className="w-4 h-4 inline mr-2" />
                      Close
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </main>
    </div>
  );
};

export default LecturerDashboard;
