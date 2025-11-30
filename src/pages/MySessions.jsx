import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Calendar, Clock, MessageSquare, Video, Filter, CheckCircle, AlertCircle, MapPin, DollarSign, Star } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useChatDock } from '@/components/chat/ChatDock';
import { useToast } from '@/hooks/use-toast';
export default function MySessions() {
  const [filter, setFilter] = useState('all');
  const location = useLocation();
  const activeRole = location.pathname.startsWith('/tutor') ? 'tutor' : 'student';
  const { toast } = useToast();
  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me'),
  });
  const { data: tutors = [] } = useQuery({
    queryKey: ['tutors'],
    queryFn: () => apiFetch('/tutors'),
    enabled: !!me && activeRole === 'student',
  });
  const { openChat } = useChatDock();
  const prefix = activeRole === 'student' ? '/student' : '/tutor';
  const { data: sessions = [], refetch: refetchSessions } = useQuery({
    queryKey: ['sessions', activeRole],
    queryFn: () => apiFetch(`/sessions?role=${activeRole}`),
    enabled: !!me,
  });

  const userSessions = sessions;
  const filteredSessions = userSessions.filter(session => {
    if (filter === 'all') return true;
    if (filter === 'upcoming') return session.status === 'scheduled';
    if (filter === 'completed') return session.status === 'completed';
    if (filter === 'cancelled') return session.status === 'cancelled';
    return true;
  });
  const upcomingSessions = userSessions.filter(s => s.status === 'scheduled').length;
  const completedSessions = userSessions.filter(s => s.status === 'completed').length;
  const totalHours = userSessions.reduce((total, session) => total + (session.durationMinutes || session.duration || 0), 0) / 60;
  const getOtherParticipant = session => {
    if (!me) return null;
    if (activeRole === 'student') {
      const tutor = tutors.find(t => t.id === session.tutorId);
      if (tutor) {
        return { name: tutor.name, avatar: tutor.avatarUrl };
      }
      return { name: `Tutor #${session.tutorId}` };
    }
    return { name: session.studentName || `Student #${session.studentId}` };
  };
  const formatDateTime = dateString => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      })
    };
  };
  const getStatusColor = status => {
    switch (status) {
      case 'scheduled':
        return 'default';
      case 'completed':
        return 'secondary';
      case 'cancelled':
        return 'destructive';
      case 'in-progress':
        return 'default';
      default:
        return 'outline';
    }
  };
  const handleCancelSession = async (sessionId, title) => {
    const confirmed = window.confirm('Cancel this session? This will notify your tutor/student.');
    if (!confirmed) return;

    try {
      await apiFetch(`/sessions/${sessionId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'cancelled' }),
      });

      await refetchSessions();

      toast({
        title: 'Session Cancelled',
        description: `"${title}" has been marked as cancelled.`,
      });
    } catch (err) {
      toast({
        title: 'Failed to cancel session',
        description: err.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    }
  };
  const getStatusIcon = status => {
    switch (status) {
      case 'scheduled':
        return Clock;
      case 'completed':
        return CheckCircle;
      case 'cancelled':
        return AlertCircle;
      case 'in-progress':
        return Video;
      default:
        return Clock;
    }
  };
  const sortedSessions = filteredSessions.sort((a, b) => {
    // Sort by start time, most recent first for upcoming, most recent last for completed
    const dateA = new Date(a.startTime);
    const dateB = new Date(b.startTime);
    if (a.status === 'scheduled' && b.status === 'scheduled') {
      return dateA.getTime() - dateB.getTime(); // Upcoming sessions: earliest first
    }
    return dateB.getTime() - dateA.getTime(); // Completed sessions: most recent first
  });
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Sessions</h1>
          <p className="text-muted-foreground">
            Manage and view all your tutoring sessions
          </p>
        </div>
        {activeRole === 'student' ? <Button asChild>
            <Link to="/student/find-tutor">
              <Calendar className="w-4 h-4 mr-2" />
              Book New Session
            </Link>
          </Button> : <Button asChild>
            <Link to="/tutor/schedule">
              <Calendar className="w-4 h-4 mr-2" />
              Manage Availability
            </Link>
          </Button>}
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Sessions</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingSessions}</div>
            <p className="text-xs text-muted-foreground">
              Scheduled sessions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Sessions</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedSessions}</div>
            <p className="text-xs text-muted-foreground">
              Successfully finished
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Hours</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalHours.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">
              Learning time
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Sessions List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle>All Sessions</CardTitle>
              <CardDescription>Your tutoring session history and upcoming bookings</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <select value={filter} onChange={e => setFilter(e.target.value)} className="px-3 py-1 text-sm border rounded-md bg-background w-full sm:w-auto">
                <option value="all">All Sessions</option>
                <option value="upcoming">Upcoming</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {sortedSessions.length === 0 ? <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">
                {filter === 'all' ? 'No sessions yet' : `No ${filter} sessions`}
              </h3>
              <p className="text-muted-foreground mb-4">
                {filter === 'all' ? 'Book your first tutoring session to get started' : `You don't have any ${filter} sessions at the moment`}
              </p>
              {filter === 'all' && (activeRole === 'student' ? <Button asChild>
                    <Link to="/student/find-tutor">
                      <Calendar className="w-4 h-4 mr-2" />
                      Find a Tutor
                    </Link>
                  </Button> : <Button asChild>
                    <Link to="/tutor/schedule">
                      <Calendar className="w-4 h-4 mr-2" />
                      Open Schedule
                    </Link>
                  </Button>)}
            </div> : <div className="space-y-4">
              {sortedSessions.map(session => {
            const participant = getOtherParticipant(session);
            const {
              date,
              time
            } = formatDateTime(session.startTime);
            const endTime = new Date(session.endTime).toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true
            });
            const StatusIcon = getStatusIcon(session.status);
            const isUpcoming = session.status === 'scheduled';
            const sessionDate = new Date(session.startTime);
            const now = new Date();
            const isToday = sessionDate.toDateString() === now.toDateString();
            const isStartingSoon = isUpcoming && sessionDate.getTime() - now.getTime() < 60 * 60 * 1000; // Within 1 hour

            return <div key={session.id} className="p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div className="flex items-start gap-4 flex-1">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={participant?.avatar} />
                          <AvatarFallback>
                            {participant?.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="space-y-2 flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{session.title}</h4>
                            <Badge variant={getStatusColor(session.status)} className="flex items-center gap-1">
                              <StatusIcon className="w-3 h-3" />
                              {session.status.replace('-', ' ')}
                            </Badge>
                            {isStartingSoon && <Badge variant="destructive" className="text-xs">
                                Starting Soon
                              </Badge>}
                          </div>
                          
                          <p className="text-sm text-muted-foreground">
                            with {participant?.name} • {activeRole === 'student' ? 'Tutor' : 'Student'}
                          </p>
                          
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              <span className={isToday ? 'font-medium text-primary' : ''}>
                                {date}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{time} - {endTime} ({session.duration}m)</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              <span>Online</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <DollarSign className="w-3 h-3" />
                              <span>${session.price}</span>
                            </div>
                          </div>

                          {session.notes && <p className="text-sm text-muted-foreground bg-muted/50 p-2 rounded">
                              {session.notes}
                            </p>}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 sm:ml-4 mt-3 sm:mt-0">
                        {isUpcoming && <>
                            <Button size="sm" asChild className="w-full sm:w-auto">
                              <Link to={`${prefix}/session/${session.id}`}>
                                <Video className="w-4 h-4 mr-1" />
                                {isStartingSoon ? 'Join Now' : 'Join Session'}
                              </Link>
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="w-full sm:w-auto"
                              onClick={() => handleCancelSession(session.id, session.title)}
                            >
                              Cancel Session
                            </Button>
                          </>}
                        
                        {session.status === 'completed' && !session.rating && activeRole === 'student' && <Button variant="outline" size="sm" asChild className="w-full sm:w-auto">
                            <Link to={`${prefix}/history`}>
                              <Star className="w-4 h-4 mr-1" />
                              Rate Session
                            </Link>
                          </Button>}

                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full sm:w-auto"
                          onClick={() => openChat(session.id, participant?.name)}
                        >
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Message
                        </Button>

                        <Button variant="ghost" size="sm" className="w-full sm:w-auto">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>;
          })}
            </div>}
        </CardContent>
      </Card>
    </div>;
}