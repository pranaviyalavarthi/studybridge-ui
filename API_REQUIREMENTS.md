# StudyBridge Platform – API Requirements

## 1. Purpose & Scope

This document specifies the backend API requirements for the StudyBridge tutoring platform.

Scope:

- Replace all hardcoded/mock data currently used by the UI (`src/data/*.js`, in-memory arrays, fake timeouts).
- Provide REST APIs to support:
  - Authentication & user profiles.
  - Tutor discovery and subject catalog.
  - Availability & booking.
  - Sessions, history, and dashboards (student & tutor).
  - Study plans & tasks.
  - Notifications, messaging, reviews/ratings.
  - Payments/earnings.
  - (Optional) AI helpers and marketing content.

Out of scope:

- Exact DB schema.
- Implementation details (frameworks, deployment, etc.).

---

## 2. User Roles

- **Student**
  - Find tutors.
  - Manage study plans & tasks.
  - Book and attend sessions.
  - View history, leave reviews, manage profile.

- **Tutor**
  - Manage availability.
  - Manage sessions & students.
  - View earnings, ratings, profile.

- **System**
  - Sends notifications.
  - Triggers AI helpers (optional).
  - Maintains metrics & aggregates.

All APIs requiring identity assume some form of authenticated user token.

---

## 3. Data Domains

The following data domains currently rely on mock/hardcoded data:

- Users (`mockUsers`, `currentUser`)
- Subjects (`mockSubjects`)
- Availability (`mockAvailabilitySlots`)
- Sessions (`mockSessions`)
- Study plans & tasks (`mockStudyPlans`, `mockTasks`)
- Notifications (`mockNotifications`)
- Messages (`mockMessages`)
- Ratings / reviews (`mockRatings`)
- Auth credentials (hardcoded `USERS` in `Login.jsx`)
- Payments/earnings (prices embedded in mocks)
- AI plan/summary generation (simulated in frontend)
- Marketing content/stats (hardcoded in `Home.jsx`)

The APIs below must cover these domains.

---

## 4. API Requirements by Domain

### 4.1 Auth & Current User

**Goals**

- Replace hardcoded login credentials and `currentUser` constant.
- Support login, registration, session management.

**Endpoints**

- **POST `/auth/login`**
  - Request: `{ email, password }`
  - Response: `{ accessToken, refreshToken?, user: { id, name, email, role, ... } }`
  - Used by: `Login.jsx`.

- **POST `/auth/register`**
  - Request: `{ name, email, password, role }`
  - Response: `{ user, accessToken }`
  - Used by: `Signup.jsx`.

- **GET `/auth/me`**
  - Auth required.
  - Response: current authenticated user object.
  - Replaces `currentUser` from `src/data/users.js`.

- **POST `/auth/logout`** (optional).

- **POST `/auth/forgot-password`**, **POST `/auth/reset-password`** (optional; UI links exist).

---

### 4.2 Users & Tutor Directory

**Goals**

- Drive tutor search, tutor profile pages, and profile management.
- Replace `mockUsers`.

**Endpoints**

- **GET `/users/me`**
  - Equivalent to `/auth/me` (can be alias or same handler).

- **PATCH `/users/me`**
  - Request: partial update `{ name?, bio?, subjects?, hourlyRate?, avatarUrl? }`
  - Used by: `Profile.jsx` (`handleSave`).

- **GET `/tutors`**
  - Query params:
    - `subject` (maps to `mockSubjects` names),
    - `minPrice`, `maxPrice`,
    - `minRating`.
  - Response: list of tutors `{ id, name, subjects[], rating, totalRatings, hourlyRate, verified, avatar, joinedDate }`.
  - Used by: `FindTutor.jsx` filters.

- **GET `/tutors/{tutorId}`**
  - Response: full tutor profile (same fields as above + `bio`).
  - Used by: `TutorProfile.jsx`.

---

### 4.3 Subjects / Catalog

**Goals**

- Provide list of subjects and categories.

**Endpoints**

- **GET `/subjects`**
  - Response: `[ { id, name, category, description, icon? } ]`
  - Used by: `FindTutor.jsx`, `StudyPlanGenerator.jsx`.

- **GET `/subjects/{id}`** (optional for subject detail pages).

---

### 4.4 Availability & Scheduling

**Goals**

- Store and expose tutor time slots.
- Replace `mockAvailabilitySlots` and local schedule state.

**Endpoints**

