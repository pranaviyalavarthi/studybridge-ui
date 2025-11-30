import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Calendar, Clock, DollarSign, CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

export default function Availability() {
  const { toast } = useToast();

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me'),
  });
  const tutorId = me?.role === 'tutor' ? me.id : null;
  const {
    data: slots = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['availability', tutorId],
    queryFn: () => apiFetch(`/tutors/${tutorId}/availability`),
    enabled: !!tutorId,
  });
  const byDate = slots.reduce((acc, s) => {
    const date = new Date(s.startTime).toISOString().slice(0, 10);
    acc[date] = acc[date] || [];
    acc[date].push(s);
    return acc;
  }, {});
  const dateKeys = Object.keys(byDate).sort();
  const openCount = slots.filter(s => !s.isBooked).length;
  const bookedCount = slots.filter(s => s.isBooked).length;
  const nextOpen = slots.filter(s => !s.isBooked).sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())[0];

  const handleDeleteSlot = async (slotId) => {
    if (!tutorId) return;
    try {
      await apiFetch(`/tutors/${tutorId}/availability/${slotId}`, {
        method: 'DELETE',
      });
      await refetch();
      toast({
        title: 'Slot removed',
        description: 'The availability slot has been deleted.',
      });
    } catch (err) {
      toast({
        title: 'Could not remove slot',
        description: err.message || 'Please try again.',
        variant: 'destructive',
      });
    }
  };
  return <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Availability</h1>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Open Slots</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{openCount}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Booked Slots</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{bookedCount}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm">Next Open</CardTitle></CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">
              {nextOpen ? <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(nextOpen.startTime).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric'
                })}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(nextOpen.startTime).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })}</span>
                </div> : '—'}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle>Manage Availability</CardTitle>
            <Button asChild><Link to="/tutor/schedule">Open Schedule</Link></Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-sm text-muted-foreground">Loading availability...</div>
          ) : dateKeys.length === 0 ? (
            <div className="text-sm text-muted-foreground">No availability added.</div>
          ) : (
            <div className="space-y-3">
              {dateKeys.map((date) => (
                <div key={date} className="rounded-md border">
                  <div className="px-3 py-2 text-sm font-medium bg-muted/40 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {new Date(date).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                  <ul className="divide-y">
                    {byDate[date]
                      .slice()
                      .sort(
                        (a, b) =>
                          new Date(a.startTime).getTime() -
                          new Date(b.startTime).getTime()
                      )
                      .map((slot) => (
                        <li
                          key={slot.id}
                          className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between px-3 py-2"
                        >
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(slot.startTime).toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true,
                              })}{' '}
                              -{' '}
                              {new Date(slot.endTime).toLocaleTimeString('en-US', {
                                hour: 'numeric',
                                minute: '2-digit',
                                hour12: true,
                              })}
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign className="w-3 h-3" />
                              {slot.price}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={slot.isBooked ? 'destructive' : 'secondary'}
                              className="flex items-center gap-1"
                            >
                              {slot.isBooked ? (
                                <XCircle className="w-3 h-3" />
                              ) : (
                                <CheckCircle className="w-3 h-3" />
                              )}
                              {slot.isBooked ? 'Booked' : 'Open'}
                            </Badge>
                            {!slot.isBooked && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="flex items-center gap-1 text-xs"
                                onClick={() => handleDeleteSlot(slot.id)}
                              >
                                <Trash2 className="w-3 h-3" />
                                Delete
                              </Button>
                            )}
                          </div>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>;
}