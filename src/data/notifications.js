export const mockNotifications = [{
  id: 'notif-1',
  userId: '1',
  title: 'Session Reminder',
  message: 'Your calculus session with Dr. Sarah Chen starts in 1 hour',
  type: 'reminder',
  read: false,
  timestamp: '2025-11-17T13:00:00Z',
  actionUrl: '/student/session/1',
  actionText: 'Join Session'
}, {
  id: 'notif-2',
  userId: '1',
  title: 'Booking Confirmed',
  message: 'Your Python session with Prof. Michael Rodriguez has been confirmed for tomorrow at 4:00 PM',
  type: 'booking',
  read: false,
  timestamp: '2025-11-16T18:30:00Z',
  actionUrl: '/student/session/2',
  actionText: 'View Details'
}, {
  id: 'notif-3',
  userId: '1',
  title: 'Rate Your Session',
  message: 'How was your essay writing session with Emma Thompson?',
  type: 'rating',
  read: true,
  timestamp: '2025-11-10T15:30:00Z',
  actionUrl: '/student/history',
  actionText: 'Rate Session'
}, {
  id: 'notif-4',
  userId: '1',
  title: 'Task Due Soon',
  message: 'Your calculus homework is due tomorrow',
  type: 'reminder',
  read: true,
  timestamp: '2025-11-16T09:00:00Z',
  actionUrl: '/student/planner/plan-1',
  actionText: 'View Tasks'
}, {
  id: 'notif-5',
  userId: '1',
  title: 'Payment Processed',
  message: 'Payment of $45.00 for your English session has been processed',
  type: 'payment',
  read: true,
  timestamp: '2025-11-10T14:00:00Z'
}, {
  id: 'notif-6',
  userId: '1',
  title: 'New Study Plan',
  message: 'Your "Calculus Mastery" study plan is now active',
  type: 'system',
  read: true,
  timestamp: '2025-11-01T10:00:00Z',
  actionUrl: '/student/planner/plan-1',
  actionText: 'View Plan'
}, {
  id: 'notif-7',
  userId: '1',
  title: 'New Message from Tutor',
  message: 'Dr. Sarah Chen sent you resources for practice.',
  type: 'system',
  read: false,
  timestamp: '2025-11-16T20:45:00Z'
}, {
  id: 'notif-8',
  userId: '1',
  title: 'Schedule Change',
  message: 'Your Literature Analysis session moved to 7:00 PM on Sep 20.',
  type: 'reminder',
  read: false,
  timestamp: '2025-11-16T19:15:00Z',
  actionUrl: '/student/sessions',
  actionText: 'Review Schedule'
}, {
  id: 'notif-9',
  userId: '1',
  title: 'Recommended Tutor',
  message: 'Based on your study plan, check out Algebra specialists.',
  type: 'system',
  read: true,
  timestamp: '2025-11-15T12:00:00Z',
  actionUrl: '/student/find-tutor',
  actionText: 'Browse Tutors'
}];