import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BookOpen, Calendar, CheckCircle, Clock, Plus, Sparkles, Target, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import StudyPlanGenerator from '@/components/ai/StudyPlanGenerator';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
export default function StudyPlanner() {
  const { toast } = useToast();
  const [aiOpen, setAiOpen] = useState(false);

  // Current user
  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me')
  });
  const studentId = me?.id;

  // Subjects for resolving subject names
  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => apiFetch('/subjects'),
    enabled: !!studentId
  });

  // Study plans for the current student
  const { data: studyPlans = [], refetch: refetchPlans } = useQuery({
    queryKey: ['studyPlans', studentId],
    queryFn: () => apiFetch(`/study-plans/students/${studentId}`),
    enabled: !!studentId
  });

  // All tasks across the student's plans
  const { data: tasksRaw = [], refetch: refetchTasks } = useQuery({
    queryKey: ['tasks', studentId],
    enabled: !!studentId && !!studyPlans,
    queryFn: async () => {
      if (!studyPlans || !studyPlans.length) return [];
      const all = await Promise.all(
        studyPlans.map(plan => apiFetch(`/study-plans/${plan.id}/tasks`))
      );
      return all.flat();
    }
  });

  const getSubjectName = subjectId => {
    const found = subjects.find(s => s.id === subjectId);
    return found?.name || 'General Study';
  };

  const normalizeTaskStatus = status => status === 'in_progress' ? 'in-progress' : status;

  const userPlans = studyPlans.map(plan => ({
    ...plan,
    subject: plan.subject || getSubjectName(plan.subjectId),
    progress: plan.progressPercent ?? plan.progress ?? 0
  }));

  const userTasks = tasksRaw.map(task => ({
    ...task,
    status: normalizeTaskStatus(task.status),
    subject: task.subject || getSubjectName(task.subjectId)
  }));
  const getStatusColor = status => {
    switch (status) {
      case 'active':
        return 'default';
      case 'completed':
        return 'secondary';
      case 'paused':
        return 'outline';
      default:
        return 'default';
    }
  };
  const getTasksForPlan = planId => {
    return userTasks.filter(task => task.planId === planId);
  };
  const getCompletedTasksCount = planId => {
    return userTasks.filter(task => task.planId === planId && task.status === 'completed').length;
  };
  const formatDate = dateString => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };
  const getProgressColor = progress => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-blue-500';
    if (progress >= 25) return 'bg-yellow-500';
    return 'bg-gray-500';
  };
  return <>
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Study Planner</h1>
          <p className="text-muted-foreground">
            Organize your learning goals and track your progress
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setAiOpen(true)}>
            <Sparkles className="w-4 h-4 mr-2" />
            AI Study Plan
          </Button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Plans</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {userPlans.filter(plan => plan.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Currently in progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{userTasks.length}</div>
            <p className="text-xs text-muted-foreground">
              {userTasks.filter(task => task.status === 'completed').length} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {userPlans.length > 0 ? Math.round(userPlans.reduce((acc, plan) => acc + plan.progress, 0) / userPlans.length) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Across all plans
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Study Plans */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Your Study Plans</h2>
        
        {userPlans.length === 0 ? <Card>
            <CardContent className="text-center py-12">
              <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No Study Plans Yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first study plan to organize your learning goals
              </p>
              <div className="flex justify-center gap-2">
                <Button variant="outline" onClick={() => setAiOpen(true)}>
                  <Sparkles className="w-4 h-4 mr-2" />
                  AI Study Plan
                </Button>
              </div>
            </CardContent>
          </Card> : <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {userPlans.map(plan => {
            const planTasks = getTasksForPlan(plan.id);
            const completedTasks = getCompletedTasksCount(plan.id);
            return <Card key={plan.id} className="hover:shadow-elevated transition-shadow">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-lg line-clamp-1">{plan.title}</CardTitle>
                        <Badge variant={getStatusColor(plan.status)} className="w-fit">
                          {plan.status}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">{plan.progress}%</div>
                        <div className="text-xs text-muted-foreground">complete</div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {plan.description}
                    </p>

                    {/* Progress Bar */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{completedTasks}/{planTasks.length} tasks</span>
                      </div>
                      <Progress value={plan.progress} className="h-2" />
                    </div>

                    {/* Subject & Dates */}
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-muted-foreground" />
                        <span>{plan.subject}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground" />
                        <span>{formatDate(plan.startDate)} - {formatDate(plan.endDate)}</span>
                      </div>
                    </div>

                    {/* Recent Tasks */}
                    {planTasks.length > 0 && <div className="space-y-2">
                        <h4 className="text-sm font-medium">Recent Tasks</h4>
                        <div className="space-y-1">
                          {planTasks.slice(0, 2).map(task => <div key={task.id} className="flex items-center gap-2 text-xs">
                              <CheckCircle className={`w-3 h-3 ${task.status === 'completed' ? 'text-green-500' : 'text-muted-foreground'}`} />
                              <span className={task.status === 'completed' ? 'line-through text-muted-foreground' : ''}>
                                {task.title}
                              </span>
                            </div>)}
                          {planTasks.length > 2 && <div className="text-xs text-muted-foreground">
                              +{planTasks.length - 2} more tasks
                            </div>}
                        </div>
                      </div>}

                    {/* Actions */}
                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" size="sm" className="flex-1" asChild>
                        <Link to={`/student/planner/${plan.id}`}>
                          View Details
                        </Link>
                      </Button>
                      <Button size="sm" className="flex-1" asChild>
                        <Link to={`/student/planner/${plan.id}`}>
                          <Clock className="w-4 h-4 mr-1" />
                          Continue
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>;
          })}
          </div>}
      </div>
    </div>
    <StudyPlanGenerator
      open={aiOpen}
      onOpenChange={setAiOpen}
      onAccept={async draft => {
        if (!studentId) {
          toast({
            title: 'Unable to add plan',
            description: 'You must be logged in as a student to save a plan.',
            variant: 'destructive',
          });
          return;
        }

        try {
          const subjectId = subjects.find(s => s.name === draft.subject)?.id || null;

          const toDateOnly = iso => iso ? new Date(iso).toISOString().slice(0, 10) : null;

          const planPayload = {
            title: draft.title,
            description: draft.description,
            subjectId,
            startDate: toDateOnly(draft.startDate),
            endDate: toDateOnly(draft.endDate),
          };

          const createdPlan = await apiFetch(`/study-plans/students/${studentId}`, {
            method: 'POST',
            body: JSON.stringify(planPayload),
          });

          if (draft.tasks && draft.tasks.length) {
            await Promise.all(
              draft.tasks.map(t =>
                apiFetch(`/study-plans/${createdPlan.id}/tasks`, {
                  method: 'POST',
                  body: JSON.stringify({
                    title: t.title,
                    description: t.description || null,
                    dueDate: toDateOnly(t.dueDate),
                    priority: 'medium',
                    subjectId,
                    sessionId: null,
                    estimatedHours: null,
                  }),
                })
              )
            );
          }

          await Promise.all([refetchPlans(), refetchTasks()]);

          toast({
            title: 'Plan added',
            description: 'AI-generated study plan added to your planner.',
          });
        } catch (err) {
          toast({
            title: 'Failed to add plan',
            description: err.message || 'Something went wrong while saving the plan.',
            variant: 'destructive',
          });
        }
      }}
    />
    </>;
}