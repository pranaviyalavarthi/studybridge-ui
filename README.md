# StudyBridge AI - Tutoring Platform Prototype

A production-grade React prototype for a comprehensive tutoring platform with student and tutor dashboards, booking flows, session management, and study planning.

## 🚀 Quick Start

Using npm:

```bash
npm install
npm run dev
```

Using pnpm:

```bash
pnpm install
pnpm dev
```

Open [http://localhost:8080](http://localhost:8080) in your browser.

## 📱 Features

- **Authentication** - Login/signup with role selection (student/tutor)
- **Dual Dashboards** - Separate interfaces for students and tutors
- **Tutor Discovery** - Search and filter tutors by subject, price, rating
- **Booking System** - Complete booking flow with time slot selection
- **Session Rooms** - Live chat, notes editor, and AI summary generation
- **Study Planner** - Task management and progress tracking
- **History & Reviews** - Session history with rating system
- **Notifications** - Real-time updates and reminders

## 🎯 Demo Credentials

* student@example.com / student123 → role student
* tutor@example.com / tutor123 → role tutor

## 📁 Project Structure

```
src/
├── components/
│   ├── layout/          # App layout, sidebar, navigation
│   └── ui/              # shadcn/ui components
├── data/                # Mock data files
│   ├── users.js         # User profiles and authentication
│   ├── sessions.js      # Tutoring sessions
│   ├── availability.js  # Tutor availability slots
│   ├── tasks.js         # Study plans and tasks
│   ├── messages.js      # Chat messages
│   ├── ratings.js       # Reviews and ratings
│   └── notifications.js # System notifications
├── pages/               # Route components
│   ├── Login.jsx        # Authentication
│   ├── StudentDashboard.jsx
│   ├── TutorDashboard.jsx
│   ├── FindTutor.jsx    # Tutor discovery
│   ├── TutorProfile.jsx # Individual tutor pages
│   ├── BookingFlow.jsx  # Booking confirmation
│   ├── SessionRoom.jsx  # Live session interface
│   ├── StudyPlanner.jsx # Study plan management
│   ├── History.jsx      # Session history
│   └── Notifications.jsx
└── hooks/               # Custom React hooks
```

## 🔧 Customizing Mock Data

All data is stored in JavaScript files in the `/src/data` directory. To modify:

1. **Users** (`/src/data/users.js`) - Add/edit student and tutor profiles
2. **Sessions** (`/src/data/sessions.js`) - Modify tutoring sessions
3. **Availability** (`/src/data/availability.js`) - Update tutor schedules
4. **Tasks** (`/src/data/tasks.js`) - Change study plans and tasks
5. **Messages** (`/src/data/messages.js`) - Edit chat conversations
6. **Ratings** (`/src/data/ratings.js`) - Update reviews and ratings
7. **Notifications** (`/src/data/notifications.js`) - Modify system alerts

Simply edit the mock arrays and refresh the app to see changes.

## 🎨 Design System

The app uses a custom design system built on Tailwind CSS with:

- **Academic color palette** with professional blue primary
- **Semantic tokens** for consistent theming
- **Responsive design** with mobile-first approach
- **Accessible components** with proper ARIA labels
- **Loading states** and empty state handling

## 📸 Screenshots

The app is optimized for screenshots with:
- Clean, professional layouts
- Realistic mock data
- Proper loading states  
- Responsive design for all screen sizes
- Accessible color contrasts

## 🛠 Tech Stack

- **React 18** - Modern React with hooks
- **Vite** - Fast build tool
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - High-quality components
- **Lucide React** - Beautiful icons
- **React Router** - Client-side routing

## 📟 Scripts

Common scripts with both npm and pnpm equivalents:

- **Dev server**
  - npm: `npm run dev`
  - pnpm: `pnpm dev`
- **Build**
  - npm: `npm run build`
  - npm: `npm run build:phase_2` (for subfolder `/phase_2` builds)
  - pnpm: `pnpm build`
- **Preview production build**
  - npm: `npm run preview`
  - pnpm: `pnpm preview`

## 📝 Notes

- No backend required - all data is mocked
- No API calls - pure frontend prototype
- Form validation without submission
- Toast notifications for user feedback
- Keyboard navigation support
- Mobile responsive design

Built for demonstration and screenshot purposes with production-quality UI/UX.