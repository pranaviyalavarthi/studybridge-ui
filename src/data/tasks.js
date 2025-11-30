export const mockStudyPlans = [{
  id: 'plan-1',
  studentId: '1',
  title: 'Calculus Mastery',
  description: 'Master fundamental calculus concepts including limits, derivatives, and integrals',
  subject: 'Mathematics',
  startDate: '2025-11-01',
  endDate: '2025-12-15',
  status: 'active',
  progress: 35
}, {
  id: 'plan-2',
  studentId: '1',
  title: 'Python Programming',
  description: 'Learn Python from basics to intermediate level with focus on data structures',
  subject: 'Computer Science',
  startDate: '2025-11-11',
  endDate: '2025-11-30',
  status: 'active',
  progress: 20
}, {
  id: 'plan-3',
  studentId: '1',
  title: 'Academic Writing Skills',
  description: 'Improve essay writing and academic communication skills',
  subject: 'English',
  startDate: '2025-11-15',
  endDate: '2025-11-31',
  status: 'active',
  progress: 75
}];
export const mockTasks = [{
  id: 'task-1',
  planId: 'plan-1',
  studentId: '1',
  title: 'Complete Chapter 3 Exercises',
  description: 'Work through derivative problems 1-25',
  dueDate: '2025-11-18',
  status: 'in-progress',
  priority: 'high',
  subject: 'Mathematics',
  sessionId: '1',
  estimatedHours: 2
}, {
  id: 'task-2',
  planId: 'plan-1',
  studentId: '1',
  title: 'Review Limit Theorems',
  description: 'Study and memorize key limit theorems for the upcoming quiz',
  dueDate: '2025-11-20',
  status: 'todo',
  priority: 'medium',
  subject: 'Mathematics',
  estimatedHours: 1.5
}, {
  id: 'task-3',
  planId: 'plan-2',
  studentId: '1',
  title: 'Practice Dictionary Operations',
  description: 'Complete coding exercises on nested dictionaries and iteration',
  dueDate: '2025-11-19',
  status: 'todo',
  priority: 'high',
  subject: 'Computer Science',
  sessionId: '2',
  estimatedHours: 3
}, {
  id: 'task-4',
  planId: 'plan-3',
  studentId: '1',
  title: 'Revise Essay Draft',
  description: 'Apply feedback from Emma on thesis statement and paragraph structure',
  dueDate: '2025-11-17',
  status: 'completed',
  priority: 'medium',
  subject: 'English',
  estimatedHours: 2
}, {
  id: 'task-5',
  planId: 'plan-1',
  studentId: '1',
  title: 'Chain Rule Practice Problems',
  description: 'Solve 15 chain rule problems from textbook',
  dueDate: '2025-11-19',
  status: 'todo',
  priority: 'high',
  subject: 'Mathematics',
  estimatedHours: 2.5
}];