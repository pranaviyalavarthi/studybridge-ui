import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Calendar, Clock, BookOpen, TrendingUp, DollarSign, CheckCircle, XCircle, Activity } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export default function Analytics() {
  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me'),
  });

  const role = me?.role;
  const studentId = role === 'student' ? me?.id : null;

  const { data: sessions = [] } = useQuery({
    queryKey: ['sessions', role, 'analytics'],
    queryFn: () => apiFetch(`/sessions?role=${role}`),
    enabled: !!role,
  });

  const { data: studyPlans = [] } = useQuery({
    queryKey: ['studyPlans', studentId, 'analytics'],
    queryFn: () => apiFetch(`/study-plans/students/${studentId}`),
    enabled: role === 'student' && !!studentId,
  });

  const { data: tasks = [] } = useQuery({
    queryKey: ['tasks', studentId, 'analytics'],
    enabled: role === 'student' && !!studentId && !!studyPlans && studyPlans.length > 0,
    queryFn: async () => {
      if (!studyPlans || !studyPlans.length) return [];
      const all = await Promise.all(
        studyPlans.map(plan => apiFetch(`/study-plans/${plan.id}/tasks`))
      );
      return all.flat();
    },
  });

  const { data: paymentsSummary } = useQuery({
    queryKey: ['payments-summary', 'analytics'],
    queryFn: () => apiFetch('/payments/summary'),
    enabled: role === 'tutor',
  });

  const { data: ratingSummary } = useQuery({
    queryKey: ['tutor-rating-summary', me?.id, 'analytics'],
    queryFn: () => apiFetch(`/tutors/${me.id}/rating-summary`),
    enabled: role === 'tutor' && !!me,
  });

  const now = new Date();

  const sessionStats = useMemo(() => {
    if (!sessions || !sessions.length) {
      return {
        total: 0,
        upcoming: 0,
        completed: 0,
        cancelled: 0,
        hours: 0,
      };
    }

    const upcoming = sessions.filter(s => s.status === 'scheduled').length;
    const completed = sessions.filter(s => s.status === 'completed').length;
    const cancelled = sessions.filter(s => s.status === 'cancelled').length;
    const totalMinutes = sessions.reduce(
      (total, s) => total + (s.durationMinutes || s.duration || 0),
      0
    );

    return {
      total: sessions.length,
      upcoming,
      completed,
      cancelled,
      hours: totalMinutes / 60,
    };
  }, [sessions]);

  const taskStats = useMemo(() => {
    if (!tasks || !tasks.length) {
      return {
        total: 0,
        completed: 0,
        overdue: 0,
        completionRate: 0,
      };
    }

    const completed = tasks.filter(t => t.status === 'completed').length;
    const overdue = tasks.filter(t => {
      if (!t.dueDate) return false;
      const due = new Date(t.dueDate);
      return due < now && t.status !== 'completed';
    }).length;

    const completionRate = tasks.length
      ? Math.round((completed / tasks.length) * 100)
      : 0;

    return {
      total: tasks.length,
      completed,
      overdue,
      completionRate,
    };
  }, [tasks, now]);

  const earnings = paymentsSummary?.totalAmount || 0;
  const averageRatingNumber = ratingSummary?.averageRating != null
    ? Number(ratingSummary.averageRating)
    : null;
  const averageRating =
    averageRatingNumber != null && !Number.isNaN(averageRatingNumber)
      ? averageRatingNumber.toFixed(1)
      : '0.0';
  const totalReviews = ratingSummary?.totalReviews ?? 0;

  if (!me) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            Loading analytics...
          </CardContent>
        </Card>
      </div>
    );
  }

  const isStudent = role === 'student';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics &amp; Insights</h1>
          <p className="text-muted-foreground">
            {isStudent
              ? 'See how your study habits and task completion are trending over time.'
              : 'Understand your tutoring workload, earnings, and session quality.'}
          </p>
        </div>
        <Badge variant="secondary" className="flex items-center gap-1 w-fit">
          <Activity className="w-3 h-3" />
          {isStudent ? 'Student View' : 'Tutor View'}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sessions Overview</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="text-2xl font-bold">{sessionStats.total}</div>
            <CardDescription>Total sessions</CardDescription>
            <div className="flex justify-between text-xs mt-2">
              <span className="flex items-center gap-1">
                <CheckCircle className="w-3 h-3 text-green-500" /> Completed
              </span>
              <span>{sessionStats.completed}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-blue-500" /> Upcoming
              </span>
              <span>{sessionStats.upcoming}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="flex items-center gap-1">
                <XCircle className="w-3 h-3 text-destructive" /> Cancelled
              </span>
              <span>{sessionStats.cancelled}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {isStudent ? 'Study Time' : 'Teaching Time'}
            </CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{sessionStats.hours.toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">
              Hours {isStudent ? 'studied' : 'taught'} across all completed sessions
            </p>
          </CardContent>
        </Card>

        {isStudent ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Task Progress</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-baseline justify-between">
                <div className="text-2xl font-bold">{taskStats.completionRate}%</div>
                <span className="text-xs text-muted-foreground">
                  {taskStats.completed}/{taskStats.total} tasks completed
                </span>
              </div>
              <Progress value={taskStats.completionRate} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {taskStats.overdue} tasks overdue
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Earnings &amp; Rating</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-2xl font-bold">${earnings}</div>
              <p className="text-xs text-muted-foreground">Total earned from sessions</p>
              <div className="flex items-center justify-between text-xs mt-2">
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-muted-foreground" /> Rating
                </span>
                <span>
                  {averageRating}/5 ({totalReviews} reviews)
                </span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {isStudent && (
        <Card>
          <CardHeader>
            <CardTitle>Study Plan Summary</CardTitle>
            <CardDescription>
              Overview of your active study plans and associated tasks.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-muted-foreground" />
                <span>
                  Active plans:
                  <span className="font-medium ml-1">
                    {studyPlans.filter(p => p.status === 'active').length}
                  </span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>
                  Completed tasks:
                  <span className="font-medium ml-1">{taskStats.completed}</span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <XCircle className="w-4 h-4 text-destructive" />
                <span>
                  Overdue tasks:
                  <span className="font-medium ml-1">{taskStats.overdue}</span>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {!isStudent && (
        <Card>
          <CardHeader>
            <CardTitle>Session Mix</CardTitle>
            <CardDescription>
              Distribution of your tutoring sessions by status.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" /> Completed
              </span>
              <span>{sessionStats.completed}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-blue-500" /> Upcoming
              </span>
              <span>{sessionStats.upcoming}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <XCircle className="w-4 h-4 text-destructive" /> Cancelled
              </span>
              <span>{sessionStats.cancelled}</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
