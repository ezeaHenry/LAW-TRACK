import api from './api';

export const lecturerService = {
  getProfile: async () => {
    const response = await api.get('/api/lecturers/profile');
    return response.data;
  },

  getAssignedCourses: async () => {
    const response = await api.get('/api/lecturers/courses');
    return response.data;
  },

  getCourseStudents: async (courseId) => {
    const response = await api.get(`/api/lecturers/courses/${courseId}/students`);
    return response.data;
  },
};
