import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { BookOpen, Calendar, Clock, MessageSquare, Bell, CheckCircle, AlertCircle, TrendingUp, Sparkles } from 'lucide-react';
import StudyPlanGenerator from '@/components/ai/StudyPlanGenerator';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useChatDock } from '@/components/chat/ChatDock';
export default function StudentDashboard() {
  const [aiOpen, setAiOpen] = useState(false);
  const { toast } = useToast();
  const { openChat } = useChatDock();
  const queryClient = useQueryClient();

  // Current authenticated user
  const { data: me, isLoading: meLoading } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me')
  });

  const studentId = me?.id;

  // Sessions for current student
  const { data: sessions = [] } = useQuery({
    queryKey: ['sessions', 'student'],
    queryFn: () => apiFetch('/sessions?role=student'),
    enabled: !!studentId
  });

  // Study plans for current student
  const { data: studyPlans = [], isLoading: studyPlansLoading, isFetching: studyPlansFetching } = useQuery({
    queryKey: ['studyPlans', studentId],
    queryFn: () => apiFetch(`/study-plans/students/${studentId}`),
    enabled: !!studentId
  });

  // Tasks across all study plans
  const { data: tasks = [], isLoading: tasksLoading, isFetching: tasksFetching } = useQuery({
    queryKey: ['tasks', studentId, Array.isArray(studyPlans) ? studyPlans.map(plan => plan.id) : []],
    enabled: !!studentId && !studyPlansLoading,
    queryFn: async () => {
      if (!studyPlans || !studyPlans.length) return [];
      const all = await Promise.all(
        studyPlans.map(plan => apiFetch(`/study-plans/${plan.id}/tasks`))
      );
      return all.flat();
    }
  });

  // Notification summary
  const { data: notificationSummary } = useQuery({
    queryKey: ['notifications', 'summary'],
    queryFn: () => apiFetch('/notifications/summary'),
    enabled: !!studentId
  });

  // Tutors (for avatar/name in upcoming sessions)
  const { data: tutors = [] } = useQuery({
    queryKey: ['tutors'],
    queryFn: () => apiFetch('/tutors'),
    enabled: !!studentId
  });

  const upcomingSessions = sessions
    .filter(session => session.status === 'scheduled')
    .slice(0, 3);

  const dueTasks = tasks
    .filter(task => task.status !== 'completed')
    .slice(0, 3);

  const completedTasks = tasks.filter(task => task.status === 'completed').length;
  const totalTasks = tasks.length;
  const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const unreadNotifications = notificationSummary?.unread ?? 0;
  const isDueTasksLoading =
    meLoading || studyPlansLoading || studyPlansFetching || tasksLoading || tasksFetching;
  const formatDateTime = (dateString) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        weekday: 'short',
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
  const getTutorById = id => tutors.find(user => user.id === id);
  const getPriorityColor = priority => {
    switch (priority) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'secondary';
      case 'low':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  const handleMarkTaskDone = async (task) => {
    try {
      await apiFetch(`/study-plans/tasks/${task.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed' }),
      });
      await queryClient.invalidateQueries({ queryKey: ['tasks', studentId] });
      await queryClient.invalidateQueries({ queryKey: ['studyPlans', studentId] });
      toast({
        title: 'Task Completed',
        description: `"${task.title}" has been marked as complete.`,
      });
    } catch (err) {
      toast({
        title: 'Failed to update task',
        description: err?.message || 'Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back, {me?.name?.split(' ')[0] || 'Student'}!</h1>
          <p className="text-muted-foreground">Here's what's happening with your studies today.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setAiOpen(true)}>
            <Sparkles className="w-4 h-4 mr-2" />
            AI Study Plan
          </Button>
          <Button asChild>
            <Link to="/student/find-tutor">
              <BookOpen className="w-4 h-4 mr-2" />
              Find a Tutor
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Sessions</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingSessions.length}</div>
            <p className="text-xs text-muted-foreground">
              Next session in 2 hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasks Due</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dueTasks.length}</div>
            <p className="text-xs text-muted-foreground">
              This week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Study Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{progressPercentage}%</div>
            <Progress value={progressPercentage} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notifications</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadNotifications}</div>
            <p className="text-xs text-muted-foreground">
              Unread messages
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming Sessions */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <CardTitle>Upcoming Sessions</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link to="/sessions">View All</Link>
              </Button>
            </div>
            <CardDescription>Your next tutoring sessions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {upcomingSessions.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No upcoming sessions</p>
                <Button variant="outline" size="sm" className="mt-2" asChild>
                  <Link to="/student/find-tutor">Book a Session</Link>
                </Button>
              </div>
            ) : (
              upcomingSessions.map(session => {
                const tutor = getTutorById(session.tutorId);
                const { date, time } = formatDateTime(session.startTime);
                return (
                  <div key={session.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 rounded-lg border">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={tutor?.avatar} />
                        <AvatarFallback>
                          {tutor?.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{session.title}</p>
                        <p className="text-sm text-muted-foreground">with {tutor?.name}</p>
                        <div className="flex items-center text-xs text-muted-foreground mt-1">
                          <Clock className="w-3 h-3 mr-1" />
                          {date} at {time}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" asChild>
                        <Link to={`/student/session/${session.id}`}>
                          <MessageSquare className="w-4 h-4 mr-1" />
                          Join
                        </Link>
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openChat(session.id, tutor?.name)}
                      >
                        <MessageSquare className="w-4 h-4 mr-1" />
                        Message
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Due Tasks */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <CardTitle>Due Tasks</CardTitle>
              <Button variant="outline" size="sm" asChild>
                <Link to="/student/planner">View All</Link>
              </Button>
            </div>
            <CardDescription>Tasks that need your attention</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isDueTasksLoading ? (
              <div className="text-center py-6 text-muted-foreground">
                <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                <p>Loading tasks...</p>
              </div>
            ) : dueTasks.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                <CheckCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>All caught up!</p>
                <p className="text-sm">No overdue tasks</p>
              </div>
            ) : (
              dueTasks.map(task => {
                const dueDate = new Date(task.dueDate);
                const isOverdue = dueDate < new Date();
                const daysDiff = Math.ceil((dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                return (
                  <div key={task.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 rounded-lg border">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">{task.title}</p>
                        <Badge variant={getPriorityColor(task.priority)} className="h-5 text-xs">
                          {task.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{task.subject}</p>
                      <div className="flex items-center text-xs mt-1">
                        <Clock className="w-3 h-3 mr-1" />
                        {isOverdue ? (
                          <span className="text-destructive">Overdue by {Math.abs(daysDiff)} days</span>
                        ) : (
                          <span className="text-muted-foreground">Due in {daysDiff} days</span>
                        )}
                      </div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => handleMarkTaskDone(task)}>
                      Mark Done
                    </Button>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
      <StudyPlanGenerator
        open={aiOpen}
        onOpenChange={setAiOpen}
        onAccept={() => {
          toast({
            title: 'Plan added',
            description: 'The AI-generated plan was added in Planner.',
          });
        }}
      />
    </div>
  );
}