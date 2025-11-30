import { useEffect, useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Calendar, Loader2, RefreshCw, Check, X, ListChecks } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
export default function StudyPlanGenerator({
  open,
  onOpenChange,
  onAccept
}) {
  const {
    toast
  } = useToast();

  // Form state
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [hoursPerWeek, setHoursPerWeek] = useState(6);
  const [preferredDays, setPreferredDays] = useState([]);
  const [examDate, setExamDate] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [notes, setNotes] = useState('');

  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [draft, setDraft] = useState(null);
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => apiFetch('/subjects'),
  });
  const promptPreview = useMemo(() => {
    return `Generate a weekly study plan for subjects: ${selectedSubjects.join(', ') || '—'}; ` + `~${hoursPerWeek} hours/week; days: ${preferredDays.join(', ') || '—'}; ` + `exam date: ${examDate || '—'}; difficulty: ${difficulty}; notes: ${notes || '—'}.`;
  }, [selectedSubjects, hoursPerWeek, preferredDays, examDate, difficulty, notes]);
  useEffect(() => {
    if (!open) {
      // reset transient state when closing
      setIsGenerating(false);
      // keep draft if user closed accidentally; do not reset draft here
    }
  }, [open]);
  const toggleArray = (arr, value, setter) => {
    if (arr.includes(value)) setter(arr.filter(v => v !== value));else setter([...arr, value]);
  };
  const handleGenerate = async () => {
    try {
      setIsGenerating(true);
      setDraft(null);

      const body = {
        subjects: selectedSubjects,
        hoursPerWeek,
        preferredDays,
        examDate,
        difficulty,
        notes,
      };

      const result = await apiFetch('/ai/study-plan', {
        method: 'POST',
        body: JSON.stringify(body),
      });

      const primarySubject = result.plan?.subject || selectedSubjects[0] || 'General Studies';
      const planId = `plan-${Date.now()}`;
      const now = new Date(result.plan?.startDate || new Date());
      const end = new Date(result.plan?.endDate || new Date(now.getTime() + 28 * 24 * 60 * 60 * 1000));

      const tasks = (result.tasks || []).map((t, i) => ({
        id: `task-${Date.now()}-${i}`,
        title: t.title,
        planId,
        status: 'pending',
        dueDate: new Date(t.dueDate || now).toISOString(),
        subject: t.subject || primarySubject,
      }));

      const newDraft = {
        id: planId,
        title: result.plan?.title || `${primarySubject} Study Plan`,
        description:
          result.plan?.description ||
          `Auto-generated plan for ${primarySubject} with ${hoursPerWeek} hrs/week over ~4 weeks.`,
        subject: primarySubject,
        startDate: now.toISOString(),
        endDate: end.toISOString(),
        progress: 0,
        status: result.plan?.status || 'active',
        tasks,
      };

      setDraft(newDraft);
    } catch (err) {
      toast({
        title: 'Generation failed',
        description: err.message || 'Unable to generate a study plan right now.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };
  const handleRegenerate = () => {
    handleGenerate();
  };
  const handleAccept = () => {
    if (!draft) return;
    onAccept?.(draft);
    toast({
      title: 'Plan added',
      description: 'AI-generated study plan added to your planner.'
    });
    onOpenChange(false);
  };
  const handleDiscard = () => {
    setDraft(null);
    toast({
      title: 'Draft discarded',
      description: 'You can generate again anytime.'
    });
  };
  return <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>AI Study Plan Generator</DialogTitle>
          <DialogDescription>
            Fill in a few details and we&apos;ll generate a personalised study plan using AI.
            Your inputs are securely sent to the server to create the plan.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 md:grid-cols-2">
          {/* Left: Form */}
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Subjects</label>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Subjects">
                {subjects.slice(0, 8).map(s => {
              const name = s.name;
              return <button key={s.id} type="button" onClick={() => toggleArray(selectedSubjects, name, setSelectedSubjects)} className={`px-3 py-1 rounded-md text-sm border focus:outline-none focus:ring-2 focus:ring-primary ${selectedSubjects.includes(name) ? 'bg-primary text-primary-foreground' : 'bg-background hover:bg-muted'}`} aria-pressed={selectedSubjects.includes(name)}>
                      {name}
                    </button>;
            })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-sm font-medium">Hours per week</label>
                <Input type="number" min={1} max={40} value={hoursPerWeek} onChange={e => setHoursPerWeek(Number(e.target.value))} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2"><Calendar className="w-4 h-4" />Exam date</label>
                <Input type="date" value={examDate} onChange={e => setExamDate(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Preferred days</label>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Preferred days">
                {days.map(d => <button key={d} type="button" onClick={() => toggleArray(preferredDays, d, setPreferredDays)} className={`px-3 py-1 rounded-md text-sm border focus:outline-none focus:ring-2 focus:ring-primary ${preferredDays.includes(d) ? 'bg-primary text-primary-foreground' : 'bg-background hover:bg-muted'}`} aria-pressed={preferredDays.includes(d)}>
                    {d}
                  </button>)}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Difficulty</label>
              <div className="flex gap-2" role="radiogroup" aria-label="Difficulty">
                {['easy', 'medium', 'hard'].map(level => <button key={level} type="button" onClick={() => setDifficulty(level)} className={`px-3 py-1 rounded-md text-sm border focus:outline-none focus:ring-2 focus:ring-primary capitalize ${difficulty === level ? 'bg-primary text-primary-foreground' : 'bg-background hover:bg-muted'}`} aria-pressed={difficulty === level}>
                    {level}
                  </button>)}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Additional notes</label>
              <Textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Anything else the AI should consider" />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">Prompt preview</label>
              <Textarea readOnly value={promptPreview} className="text-xs text-muted-foreground" />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleGenerate} disabled={isGenerating}>
                {isGenerating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Generating plan...</> : 'Generate'}
              </Button>
              {draft && <Button variant="outline" onClick={handleRegenerate}>
                  <RefreshCw className="w-4 h-4 mr-2" /> Regenerate
                </Button>}
            </div>
          </div>

          {/* Right: Draft */}
          <div className="space-y-3">
            {!draft && !isGenerating && <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                  <ListChecks className="w-8 h-8 mx-auto mb-2" />
                  No draft yet. Fill the form and click Generate.
                </CardContent>
              </Card>}

            {isGenerating && <div className="space-y-3" role="status" aria-live="polite">
                {[1, 2, 3].map(i => <div key={i} className="animate-pulse space-y-2 border rounded-lg p-3">
                    <div className="h-4 w-1/3 bg-muted rounded" />
                    <div className="h-3 w-2/3 bg-muted rounded" />
                    <div className="h-3 w-1/2 bg-muted rounded" />
                    <div className="h-3 w-1/4 bg-muted rounded" />
                  </div>)}
              </div>}

            {draft && !isGenerating && <Card className="border-primary/30">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{draft.title}</span>
                    <Badge variant="secondary">Draft</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{draft.description}</p>
                  <div className="text-sm">
                    <div className="font-medium mb-1">Weekly Outline</div>
                    <ul className="list-disc pl-5 space-y-1">
                      {draft.tasks.map(t => <li key={t.id}>
                          <input className="mr-2 align-middle" type="text" value={t.title} onChange={e => setDraft({
                      ...draft,
                      tasks: draft.tasks.map(x => x.id === t.id ? {
                        ...x,
                        title: e.target.value
                      } : x)
                    })} />
                          <span className="ml-1 text-xs text-muted-foreground">(due {new Date(t.dueDate).toLocaleDateString()})</span>
                        </li>)}
                    </ul>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <Button size="sm" onClick={handleAccept}><Check className="w-4 h-4 mr-1" />Accept</Button>
                    <Button size="sm" variant="outline" onClick={handleRegenerate}><RefreshCw className="w-4 h-4 mr-1" />Regenerate</Button>
                    <Button size="sm" variant="ghost" onClick={handleDiscard}><X className="w-4 h-4 mr-1" />Discard</Button>
                  </div>
                </CardContent>
              </Card>}
          </div>
        </div>
      </DialogContent>
    </Dialog>;
}