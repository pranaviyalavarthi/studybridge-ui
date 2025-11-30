import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Calendar, Clock, MapPin, CheckCircle, CreditCard, MessageSquare } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
export default function BookingFlow() {
  const {
    id
  } = useParams();
  const navigate = useNavigate();
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const {
    toast
  } = useToast();
  const { data: slot, isLoading: slotLoading } = useQuery({
    queryKey: ['availabilitySlot', id],
    queryFn: () => apiFetch(`/availability/${id}`),
    enabled: !!id,
  });

  const tutorId = slot?.tutorId;
  const { data: tutor } = useQuery({
    queryKey: ['tutor', tutorId],
    queryFn: () => apiFetch(`/tutors/${tutorId}`),
    enabled: !!tutorId,
  });

  if (slotLoading || !slot) {
    return <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="text-center py-12">
            <h2 className="text-2xl font-bold mb-2">Loading booking details...</h2>
          </CardContent>
        </Card>
      </div>;
  }

  if (!tutor) {
    return <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="text-center py-12">
            <h2 className="text-2xl font-bold mb-2">Booking Not Found</h2>
            <p className="text-muted-foreground mb-4">
              The booking slot you're looking for is no longer available.
            </p>
            <Button onClick={() => navigate('/find-tutor')}>
              Find Another Tutor
            </Button>
          </CardContent>
        </Card>
      </div>;
  }

  const formatDateTime = dateString => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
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

  const {
    date,
    time
  } = formatDateTime(slot.startTime);
  const endTime = new Date(slot.endTime).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
  const duration = Math.round((new Date(slot.endTime).getTime() - new Date(slot.startTime).getTime()) / (1000 * 60));

  const handleConfirmBooking = async () => {
    if (!slot) return;
    setIsLoading(true);

    try {
      const createdSession = await apiFetch('/sessions', {
        method: 'POST',
        body: JSON.stringify({
          slotId: slot.id,
          title: 'Tutoring session',
          subjectId: null,
          notes: notes || null,
        }),
      });

      // Best-effort payment creation; ignore failures
      try {
        await apiFetch('/payments/checkout', {
          method: 'POST',
          body: JSON.stringify({ sessionId: createdSession.id }),
        });
      } catch {
        // ignore payment stub errors for now
      }

      toast({
        title: "Booking Confirmed!",
        description: `Your session with ${tutor?.name || 'your tutor'} has been booked successfully.`,
      });

      navigate('/student/sessions');
    } catch (error) {
      toast({
        title: "Booking Failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Confirm Booking</h1>
        <p className="text-muted-foreground">
          Review your session details and complete your booking
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Booking Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Session Details */}
          <Card>
            <CardHeader>
              <CardTitle>Session Details</CardTitle>
              <CardDescription>Your upcoming tutoring session</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Tutor Info */}
              <div className="flex items-center gap-4 p-3 rounded-lg bg-muted/50">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={tutor.avatar} />
                  <AvatarFallback>
                    {tutor.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="font-medium">{tutor.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {tutor.subjects?.join(', ')}
                  </p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-sm font-medium">{tutor.rating}</span>
                    <div className="flex">
                      {Array.from({
                      length: 5
                    }, (_, i) => <span key={i} className={`text-xs ${i < Math.floor(tutor.rating || 0) ? 'text-yellow-400' : 'text-gray-300'}`}>
                          ★
                        </span>)}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      ({tutor.totalRatings})
                    </span>
                  </div>
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center gap-3 p-3 rounded-lg border">
                  <Calendar className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">Date</p>
                    <p className="text-sm text-muted-foreground">{date}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 rounded-lg border">
                  <Clock className="w-5 h-5 text-primary" />
                  <div>
                    <p className="font-medium">Time</p>
                    <p className="text-sm text-muted-foreground">
                      {time} - {endTime} ({duration} mins)
                    </p>
                  </div>
                </div>
              </div>

              {/* Location */}
              <div className="flex items-center gap-3 p-3 rounded-lg border">
                <MapPin className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium">Location</p>
                  <p className="text-sm text-muted-foreground">Online Session</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Session Notes */}
          <Card>
            <CardHeader>
              <CardTitle>Session Notes</CardTitle>
              <CardDescription>
                Share any specific topics or questions you'd like to cover
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes for your tutor (optional)</Label>
                <Textarea id="notes" placeholder="e.g., I'm struggling with derivatives and would like to focus on the chain rule..." value={notes} onChange={e => setNotes(e.target.value)} className="min-h-[100px]" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Booking Summary */}
        <div>
          <Card className="lg:sticky lg:top-6">
            <CardHeader>
              <CardTitle>Booking Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Price Breakdown */}
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Session ({duration} mins)</span>
                  <span>${slot.price}</span>
                </div>
                <div className="flex justify-between">
                  <span>Platform fee</span>
                  <span>$0.00</span>
                </div>
                <div className="border-t pt-2">
                  <div className="flex justify-between font-medium">
                    <span>Total</span>
                    <span>${slot.price}</span>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <div className="flex items-center gap-2 p-3 rounded-lg border">
                  <CreditCard className="w-4 h-4" />
                  <span className="text-sm">•••• •••• •••• 4242</span>
                  <Badge variant="outline" className="ml-auto">
                    Default
                  </Badge>
                </div>
              </div>

              {/* Cancellation Policy */}
              <div className="text-xs text-muted-foreground p-3 bg-muted/50 rounded-lg">
                <p className="font-medium mb-1">Cancellation Policy</p>
                <p>
                  Free cancellation up to 24 hours before your session. 
                  Cancellations within 24 hours are subject to a 50% fee.
                </p>
              </div>

              {/* Confirm Button */}
              <Button className="w-full" size="lg" onClick={handleConfirmBooking} disabled={isLoading}>
                {isLoading ? <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </div> : <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Confirm Booking
                  </>}
              </Button>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate('/student/find-tutor')}
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Back to Tutors
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>;
}