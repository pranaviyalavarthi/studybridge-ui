import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MessageSquare } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useChatDock } from '@/components/chat/ChatDock';
export default function Students() {
  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me'),
  });
  const { openChat } = useChatDock();

  const { data: tutorSessions = [], isLoading: isSessionsLoading } = useQuery({
    queryKey: ['sessions', 'tutor'],
    queryFn: () => apiFetch('/sessions?role=tutor'),
    enabled: !!me,
  });

  const studentMap = new Map();
  tutorSessions.forEach((s) => {
    const existing = studentMap.get(s.studentId) || {
      id: s.studentId,
      name: s.studentName || null,
      count: 0,
      completed: 0,
      lastDate: null,
      latestSessionId: null,
    };
    if (!existing.name && s.studentName) {
      existing.name = s.studentName;
    }
    const start = new Date(s.startTime);
    if (!existing.lastDate || start.getTime() > existing.lastDate.getTime()) {
      existing.lastDate = start;
      existing.latestSessionId = s.id;
    }
    existing.count += 1;
    if (s.status === 'completed') {
      existing.completed += 1;
    }
    studentMap.set(s.studentId, existing);
  });

  const students = Array.from(studentMap.values());

  const formatLastDate = (date) => {
    if (!date) return null;
    return {
      date: date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
    };
  };
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Students</h1>
      <Card>
        <CardHeader>
          <CardTitle>Your Students</CardTitle>
        </CardHeader>
        <CardContent>
          {isSessionsLoading ? (
            <div className="text-sm text-muted-foreground">Loading students...</div>
          ) : students.length === 0 ? (
            <div className="text-sm text-muted-foreground">No students yet.</div>
          ) : (
            <ul className="divide-y rounded-md border">
              {students.map(({ id, name, count, completed, lastDate, latestSessionId }) => {
                const formatted = formatLastDate(lastDate);
                const displayName = name || `Student #${id}`;
                const initials =
                  displayName
                    .split(' ')
                    .map((n) => n[0])
                    .join('') || `S${id}`;
                return (
                  <li
                    key={id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-3 py-2"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="w-9 h-9">
                        <AvatarImage src={undefined} />
                        <AvatarFallback>
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">{displayName}</div>
                        <div className="text-xs text-muted-foreground flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />{' '}
                            {formatted ? formatted.date : '—'}
                          </span>
                          {formatted && (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {formatted.time}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                    <Badge variant="secondary">{count} sessions</Badge>
                    {completed > 0 && (
                      <Badge variant="outline">{completed} completed</Badge>
                    )}
                    <Button asChild size="sm" variant="outline">
                      <Link to="/tutor/sessions">View</Link>
                    </Button>
                    {latestSessionId && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openChat(latestSessionId, displayName)}
                      >
                        <MessageSquare className="w-3 h-3 mr-1" />
                        Message
                      </Button>
                    )}
                  </div>
                </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}