- **GET `/tutors/{tutorId}/availability`**
  - Response: `[ { id, tutorId, startTime, endTime, isBooked, price } ]`
  - Used by:
    - `FindTutor.jsx` (upcoming slots),
    - `TutorDashboard.jsx` (available slots count),
    - `Availability.jsx` (group by date),
    - `TutorProfile.jsx` (slots for booking),
    - `BookingFlow.jsx` (slot details).

- **POST `/tutors/{tutorId}/availability`**
  - Auth: tutor.
  - Request: `{ startTime, endTime, price }`
  - Used by: `Schedule.jsx` when adding slots.

- **PATCH `/availability/{slotId}`**
  - Request: `{ startTime?, endTime?, price?, isBooked? }`
  - Used to:
    - Update slots.
    - Mark `isBooked=true` when booking.

- **DELETE `/availability/{slotId}`**
  - Used by: `Schedule.jsx` when removing an availability block.

---

### 4.5 Sessions & Booking

**Goals**

- Persist and manage tutoring sessions.
- Replace `mockSessions` and booking simulation.

**Endpoints**

- **GET `/sessions`**
  - Query params:
    - `role=student|tutor`,
    - `userId`,
    - `status` (`scheduled|completed|cancelled|in-progress`),
    - `from`, `to` (date range).
  - Used by:
    - `StudentDashboard.jsx`, `TutorDashboard.jsx` (upcoming, completed).
    - `MySessions.jsx`, `History.jsx`, `Reviews.jsx`, `Students.jsx`.

- **GET `/sessions/{sessionId}`**
  - Used by: `SessionRoom.jsx`, detailed session views.

- **POST `/sessions`** (or `/bookings`)
  - Called by: `BookingFlow.jsx` on “Confirm Booking”.
  - Request:
    - `{ slotId, notes?, paymentMethodId? }`
  - Behavior:
    - Validate `slotId` is open.
    - Mark slot as booked.
    - Create session record: `studentId` (from auth), `tutorId`, `startTime`, `endTime`, `price`, `meetingLink`, `status='scheduled'`.

- **PATCH `/sessions/{sessionId}`**
  - Request: `{ status?, startTime?, endTime?, notes? }`
  - Used for:
    - Rescheduling.
    - Marking as `completed`/`cancelled`.
    - Storing tutor notes shown in history.

- **(Optional) GET `/sessions/summary/student`**, **GET `/sessions/summary/tutor`**
  - Return aggregates:
    - counts, hours, etc. for dashboards.

---

### 4.6 Study Plans & Tasks

**Goals**

- Persist study plans and associated tasks.
- Replace `mockStudyPlans`, `mockTasks`, and in-memory AI additions.

**Endpoints**

- **GET `/students/{studentId}/study-plans`**
  - Used by: `StudyPlanner.jsx` (plan list & stats).

- **POST `/students/{studentId}/study-plans`**
  - Request:
    - `{ title, description, subject, startDate, endDate }`
  - Used by:
    - Manual plan creation.
    - AI generator “Accept plan”.

- **GET `/study-plans/{planId}`**
  - Used by: `StudyPlanDetail.jsx`.

- **PATCH `/study-plans/{planId}`**
  - Request: `{ title?, description?, status?, progress?, startDate?, endDate? }`.

- **GET `/study-plans/{planId}/tasks`**
  - Used by: `StudyPlanDetail.jsx`, `StudyPlanner.jsx` progress metrics.

- **POST `/study-plans/{planId}/tasks`**
  - Request:
    - `{ title, description?, dueDate, priority, subject, estimatedHours?, sessionId? }`
  - Used by: Add Task dialog in `StudyPlanDetail.jsx`.

- **PATCH `/tasks/{taskId}`**
  - Request: `{ status?, title?, dueDate?, priority?, subject?, estimatedHours? }`
  - Used by:
    - “Mark Done” / status updates.
    - Editing tasks (if added later).

- **DELETE `/tasks/{taskId}`** (optional).

---

### 4.7 Notifications

**Goals**

- Persist and manage user notifications.
- Replace `mockNotifications` and toast-only “mark read” behavior.

**Endpoints**

- **GET `/notifications`**
  - Query: `userId` (or derive from auth).
  - Response: `[ { id, userId, title, message, type, read, timestamp, actionUrl?, actionText? } ]`
  - Used by:
    - `Notifications.jsx` (list, filters).
    - `StudentDashboard.jsx` (unread count).

- **PATCH `/notifications/{id}`**
  - Request: `{ read: true }`
  - Used by:
    - Click + “Mark Read” button.

