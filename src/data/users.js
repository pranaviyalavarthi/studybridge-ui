export const mockUsers = [{
  id: '1',
  name: 'Alice Johnson',
  email: 'alice@studybridge.com',
  role: 'student',
  avatar: 'https://images.unsplash.com/photo-1494790108755-2616b1e6f06e?w=150&h=150&fit=crop&crop=face',
  joinedDate: '2024-01-15'
}, {
  id: '2',
  name: 'Dr. Sarah Chen',
  email: 'sarah.chen@studybridge.com',
  role: 'tutor',
  avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&h=150&fit=crop&crop=face',
  bio: 'PhD in Mathematics with 8+ years of tutoring experience. Specializes in calculus and linear algebra.',
  subjects: ['Mathematics', 'Calculus', 'Linear Algebra', 'Statistics'],
  rating: 4.9,
  totalRatings: 127,
  hourlyRate: 65,
  verified: true,
  joinedDate: '2023-08-20'
}, {
  id: '3',
  name: 'Prof. Michael Rodriguez',
  email: 'michael.r@studybridge.com',
  role: 'tutor',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
  bio: 'Computer Science professor with expertise in algorithms, data structures, and machine learning.',
  subjects: ['Computer Science', 'Python', 'Algorithms', 'Machine Learning'],
  rating: 4.8,
  totalRatings: 94,
  hourlyRate: 75,
  verified: true,
  joinedDate: '2023-06-10'
}, {
  id: '4',
  name: 'Emma Thompson',
  email: 'emma.t@studybridge.com',
  role: 'tutor',
  avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
  bio: 'Certified English teacher with specialization in academic writing and literature analysis.',
  subjects: ['English', 'Writing', 'Literature', 'Essay Writing'],
  rating: 4.7,
  totalRatings: 81,
  hourlyRate: 45,
  verified: true,
  joinedDate: '2023-09-05'
}, {
  id: '5',
  name: 'David Kim',
  email: 'david.kim@studybridge.com',
  role: 'student',
  avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
  joinedDate: '2024-02-28'
}];
export const currentUser = mockUsers[0]; // Alice Johnson (student)