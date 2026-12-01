import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

import User from '../models/User.js';
import Student from '../models/Student.js';
import Lecturer from '../models/Lecturer.js';
import Administrator from '../models/Administrator.js';
import Department from '../models/Department.js';
import AcademicLevel from '../models/AcademicLevel.js';
import AcademicSession from '../models/AcademicSession.js';
import Course from '../models/Course.js';
import CourseAssignment from '../models/CourseAssignment.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seed...');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Hash default password
    const passwordHash = await bcrypt.hash('Password123!', 12);

    // Create Department
    const department = await Department.create({
      name: 'Department of Law',
      code: 'LAW',
      faculty: 'Faculty of Law',
      description: 'Department of Law, Nnamdi Azikiwe University, Awka',
    });
    console.log(`✅ Created department: ${department.name}`);

    // Create Academic Levels
    const levels = [
      { name: '100 Level', level: 100, description: 'First year students' },
      { name: '200 Level', level: 200, description: 'Second year students' },
      { name: '300 Level', level: 300, description: 'Third year students' },
      { name: '400 Level', level: 400, description: 'Fourth year students' },
      { name: '500 Level', level: 500, description: 'Fifth year students' },
    ];

    const createdLevels = await AcademicLevel.insertMany(levels);
    console.log(`✅ Created ${createdLevels.length} academic levels`);

    // Create Academic Session
    const academicSession = await AcademicSession.create({
      name: '2024/2025',
      startDate: new Date('2024-09-01'),
      endDate: new Date('2025-07-31'),
      isActive: true,
    });
    console.log(`✅ Created academic session: ${academicSession.name}`);

    // Create Administrator
    const adminUser = await User.create({
      email: 'admin@lawtrack.unizik.edu.ng',
      passwordHash,
      role: 'ADMIN',
      accountStatus: 'ACTIVE',
    });

    await Administrator.create({
      userId: adminUser._id,
      firstName: 'System',
      lastName: 'Administrator',
      departmentId: department._id,
    });
    console.log(`✅ Created administrator: admin@lawtrack.unizik.edu.ng`);

    // Create Sample Lecturer
    const lecturerUser = await User.create({
      email: 'lecturer@lawtrack.unizik.edu.ng',
      passwordHash,
      role: 'LECTURER',
      accountStatus: 'ACTIVE',
    });

    const lecturer = await Lecturer.create({
      userId: lecturerUser._id,
      staffId: 'LAW/001',
      firstName: 'John',
      lastName: 'Doe',
      title: 'Dr',
      departmentId: department._id,
    });
    console.log(`✅ Created lecturer: lecturer@lawtrack.unizik.edu.ng`);

    // Create Sample Courses
    const courses = [
      { code: 'LAW101', title: 'Introduction to Law', creditUnits: 3, level: 100 },
      { code: 'LAW102', title: 'Nigerian Legal System', creditUnits: 3, level: 100 },
      { code: 'LAW201', title: 'Law of Contract I', creditUnits: 4, level: 200 },
      { code: 'LAW202', title: 'Law of Torts', creditUnits: 3, level: 200 },
      { code: 'LAW301', title: 'Criminal Law I', creditUnits: 4, level: 300 },
      { code: 'LAW302', title: 'Constitutional Law', creditUnits: 4, level: 300 },
      { code: 'LAW401', title: 'Law of Evidence', creditUnits: 4, level: 400 },
      { code: 'LAW402', title: 'Company Law', creditUnits: 3, level: 400 },
      { code: 'LAW501', title: 'International Law', creditUnits: 3, level: 500 },
      { code: 'LAW502', title: 'Jurisprudence', creditUnits: 3, level: 500 },
    ];

    const levelMap = {};
    createdLevels.forEach(level => {
      levelMap[level.level] = level._id;
    });

    const createdCourses = await Course.insertMany(
      courses.map(course => ({
        code: course.code,
        title: course.title,
        creditUnits: course.creditUnits,
        departmentId: department._id,
        academicLevelId: levelMap[course.level],
        academicSessionId: academicSession._id,
      }))
    );
    console.log(`✅ Created ${createdCourses.length} courses`);

    // Assign lecturer to all courses
    const courseAssignments = createdCourses.map(course => ({
      courseId: course._id,
      lecturerId: lecturer._id,
    }));
    await CourseAssignment.insertMany(courseAssignments);
    console.log(`✅ Assigned lecturer to ${courseAssignments.length} courses`);

    // Create Sample Students (for testing)
    const sampleStudents = [
      { matricNumber: '2024001', firstName: 'Chinedu', lastName: 'Okafor', level: 100, gender: 'MALE' },
      { matricNumber: '2024002', firstName: 'Adaobi', lastName: 'Nwosu', level: 100, gender: 'FEMALE' },
      { matricNumber: '2023001', firstName: 'Emeka', lastName: 'Eze', level: 200, gender: 'MALE' },
      { matricNumber: '2023002', firstName: 'Chioma', lastName: 'Okonkwo', level: 200, gender: 'FEMALE' },
      { matricNumber: '2022001', firstName: 'Ifeanyi', lastName: 'Obi', level: 300, gender: 'MALE' },
    ];

    for (const studentData of sampleStudents) {
      const studentUser = await User.create({
        email: `${studentData.matricNumber}@lawtrack.unizik.edu.ng`,
        passwordHash,
        role: 'STUDENT',
        accountStatus: 'ACTIVE',
      });

      await Student.create({
        userId: studentUser._id,
        matricNumber: studentData.matricNumber,
        firstName: studentData.firstName,
        lastName: studentData.lastName,
        email: `${studentData.matricNumber}@lawtrack.unizik.edu.ng`,
        phoneNumber: '+2348012345678',
        gender: studentData.gender,
        departmentId: department._id,
        academicLevelId: levelMap[studentData.level],
        currentSessionId: academicSession._id,
        accountActivated: true,
      });
    }
    console.log(`✅ Created ${sampleStudents.length} sample students`);

    console.log('🎉 Database seed completed successfully!');
    console.log('\n📋 Default Credentials:');
    console.log('  Admin: admin@lawtrack.unizik.edu.ng / Password123!');
    console.log('  Lecturer: lecturer@lawtrack.unizik.edu.ng / Password123!');
    console.log('  Students: 2024001@lawtrack.unizik.edu.ng / Password123!');
    console.log('           (and similar for other matric numbers)');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
