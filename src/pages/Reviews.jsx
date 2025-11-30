import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Star } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
export default function Reviews() {
  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me'),
  });

  const tutorId = me?.id;

  const { data: reviewsData = [] } = useQuery({
    queryKey: ['tutor-reviews', tutorId],
    queryFn: () => apiFetch(`/tutors/${tutorId}/reviews`),
    enabled: !!tutorId,
  });

  const reviews = reviewsData.map((r) => ({
    id: r.id,
    rating: r.rating,
    review: r.review,
    date: new Date(r.createdAt),
    studentId: r.studentId,
  }));

  const avg = reviews.length ? reviews.reduce((t, r) => t + r.rating, 0) / reviews.length : 0;
  return <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Reviews</h1>
      <Card>
        <CardHeader>
          <CardTitle>Ratings Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="text-3xl font-bold">{avg.toFixed(1)}</div>
            <div className="flex items-center gap-1">
              {Array.from({
              length: 5
            }).map((_, i) => <Star key={i} className={`w-5 h-5 ${i < Math.round(avg) ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}`} />)}
            </div>
            <Badge variant="secondary">{reviews.length} reviews</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Student Feedback</CardTitle>
        </CardHeader>
        <CardContent>
          {reviews.length === 0 ? <div className="text-sm text-muted-foreground">No reviews yet.</div> : <ul className="divide-y rounded-md border">
              {reviews.sort((a, b) => b.date.getTime() - a.date.getTime()).map(r => {
            const studentName = `Student #${r.studentId}`;
            return <li key={r.id} className="flex items-start justify-between gap-4 px-3 py-3">
                    <div className="flex items-start gap-3">
                      <Avatar className="w-9 h-9">
                        <AvatarImage src={undefined} />
                        <AvatarFallback>{`S${r.studentId}`}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <div className="font-medium">{studentName}</div>
                          <div className="flex items-center gap-1">
                            {Array.from({
                      length: 5
                    }).map((_, i) => <Star key={i} className={`w-4 h-4 ${i < r.rating ? 'text-yellow-500 fill-yellow-500' : 'text-muted-foreground'}`} />)}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground">{r.review}</p>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {r.date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}
                    </div>
                  </li>;
          })}
            </ul>}
        </CardContent>
      </Card>
    </div>;
}