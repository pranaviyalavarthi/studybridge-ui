import { Link, useLocation } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageSquare, Clock, Calendar, ArrowRight } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useChatDock } from '@/components/chat/ChatDock';

export default function Messages() {
  const location = useLocation();
  const activeRole = location.pathname.startsWith('/tutor') ? 'tutor' : 'student';
  const prefix = activeRole === 'student' ? '/student' : '/tutor';
  const { openChat } = useChatDock();

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me'),
  });

  const { data: tutors = [] } = useQuery({
    queryKey: ['tutors'],
    queryFn: () => apiFetch('/tutors'),
    enabled: !!me && activeRole === 'student',
  });

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['messages-list', activeRole],
    enabled: !!me,
    queryFn: async () => {
      const sessions = await apiFetch(`/sessions?role=${activeRole}`);
      if (!Array.isArray(sessions) || sessions.length === 0) return [];

      const withMessages = await Promise.all(
        sessions.map(async (session) => {
          try {
            const msgs = await apiFetch(`/sessions/${session.id}/messages`);
            const lastMessage = Array.isArray(msgs) && msgs.length > 0 ? msgs[msgs.length - 1] : null;
            return { session, lastMessage };
          } catch {
            return { session, lastMessage: null };
          }
        })
      );

      withMessages.sort((a, b) => {
        const aTime = a.lastMessage?.createdAt || a.session.startTime;
        const bTime = b.lastMessage?.createdAt || b.session.startTime;
        return new Date(bTime).getTime() - new Date(aTime).getTime();
      });

      return withMessages;
    },
  });

  const getOtherParticipant = (session) => {
    if (activeRole === 'student') {
      const tutor = tutors.find(t => t.id === session.tutorId);
      if (tutor) {
        return { name: tutor.name };
      }
      return { name: `Tutor #${session.tutorId}` };
    }
    return { name: session.studentName || `Student #${session.studentId}` };
  };

  const formatDateTime = (dateString) => {
    const d = new Date(dateString);
    return {
      date: d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      time: d.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }),
    };
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
          <p className="text-muted-foreground text-sm">
            Recent conversations for your tutoring sessions.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b bg-muted/30">
          <div>
            <CardTitle>Conversations</CardTitle>
            <CardDescription>
              One chat per session between you and the other participant.
            </CardDescription>
          </div>
          <div className="text-xs text-muted-foreground">
            {isLoading
              ? 'Loading conversations... please wait'
              : `${items.length} conversation${items.length === 1 ? '' : 's'}`}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="px-4 py-6 text-sm text-muted-foreground">
              <div className="h-4 w-32 bg-muted animate-pulse rounded mb-4" />
              <div className="space-y-2">
                <div className="h-14 bg-muted/60 rounded-md animate-pulse" />
                <div className="h-14 bg-muted/40 rounded-md animate-pulse" />
                <div className="h-14 bg-muted/30 rounded-md animate-pulse" />
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-10 text-muted-foreground text-sm">
              <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-60" />
              <p className="font-medium mb-1">No conversations yet</p>
              {activeRole === 'student' && (
                <p className="max-w-xs mx-auto">
                  Book a session to start chatting with a tutor and keep all messages in one place.
                </p>
              )}
            </div>
          ) : (
            <div className="divide-y">
              {items.map(({ session, lastMessage }) => {
                const other = getOtherParticipant(session);
                const baseTime = lastMessage?.createdAt || session.startTime;
                const { date, time } = formatDateTime(baseTime);
                const preview = lastMessage
                  ? `${lastMessage.senderName || 'Someone'}: ${lastMessage.content}`
                  : 'No messages yet in this session.';

                return (
                  <div
                    key={session.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 hover:bg-muted/50 transition-colors"
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className="font-medium text-sm sm:text-base line-clamp-1">
                          {session.title}
                        </h2>
                        <Badge variant="outline" className="text-[10px] uppercase tracking-wide">
                          {session.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        with {other.name}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {preview}
                      </p>
                      <div className="flex items-center gap-3 text-[11px] text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {time}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-row sm:flex-col gap-2 sm:items-end">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openChat(session.id, other.name)}
                        className="justify-center whitespace-nowrap"
                      >
                        <MessageSquare className="w-4 h-4 mr-1" />
                        Open Chat
                      </Button>
                      <Button size="sm" variant="ghost" asChild className="justify-center whitespace-nowrap">
                        <Link to={`${prefix}/session/${session.id}`}>
                          <span className="flex items-center gap-1">
                            <ArrowRight className="w-3 h-3" />
                            Open Session
                          </span>
                        </Link>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
