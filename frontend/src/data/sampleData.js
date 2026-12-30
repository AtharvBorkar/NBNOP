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

export const LECTURE_TIME_SLOTS = [
  { value: '09:00', label: '09:00 – 10:00' },
  { value: '10:00', label: '10:00 – 11:00' },
  { value: '11:15', label: '11:15 – 12:15' },
  { value: '13:15', label: '13:15 – 14:15' },
  { value: '14:15', label: '14:15 – 15:15' },
  { value: '15:30', label: '15:30 – 16:30' },
];

const FIRST_NAMES = [
  'Aarav', 'Aditi', 'Akash', 'Ananya', 'Arjun', 'Bhavna', 'Chirag', 'Deepak',
  'Devika', 'Dhruv', 'Divya', 'Gaurav', 'Harsh', 'Ishita', 'Karan', 'Kavya',
  'Kunal', 'Manisha', 'Meera', 'Mohit', 'Neha', 'Nikhil', 'Pooja', 'Pranav',
  'Priya', 'Rahul', 'Riya', 'Rohan', 'Sakshi', 'Sandeep', 'Shreya', 'Siddharth',
  'Sneha', 'Suresh', 'Tanvi', 'Tushar', 'Varun', 'Vidya', 'Vikram', 'Yash',
  'Zoya', 'Ankit', 'Kritika', 'Nitin', 'Pallavi', 'Rajat', 'Simran', 'Tarun',
  'Utkarsh', 'Vandana', 'Ashish', 'Bhumi',
];

const LAST_NAMES = [
  'Desai', 'Gupta', 'Iyer', 'Jain', 'Joshi', 'Kapoor', 'Kulkarni', 'Malhotra',
  'Mehta', 'Menon', 'Mishra', 'Nair', 'Patel', 'Rao', 'Reddy', 'Sharma',
  'Singh', 'Tiwari', 'Verma', 'Yadav', 'Bhatt', 'Chauhan', 'Gowda', 'Pillai',
];

function buildRoster(classId, count, seedOffset = 0) {
  return Array.from({ length: count }, (_, idx) => {
    const rollNum = idx + 1;
    const first = FIRST_NAMES[(idx + seedOffset) % FIRST_NAMES.length];
    const last = LAST_NAMES[(idx * 3 + seedOffset) % LAST_NAMES.length];
    const isSampleStudent = classId === 'cs-5a' && rollNum === 18;
    const name = isSampleStudent ? 'Rahul Verma' : `${first} ${last}`;
    return {
      id: `${classId}-${String(rollNum).padStart(2, '0')}`,
      rollNo: String(rollNum).padStart(2, '0'),
      fullRollNo: `${classId.toUpperCase()}-${String(rollNum).padStart(3, '0')}`,
      name,
      shortName: name.split(' ')[0],
    };
  });
}

export const SAMPLE_STUDENTS_BY_CLASS = {
  'cs-5a': buildRoster('cs-5a', 48, 0),
  'cs-5b': buildRoster('cs-5b', 44, 7),
  'cs-3a': buildRoster('cs-3a', 52, 13),
};
