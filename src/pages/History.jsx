import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Star, Calendar, Clock, MessageSquare, Filter, DollarSign } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
export default function History() {
  const [filter, setFilter] = useState('all');
  const [selectedSession, setSelectedSession] = useState(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const { toast } = useToast();

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me'),
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ['sessions', 'student'],
    queryFn: () => apiFetch('/sessions?role=student'),
    enabled: !!me,
  });

  const { data: paymentsSummary } = useQuery({
    queryKey: ['payments-summary'],
    queryFn: () => apiFetch('/payments/summary'),
    enabled: !!me,
  });

  const [sessionReviews, setSessionReviews] = useState({});

  const userSessions = sessions;
  const completedSessions = userSessions.filter(session => session.status === 'completed');
  const filteredSessions = completedSessions.filter(session => {
    const localReview = sessionReviews[session.id];
    if (filter === 'all') return true;
    if (filter === 'rated') return !!localReview;
    if (filter === 'unrated') return !localReview;
    return true;
  });
  const totalSpent = paymentsSummary?.totalAmount || 0;
  const totalHours = completedSessions.reduce((total, session) => total + (session.durationMinutes || session.duration || 0), 0) / 60;
  const ratingsArray = Object.values(sessionReviews);
  const averageRating = ratingsArray.length > 0 ? ratingsArray.reduce((sum, r) => sum + (r.rating || 0), 0) / ratingsArray.length : 0;
  const getOtherParticipant = session => {
    if (!me) return { name: 'Participant', initials: '?' };
    const isStudent = me.role === 'student';
    const participantId = isStudent ? session.tutorId : session.studentId;
    const label = isStudent ? 'Tutor' : 'Student';
    const name = `${label} #${participantId}`;
    const initials = `${label.charAt(0)}${participantId}`;
    return { name, initials };
  };
  const formatDateTime = dateString => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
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
  const renderStars = (currentRating, interactive = false, onRate) => {
    return Array.from({
      length: 5
    }, (_, i) => <button key={i} className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}`} onClick={() => interactive && onRate && onRate(i + 1)} disabled={!interactive}>
        <Star className={`w-5 h-5 ${i < currentRating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
      </button>);
  };
  const handleSubmitRating = async () => {
    if (rating === 0) {
      toast({
        title: "Please select a rating",
        description: "Choose a star rating before submitting your review.",
        variant: "destructive"
      });
      return;
    }
    if (!selectedSession) return;

    try {
      await apiFetch(`/sessions/${selectedSession}/review`, {
        method: 'POST',
        body: JSON.stringify({ rating, review: review || undefined }),
      });

      setSessionReviews(prev => ({
        ...prev,
        [selectedSession]: { rating, review },
      }));

      toast({
        title: "Review submitted!",
        description: "Thank you for rating your session.",
      });

      // Reset form
      setRating(0);
      setReview('');
      setSelectedSession(null);
    } catch (err) {
      toast({
        title: 'Failed to submit review',
        description: err.message || 'Something went wrong while submitting your review.',
        variant: 'destructive',
      });
    }
  };
  return <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Session History</h1>
        <p className="text-muted-foreground">
          View your completed sessions and leave reviews
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sessions</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedSessions.length}</div>
            <p className="text-xs text-muted-foreground">
              Completed successfully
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

        {me?.role === 'student' && <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Amount Spent</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalSpent}</div>
              <p className="text-xs text-muted-foreground">
                On tutoring
              </p>
            </CardContent>
          </Card>}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {averageRating > 0 ? averageRating.toFixed(1) : '—'}
            </div>
            <p className="text-xs text-muted-foreground">
              {averageRating > 0 ? 'Stars given' : 'No ratings yet'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Sessions List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle>Session History</CardTitle>
              <CardDescription>All your completed tutoring sessions</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <select value={filter} onChange={e => setFilter(e.target.value)} className="px-3 py-1 text-sm border rounded-md bg-background w-full sm:w-auto">
                <option value="all">All Sessions</option>
                <option value="rated">Rated</option>
                <option value="unrated">Not Rated</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredSessions.length === 0 ? <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">
                {filter === 'all' ? 'No completed sessions' : `No ${filter} sessions`}
              </h3>
              <p className="text-muted-foreground">
                {filter === 'all' ? 'Your completed sessions will appear here' : `You don't have any ${filter} sessions at the moment`}
              </p>
            </div> : <div className="space-y-4">
              {filteredSessions.map(session => {
            const participant = getOtherParticipant(session);
            const {
              date,
              time
            } = formatDateTime(session.startTime);
            const localReview = sessionReviews[session.id];
            const hasRating = !!localReview;
            return <div key={session.id} className="p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={undefined} />
                          <AvatarFallback>
                            {participant.initials}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="space-y-1 flex-1">
                          <h4 className="font-medium">{session.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            with {participant.name}
                          </p>
                          
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              <span>{date} at {time}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>{session.duration} minutes</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <DollarSign className="w-3 h-3" />
                              <span>${session.price}</span>
                            </div>
                          </div>

                          {session.notes && <p className="text-sm text-muted-foreground mt-2 p-2 bg-muted/50 rounded">
                              {session.notes}
                            </p>}

                          {hasRating && <div className="flex items-center gap-2 mt-2">
                              <div className="flex">
                                {renderStars(localReview?.rating || 0)}
                              </div>
                              <span className="text-sm text-muted-foreground">
                                Your rating: {localReview?.rating}/5
                              </span>
                            </div>}

                          {localReview?.review && <p className="text-sm text-muted-foreground mt-2 italic">
                              "{localReview.review}"
                            </p>}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Badge variant={hasRating ? "secondary" : "outline"}>
                          {hasRating ? "Rated" : "Not Rated"}
                        </Badge>
                        
                        {!hasRating && <Dialog>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="outline" onClick={() => setSelectedSession(session.id)}>
                                <Star className="w-4 h-4 mr-1" />
                                Rate
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Rate Your Session</DialogTitle>
                                <DialogDescription>
                                  How was your session with {participant?.name}?
                                </DialogDescription>
                              </DialogHeader>
                              
                              <div className="space-y-4">
                                <div className="text-center">
                                  <h4 className="font-medium mb-2">{session.title}</h4>
                                  <div className="flex items-center gap-2 justify-center mb-4">
                                    <Avatar className="w-10 h-10">
                                      <AvatarImage src={participant?.avatar} />
                                      <AvatarFallback>
                                        {participant?.name.split(' ').map(n => n[0]).join('')}
                                      </AvatarFallback>
                                    </Avatar>
                                    <span className="text-sm">{participant?.name}</span>
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <Label>Rating</Label>
                                  <div className="flex justify-center gap-1">
                                    {renderStars(rating, true, setRating)}
                                  </div>
                                </div>

                                <div className="space-y-2">
                                  <Label htmlFor="review">Review (optional)</Label>
                                  <Textarea id="review" placeholder="Share your experience with this session..." value={review} onChange={e => setReview(e.target.value)} className="min-h-[100px]" />
                                </div>

                                <div className="flex gap-2 pt-4">
                                  <Button onClick={handleSubmitRating} className="flex-1">
                                    Submit Review
                                  </Button>
                                  <Button variant="outline" onClick={() => {
                            setSelectedSession(null);
                            setRating(0);
                            setReview('');
                          }} className="flex-1">
                                    Cancel
                                  </Button>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>}
                      </div>
                    </div>
                  </div>;
          })}
            </div>}
        </CardContent>
      </Card>
    </div>;
}