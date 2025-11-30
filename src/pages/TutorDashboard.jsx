import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, Clock, DollarSign, MessageSquare, Star, Users, CheckCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useChatDock } from '@/components/chat/ChatDock';

export default function TutorDashboard() {
  const { data: me, isLoading: isMeLoading } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me'),
  });

  const tutorId = me?.id;
  const { openChat } = useChatDock();

  const { data: tutorSessions = [], isLoading: isSessionsLoading } = useQuery({
    queryKey: ['sessions', 'tutor'],
    queryFn: () => apiFetch('/sessions?role=tutor'),
    enabled: !!tutorId,
  });

  const { data: availability = [], isLoading: isAvailabilityLoading } = useQuery({
    queryKey: ['tutor-availability', tutorId],
    queryFn: () => apiFetch(`/tutors/${tutorId}/availability`),
    enabled: !!tutorId,
  });

  const { data: ratingSummary, isLoading: isRatingLoading } = useQuery({
    queryKey: ['tutor-rating-summary', tutorId],
    queryFn: () => apiFetch(`/tutors/${tutorId}/rating-summary`),
    enabled: !!tutorId,
  });

  const { data: reviews = [], isLoading: isReviewsLoading } = useQuery({
    queryKey: ['tutor-reviews', tutorId],
    queryFn: () => apiFetch(`/tutors/${tutorId}/reviews`),
    enabled: !!tutorId,
  });

  const tutorData = me;
  const todaySessions = tutorSessions.filter(session => {
    const sessionDate = new Date(session.startTime).toDateString();
    const today = new Date().toDateString();
    return sessionDate === today && session.status === 'scheduled';
  });
  const upcomingSessions = tutorSessions.filter(session => session.status === 'scheduled').slice(0, 3);

  const availableSlots = availability.filter(slot => !slot.isBooked).length;

  const thisWeekEarnings = tutorSessions
    .filter(session => {
      const sessionDate = new Date(session.startTime);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return sessionDate >= weekAgo && session.status === 'completed';
    })
    .reduce((total, session) => total + (session.price || 0), 0);

  const recentReviews = reviews.slice(0, 3).map((r) => ({
    id: r.id,
    rating: r.rating,
    review: r.review,
    date: new Date(r.createdAt),
    studentId: r.studentId,
    subject: 'Session review',
  }));
  const topStudents = (() => {
    const counts = {};
    tutorSessions.forEach(s => {
      counts[s.studentId] = (counts[s.studentId] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 3);
  })();
  const averageRatingNumber =
    ratingSummary?.averageRating != null ? Number(ratingSummary.averageRating) : null;

  const displayAverageRating =
    averageRatingNumber != null && !Number.isNaN(averageRatingNumber)
      ? averageRatingNumber.toFixed(1)
      : '0.0';
  const formatDateTime = dateString => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      })
    };
  };
  const getStudentInfo = (id, name) => {
    if (!id) return { name: 'Student', initials: 'S' };
    const finalName = name || `Student #${id}`;
    const initials =
      finalName
        .split(' ')
        .map((n) => n[0])
        .join('') || 'S';
    return { name: finalName, initials };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Good morning{tutorData?.name ? `, ${tutorData.name}` : ''}!
          </h1>
          <p className="text-muted-foreground">Here's your tutoring overview for today.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/tutor/schedule">
              <Calendar className="w-4 h-4 mr-2" />
              Manage Schedule
            </Link>
          </Button>
          <Button asChild>
            <Link to="/tutor/sessions">
              <MessageSquare className="w-4 h-4 mr-2" />
              View Sessions
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Sessions</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isSessionsLoading ? '...' : todaySessions.length}
            </div>
            <p className="text-xs text-muted-foreground">
              {isSessionsLoading
                ? 'Loading...'
                : todaySessions.length > 0
                  ? 'Next in 2 hours'
                  : 'No sessions today'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Slots</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isAvailabilityLoading ? '...' : availableSlots}
            </div>
            <p className="text-xs text-muted-foreground">
              {isAvailabilityLoading ? 'Loading...' : 'This week'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Week Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isSessionsLoading ? '...' : `$${thisWeekEarnings}`}
            </div>
            <p className="text-xs text-success">
              {isSessionsLoading ? 'Calculating...' : '+12% from last week'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isRatingLoading ? '...' : displayAverageRating}
            </div>
            <p className="text-xs text-muted-foreground">
              {isRatingLoading
                ? 'Loading reviews...'
                : `(${ratingSummary?.totalReviews ?? 0} reviews)`}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Schedule */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <CardTitle>Today's Schedule</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link to="/tutor/schedule">Full Schedule</Link>
              </Button>
            </div>
            <CardDescription>Your sessions for today</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isSessionsLoading ? (
              <div className="text-center py-6 text-muted-foreground">
                <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Loading today's sessions...</p>
              </div>
            ) : todaySessions.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No sessions scheduled for today</p>
                <p className="text-sm">Enjoy your free time!</p>
              </div>
            ) : (
              todaySessions.map(session => {
                const student = getStudentInfo(session.studentId, session.studentName);
                const { time } = formatDateTime(session.startTime);
                const duration = session.durationMinutes || session.duration || 0;
                return (
                  <div key={session.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 rounded-lg border">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={undefined} />
                        <AvatarFallback>
                          {student.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{session.title}</p>
                        <p className="text-sm text-muted-foreground">with {student.name}</p>
                        <div className="flex items-center text-xs text-muted-foreground mt-1">
                          <Clock className="w-3 h-3 mr-1" />
                          {time} • {duration} mins
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end gap-2">
                      <Badge variant="outline" className="mb-1">{`$${session.price}`}</Badge>
                      <div className="flex gap-2">
                        <Button size="sm" asChild>
                          <Link to={`/tutor/session/${session.id}`}>Start</Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openChat(session.id, student.name)}
                        >
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Message
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Upcoming Sessions */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <CardTitle>Upcoming Sessions</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link to="/tutor/sessions">View All</Link>
              </Button>
            </div>
            <CardDescription>Your next scheduled sessions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isSessionsLoading ? (
              <div className="text-center py-6 text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>Loading upcoming sessions...</p>
              </div>
            ) : upcomingSessions.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No upcoming sessions</p>
                <p className="text-sm">Your schedule is clear</p>
              </div>
            ) : (
              upcomingSessions.map(session => {
                const student = getStudentInfo(session.studentId, session.studentName);
                const { date, time } = formatDateTime(session.startTime);
                return (
                  <div key={session.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 rounded-lg border">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={undefined} />
                        <AvatarFallback>
                          {student.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{session.title}</p>
                        <p className="text-sm text-muted-foreground">with {student.name}</p>
                        <div className="flex items-center text-xs text-muted-foreground mt-1">
                          <Clock className="w-3 h-3 mr-1" />
                          {date} at {time}
                        </div>
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end gap-2">
                      <Badge variant="outline" className="mb-1">{`$${session.price}`}</Badge>
                      <div className="flex gap-2">
                        <Button size="sm" asChild>
                          <Link to={`/tutor/session/${session.id}`}>Start</Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openChat(session.id, student.name)}
                        >
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Message
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Reviews and Top Students */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Reviews</CardTitle>
            <CardDescription>Latest feedback from your students</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isReviewsLoading ? (
              <div className="text-center py-6 text-muted-foreground">Loading reviews...</div>
            ) : recentReviews.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">No reviews yet</div>
            ) : (
              recentReviews.map(s => {
                const student = getStudentInfo(s.studentId);
                const { date } = formatDateTime(s.date);
                return (
                  <div key={s.id} className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 p-3 rounded-lg border">
                    <div className="flex items-start gap-3">
                      <Avatar className="w-9 h-9">
                        <AvatarImage src={undefined} />
                        <AvatarFallback>
                          {student.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm">{student.name}</span>
                          <div className="flex items-center gap-1 text-xs">
                            <Star className={`w-4 h-4 ${s.rating >= 1 ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}`} />
                            <Star className={`w-4 h-4 ${s.rating >= 2 ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}`} />
                            <Star className={`w-4 h-4 ${s.rating >= 3 ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}`} />
                            <Star className={`w-4 h-4 ${s.rating >= 4 ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}`} />
                            <Star className={`w-4 h-4 ${s.rating >= 5 ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}`} />
                          </div>
                        </div>
                        {s.review && (
                          <p className="text-sm text-muted-foreground mt-1 max-w-md">{s.review}</p>
                        )}
                        <div className="text-xs text-muted-foreground mt-1">{date}</div>
                      </div>
                    </div>
                    <Badge variant="outline">{s.subject}</Badge>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Students</CardTitle>
            <CardDescription>Most frequent students in your sessions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {isSessionsLoading ? (
              <div className="text-center py-6 text-muted-foreground">Loading students...</div>
            ) : topStudents.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">No students yet</div>
            ) : (
              topStudents.map(([studentId, count]) => {
                const sessionForStudent = tutorSessions.find(
                  (s) => String(s.studentId) === String(studentId)
                );
                const student = getStudentInfo(studentId, sessionForStudent?.studentName);
                return (
                  <div key={studentId} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-9 h-9">
                        <AvatarImage src={undefined} />
                        <AvatarFallback>
                          {student.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-sm">{student.name}</div>
                        <div className="text-xs text-muted-foreground">{count} session{count !== 1 ? 's' : ''}</div>
                      </div>
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <Link to="/tutor/sessions">View</Link>
                    </Button>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common tasks to manage your tutoring</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Button variant="outline" asChild className="h-auto p-4">
              <Link to="/tutor/availability">
                <div className="text-center">
                  <Calendar className="w-8 h-8 mx-auto mb-2" />
                  <div className="font-medium">Update Availability</div>
                  <div className="text-sm text-muted-foreground">Manage your schedule</div>
                </div>
              </Link>
            </Button>
            <Button variant="outline" asChild className="h-auto p-4">
              <Link to="/tutor/students">
                <div className="text-center">
                  <Users className="w-8 h-8 mx-auto mb-2" />
                  <div className="font-medium">View Students</div>
                  <div className="text-sm text-muted-foreground">Track student progress</div>
                </div>
              </Link>
            </Button>
            <Button variant="outline" asChild className="h-auto p-4">
              <Link to="/tutor/reviews">
                <div className="text-center">
                  <Star className="w-8 h-8 mx-auto mb-2" />
                  <div className="font-medium">Reviews & Ratings</div>
                  <div className="text-sm text-muted-foreground">See student feedback</div>
                </div>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}