// Sample data used while VITE_USE_MOCK_DATA is enabled.
// Replace with real Django API responses (project: "attendance", app: "core") via src/services/.

export const SAMPLE_USERS = [
  {
    id: 1,
    username: 'prof.sharma',
    password: 'password123',
    name: 'Dr. Ananya Sharma',
    role: 'teacher',
    department: 'Computer Science',
    email: 'ananya.sharma@college.edu',
    employeeId: 'FAC-1042',
  },
  {
    id: 2,
    username: 'rahul.verma',
    password: 'password123',
    name: 'Rahul Verma',
    role: 'student',
    department: 'Computer Science',
    semester: 'Semester 5',
    rollNo: 'CS2024-018',
    email: 'rahul.verma@college.edu',
  },
];

export const SAMPLE_CLASSES = [
  { id: 'cs-5a', name: 'B.Sc CS - Sem 5 (A)', totalStudents: 48 },
  { id: 'cs-5b', name: 'B.Sc CS - Sem 5 (B)', totalStudents: 44 },
  { id: 'cs-3a', name: 'B.Sc CS - Sem 3 (A)', totalStudents: 52 },
];

export const SAMPLE_SUBJECTS = [
  { id: 'dbms', code: 'CS501', name: 'Database Management Systems' },
  { id: 'os', code: 'CS502', name: 'Operating Systems' },
  { id: 'cn', code: 'CS503', name: 'Computer Networks' },
  { id: 'se', code: 'CS504', name: 'Software Engineering' },
];