- **POST `/notifications/mark-all-read`**
  - Request: none (applies to current user).
  - Used by: “Mark All Read” in `Notifications.jsx`.

- **(Optional) GET `/notifications/summary`**
  - Unread count, today’s count, total.

---

### 4.8 Messaging / Session Chat

**Goals**

- Persist chat messages per session.
- Replace `mockMessages` and local-only chat.

**Endpoints**

- **GET `/sessions/{sessionId}/messages`**
  - Response: `[ { id, sessionId, senderId, senderName, content, timestamp, type } ]`
  - Used by: `SessionRoom.jsx` initial load.

- **POST `/sessions/{sessionId}/messages`**
  - Request: `{ content }` (sender derived from auth).
  - Response: created message.
  - Used by: `SessionRoom.jsx` on send.

- **(Optional) Real-time channel** (WebSocket/SSE) at `/ws/sessions/{sessionId}`.

---

### 4.9 Reviews & Ratings

**Goals**

- Persist session reviews and tutor ratings.
- Replace `mockRatings` and rating fields embedded in `mockSessions`.

**Endpoints**

- **POST `/sessions/{sessionId}/review`**
  - Auth: student.
  - Request: `{ rating, review? }`
  - Behavior:
    - Store review.
    - Update tutor’s aggregate rating.

- **GET `/tutors/{tutorId}/reviews`**
  - Used by: `TutorProfile.jsx` reviews list, `Reviews.jsx`.

- **GET `/tutors/{tutorId}/rating-summary`**
  - Response: `{ averageRating, totalReviews }`
  - Used by: `TutorProfile.jsx`, `TutorDashboard.jsx`, Profile sidebar.

- **GET `/students/{studentId}/reviews-given`** (optional)
  - Used by: Profile stats (“Reviews Given”).

---

### 4.10 Payments & Earnings

**Goals**

- Support payment processing and earnings/spend stats.
- Replace implicit prices and computed totals based on mocks.

**Endpoints**

- **POST `/payments/checkout`**
  - Invoked during booking.
  - Request:
    - `{ sessionId? or slotId, paymentMethodId }`
  - Behavior:
    - Process payment (via PSP).
    - Link transaction to session.

- **GET `/payments/transactions`**
  - Query: `userId`, `role`, `from`, `to`.
  - Used by:
    - Tutor earnings views.
    - Student “total spent” stats.

- **GET `/payments/summary`**
  - Aggregates:
    - For tutors: total earned, this week, etc.
    - For students: total spent.
  - Used by: `TutorDashboard.jsx`, `History.jsx`, `Profile.jsx`.

---

### 4.11 AI Helpers (Optional Backend)

Current UI simulates AI features client-side; backend APIs are optional but recommended if you centralize logic.

**Endpoints**

- **POST `/ai/study-plan`**
  - Request: `{ subjects[], hoursPerWeek, preferredDays[], examDate?, difficulty, notes? }`
  - Response: `{ plan: { id?, title, description, subject, startDate, endDate, status }, tasks: [...] }`
  - Used by: `StudyPlanGenerator.jsx` instead of its `setTimeout` stub.

- **POST `/ai/session-summary`**
  - Request: `{ sessionId, messages[] }`
  - Response: `{ tldr, keyPoints[], nextSteps[] }`
  - Used by: `SessionRoom.jsx` “Generate Summary”.

- **POST `/ai/tutor-bot`**
  - Request: `{ sessionId, prompt, useSubjectContext }`
  - Response: `{ reply }`
  - Used by: `SessionRoom.jsx` TutorBot.

---

### 4.12 Marketing & Public Content (Optional)

**Goals**

- Make landing page stats and testimonials configurable.

**Endpoints**

- **GET `/marketing/hero`**
  - Copy and stats for hero section.

- **GET `/marketing/testimonials`**
  - Testimonials used in `Home.jsx`.

- **GET `/marketing/partners`**
  - Logos/labels (e.g., “MIT”, “Stanford” list).

- **GET `/metrics/public`**
  - Public counters like:
    - `activeTutors`, `studentsHelped`, `averageRating`.

---

## 5. Non-Functional Requirements (High Level)

- **Security**
  - All mutating endpoints require authentication.
  - Role-based access (student vs tutor) enforced server-side.
- **Performance**
  - Dashboard/summary endpoints should return aggregated data efficiently (avoid multiple round-trips).
- **Consistency**
  - All timestamps in ISO 8601.
  - IDs are globally unique per resource type.
- **Extensibility**
  - APIs designed so future mobile clients can reuse them without UI-specific coupling.
