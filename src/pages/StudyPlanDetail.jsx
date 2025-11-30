import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { BookOpen, Calendar, CheckCircle, Clock, Plus, AlertCircle, Filter, MoreHorizontal, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
export default function StudyPlanDetail() {
  const {
    id
  } = useParams();
  const [filter, setFilter] = useState('all');
  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    dueDate: '',
    priority: 'medium',
    subject: '',
    estimatedHours: ''
  });
  const [editingTask, setEditingTask] = useState(null);
  const {
    toast
  } = useToast();
  const { data: plan, isLoading: planLoading } = useQuery({
    queryKey: ['studyPlan', id],
    queryFn: () => apiFetch(`/study-plans/${id}`),
    enabled: !!id,
  });

  const { data: rawTasks = [], refetch: refetchTasks } = useQuery({
    queryKey: ['studyPlanTasks', id],
    queryFn: () => apiFetch(`/study-plans/${id}/tasks`),
    enabled: !!id,
  });

  const planTasks = rawTasks.map(task => ({
    ...task,
    status: task.status === 'in_progress' ? 'in-progress' : task.status,
  }));

  if (planLoading) {
    return <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="text-center py-12">
            <h2 className="text-2xl font-bold mb-2">Loading study plan...</h2>
          </CardContent>
        </Card>
      </div>;
  }

  if (!plan) {
    return <div className="max-w-4xl mx-auto">
        <Card>
          <CardContent className="text-center py-12">
            <h2 className="text-2xl font-bold mb-2">Study Plan Not Found</h2>
            <p className="text-muted-foreground mb-4">
              The study plan you're looking for doesn't exist.
            </p>
            <Button asChild>
              <Link to="/student/planner">Back to Planner</Link>
            </Button>
          </CardContent>
        </Card>
      </div>;
  }

  const filteredTasks = planTasks.filter(task => {
    if (filter === 'all') return true;
    return task.status === filter;
  });
  const completedTasks = planTasks.filter(task => task.status === 'completed').length;
  const overdueTasks = planTasks.filter(task => {
    const dueDate = new Date(task.dueDate);
    return dueDate < new Date() && task.status !== 'completed';
  }).length;
  const handleAddTask = async () => {
    if (!newTask.title || !newTask.dueDate) {
      toast({
        title: "Missing Information",
        description: "Please fill in the title and due date.",
        variant: "destructive"
      });
      return;
    }
    try {
      await apiFetch(`/study-plans/${id}/tasks`, {
        method: 'POST',
        body: JSON.stringify({
          title: newTask.title,
          description: newTask.description || null,
          dueDate: newTask.dueDate,
          priority: newTask.priority,
          subjectId: null,
          sessionId: null,
          estimatedHours: newTask.estimatedHours ? Number(newTask.estimatedHours) : null,
        }),
      });

      await refetchTasks();

      toast({
        title: "Task Added",
        description: `"${newTask.title}" has been added to your study plan.`,
      });

      // Reset form
      setNewTask({
        title: '',
        description: '',
        dueDate: '',
        priority: 'medium',
        subject: '',
        estimatedHours: ''
      });
      setIsAddTaskOpen(false);
    } catch (err) {
      toast({
        title: "Failed to add task",
        description: err.message || 'Something went wrong. Please try again.',
        variant: "destructive",
      });
    }
  };
  const openEditTask = task => {
    setEditingTask({
      ...task,
      dueDate: task.dueDate ? String(task.dueDate).slice(0, 10) : '',
      estimatedHours: task.estimatedHours != null ? String(task.estimatedHours) : ''
    });
  };
  const handleUpdateTask = async () => {
    if (!editingTask?.title || !editingTask?.dueDate) {
      toast({
        title: "Missing Information",
        description: "Please fill in the title and due date.",
        variant: "destructive"
      });
      return;
    }
    try {
      await apiFetch(`/study-plans/tasks/${editingTask.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editingTask.title,
          description: editingTask.description || null,
          dueDate: editingTask.dueDate,
          priority: editingTask.priority,
          subjectId: null,
          sessionId: editingTask.sessionId || null,
          estimatedHours: editingTask.estimatedHours ? Number(editingTask.estimatedHours) : null
        })
      });
      await refetchTasks();
      toast({
        title: "Task Updated",
        description: `"${editingTask.title}" has been updated.`,
      });
      setEditingTask(null);
    } catch (err) {
      toast({
        title: "Failed to update task",
        description: err.message || 'Something went wrong. Please try again.',
        variant: "destructive",
      });
    }
  };
  const handleMarkComplete = async (taskId, taskTitle) => {
    try {
      await apiFetch(`/study-plans/tasks/${taskId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed' }),
      });
      await refetchTasks();
      toast({
        title: "Task Completed",
        description: `"${taskTitle}" has been marked as complete.`,
      });
    } catch (err) {
      toast({
        title: "Failed to update task",
        description: err.message || 'Something went wrong. Please try again.',
        variant: "destructive",
      });
    }
  };
  const formatDate = dateString => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };
  const getDaysUntilDue = dueDateString => {
    const dueDate = new Date(dueDateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDate.setHours(0, 0, 0, 0);
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };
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
  const getStatusColor = status => {
    switch (status) {
      case 'completed':
        return 'secondary';
      case 'in-progress':
        return 'default';
      case 'todo':
        return 'outline';
      default:
        return 'outline';
    }
  };
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Link to="/student/planner" className="text-muted-foreground hover:text-foreground transition-colors">
              Study Planner
            </Link>
            <span className="text-muted-foreground">/</span>
            <span className="font-medium">{plan.title}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">{plan.title}</h1>
          <p className="text-muted-foreground">{plan.description}</p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline">
            <Edit className="w-4 h-4 mr-2" />
            Edit Plan
          </Button>
          <Dialog open={isAddTaskOpen} onOpenChange={setIsAddTaskOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Task
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Task</DialogTitle>
                <DialogDescription>
                  Create a new task for your "{plan.title}" study plan.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Task Title</Label>
                  <Input id="title" value={newTask.title} onChange={e => setNewTask(prev => ({
                  ...prev,
                  title: e.target.value
                }))} placeholder="e.g., Complete Chapter 5 exercises" />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description (optional)</Label>
                  <Textarea id="description" value={newTask.description} onChange={e => setNewTask(prev => ({
                  ...prev,
                  description: e.target.value
                }))} placeholder="Additional details about the task..." />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dueDate">Due Date</Label>
                    <Input id="dueDate" type="date" value={newTask.dueDate} onChange={e => setNewTask(prev => ({
                    ...prev,
                    dueDate: e.target.value
                  }))} />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select value={newTask.priority} onValueChange={value => setNewTask(prev => ({
                    ...prev,
                    priority: value
                  }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject (optional)</Label>
                    <Input id="subject" value={newTask.subject} onChange={e => setNewTask(prev => ({
                    ...prev,
                    subject: e.target.value
                  }))} placeholder="e.g., Mathematics" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="estimatedHours">Estimated Hours</Label>
                    <Input id="estimatedHours" type="number" step="0.5" value={newTask.estimatedHours} onChange={e => setNewTask(prev => ({
                    ...prev,
                    estimatedHours: e.target.value
                  }))} placeholder="2" />
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button onClick={handleAddTask} className="flex-1">
                    Add Task
                  </Button>
                  <Button variant="outline" onClick={() => setIsAddTaskOpen(false)} className="flex-1">
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Plan Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Progress</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{plan.progress}%</div>
            <Progress value={plan.progress} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasks Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedTasks}/{planTasks.length}</div>
            <p className="text-xs text-muted-foreground">
              {planTasks.length - completedTasks} remaining
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Tasks</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{overdueTasks}</div>
            <p className="text-xs text-muted-foreground">
              Need attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Timeline</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{formatDate(plan.endDate)}</div>
            <p className="text-xs text-muted-foreground">
              Target completion
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tasks Section */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle>Tasks</CardTitle>
              <CardDescription>Manage your study tasks and track progress</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-full sm:w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tasks</SelectItem>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">
                {filter === 'all' ? 'No tasks yet' : `No ${filter.replace('-', ' ')} tasks`}
              </h3>
              <p className="text-muted-foreground mb-4">
                {filter === 'all'
                  ? 'Add your first task to get started with this study plan'
                  : `You don't have any ${filter.replace('-', ' ')} tasks at the moment`}
              </p>
              {filter === 'all' && (
                <Button onClick={() => setIsAddTaskOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Task
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map(task => {
                const daysUntilDue = getDaysUntilDue(task.dueDate);
                const isOverdue = daysUntilDue < 0;
                return (
                  <div key={task.id} className="p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleMarkComplete(task.id, task.title)}
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                              task.status === 'completed'
                                ? 'bg-green-500 border-green-500 text-white'
                                : 'border-gray-300 hover:border-primary'
                            }`}
                          >
                            {task.status === 'completed' && <CheckCircle className="w-3 h-3" />}
                          </button>
                          <h4 className="font-medium">{task.title}</h4>
                          <Badge variant={getPriorityColor(task.priority)} className="text-xs">
                            {task.priority}
                          </Badge>
                          <Badge variant={getStatusColor(task.status)} className="text-xs">
                            {task.status.replace('-', ' ')}
                          </Badge>
                        </div>

                        {task.description && (
                          <p className="text-sm text-muted-foreground">{task.description}</p>
                        )}

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            <span className={isOverdue ? 'text-destructive font-medium' : ''}>
                              {isOverdue
                                ? `Overdue by ${Math.abs(daysUntilDue)} days`
                                : daysUntilDue === 0
                                  ? 'Due today'
                                  : `Due in ${daysUntilDue} days`}
                            </span>
                          </div>

                          {task.subject && (
                            <div className="flex items-center gap-1">
                              <BookOpen className="w-3 h-3" />
                              <span>{task.subject}</span>
                            </div>
                          )}

                          {task.estimatedHours && (
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{task.estimatedHours}h estimated</span>
                            </div>
                          )}

                          {task.sessionId && (
                            <Link
                              to={`/student/session/${task.sessionId}`}
                              className="flex items-center gap-1 text-primary hover:underline"
                            >
                              <span>Linked to session</span>
                            </Link>
                          )}
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditTask(task)}
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {editingTask && (
        <Dialog
          open={!!editingTask}
          onOpenChange={open => {
            if (!open) setEditingTask(null);
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Task</DialogTitle>
              <DialogDescription>
                Update the details for "{editingTask.title}".
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Task Title</Label>
                <Input
                  id="edit-title"
                  value={editingTask.title}
                  onChange={e => setEditingTask(prev => ({
                    ...prev,
                    title: e.target.value
                  }))}
                  placeholder="e.g., Review lecture notes"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-description">Description (optional)</Label>
                <Textarea
                  id="edit-description"
                  value={editingTask.description || ''}
                  onChange={e => setEditingTask(prev => ({
                    ...prev,
                    description: e.target.value
                  }))}
                  placeholder="Additional details about the task..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-dueDate">Due Date</Label>
                  <Input
                    id="edit-dueDate"
                    type="date"
                    value={editingTask.dueDate || ''}
                    onChange={e => setEditingTask(prev => ({
                      ...prev,
                      dueDate: e.target.value
                    }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select
                    value={editingTask.priority || 'medium'}
                    onValueChange={value => setEditingTask(prev => ({
                      ...prev,
                      priority: value
                    }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-subject">Subject (optional)</Label>
                  <Input
                    id="edit-subject"
                    value={editingTask.subject || ''}
                    onChange={e => setEditingTask(prev => ({
                      ...prev,
                      subject: e.target.value
                    }))}
                    placeholder="e.g., Mathematics"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-estimatedHours">Estimated Hours</Label>
                  <Input
                    id="edit-estimatedHours"
                    type="number"
                    step="0.5"
                    value={editingTask.estimatedHours}
                    onChange={e => setEditingTask(prev => ({
                      ...prev,
                      estimatedHours: e.target.value
                    }))}
                    placeholder="2"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button onClick={handleUpdateTask} className="flex-1">
                  Save Changes
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setEditingTask(null)}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>;
}