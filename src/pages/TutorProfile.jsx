import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, Calendar, CheckCircle, MapPin, Clock, DollarSign, MessageSquare } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { useChatDock } from '@/components/chat/ChatDock';
export default function TutorProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedSlot, setSelectedSlot] = useState(null);
  const { toast } = useToast();
  const { openChat } = useChatDock();

  const { data: tutor, isLoading: tutorLoading } = useQuery({
    queryKey: ['tutor', id],
    queryFn: () => apiFetch(`/tutors/${id}`),
    enabled: !!id,
  });

  const { data: availability = [] } = useQuery({
    queryKey: ['tutor-availability', id],
    queryFn: () => apiFetch(`/tutors/${id}/availability`),
    enabled: !!id,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['tutor-reviews', id],
    queryFn: () => apiFetch(`/tutors/${id}/reviews`),
    enabled: !!id,
  });

  const availableSlots = availability.filter((slot) => !slot.isBooked).slice(0, 10);

  const tutorRatings = reviews.slice(0, 5).map((r) => ({
    id: r.id,
    rating: r.rating,
    review: r.review,
    date: r.createdAt,
    helpful: r.helpfulCount,
  }));

  const hourlyRate = (() => {
    if (!availability.length) return null;
    let totalPerHour = 0;
    let count = 0;
    availability.forEach((slot) => {
      const start = new Date(slot.startTime);
      const end = new Date(slot.endTime);
      const minutes = Math.max(1, Math.round((end.getTime() - start.getTime()) / 60000));
      if (!slot.price || !minutes) return;
      totalPerHour += (slot.price * 60) / minutes;
      count += 1;
    });
    if (!count) return null;
    return Math.round(totalPerHour / count);
  })();

  if (tutorLoading) {
    return <div>Loading...</div>;
  }
  if (!tutor) {
    return <div>Tutor not found</div>;
  }
  const formatDateTime = dateString => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      })
    };
  };
  const handleSlotSelect = slotId => {
    setSelectedSlot(slotId === selectedSlot ? null : slotId);
  };
  const handleBookNow = () => {
    if (!selectedSlot) {
      toast({
        title: "Please Select a Time Slot",
        description: "Choose an available time slot to proceed with booking.",
        variant: "destructive"
      });
      return;
    }
    toast({
      title: "Proceeding to Booking",
      description: "Taking you to the booking page..."
    });

    navigate(`/student/booking/${selectedSlot}`);
  };
  const getSessionIdForTutor = () => {
    if (!Array.isArray(mySessions) || mySessions.length === 0) return null;
    const tutorIdNum = Number(id);
    const matches = mySessions.filter(s => s.tutorId === tutorIdNum);
    if (!matches.length) return null;
    const scheduled = matches.find(s => s.status === 'scheduled');
    return (scheduled || matches[0]).id;
  };

  const handleMessageTutor = () => {
    const sessionId = getSessionIdForTutor();
    if (!sessionId) {
      toast({
        title: 'No session yet',
        description: 'Book a session with this tutor before starting a chat.',
        variant: 'destructive',
      });
      return;
    }
    openChat(sessionId, tutor.name);
  };
  const renderStars = rating => {
    return Array.from({
      length: 5
    }, (_, i) => <Star key={i} className={`w-4 h-4 ${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />);
  };
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row gap-6">
        <Card className="flex-1">
          <CardHeader>
            <div className="flex items-start gap-4">
              <Avatar className="w-20 h-20">
                <AvatarImage src={tutor.avatarUrl} />
                <AvatarFallback className="text-lg">
                  {tutor.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <CardTitle className="text-2xl">{tutor.name}</CardTitle>
                  {tutor.verified && <Badge variant="secondary" className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Verified
                    </Badge>}
                </div>
                
                <div className="flex items-center gap-4 mb-3">
                  <div className="flex items-center gap-1">
                    {renderStars(Math.floor(tutor.rating || 0))}
                    <span className="font-medium ml-1">{tutor.rating}</span>
                    <span className="text-muted-foreground">
                      ({tutor.totalRatings} reviews)
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <DollarSign className="w-4 h-4" />
                    <span className="font-medium">{hourlyRate ? `$${hourlyRate}/hour` : '—'}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {tutor.subjects?.map((subject) => <Badge key={subject.id || subject} variant="outline">
                      {subject.name || subject}
                    </Badge>)}
                </div>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">About</h3>
                <p className="text-muted-foreground">{tutor.bio}</p>
              </div>
              
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {new Date(tutor.joinedAt).toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric'
                  })}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  <span>Online Sessions</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Book Card */}
        <Card className="lg:w-80">
          <CardHeader>
            <CardTitle>Book a Session</CardTitle>
            <CardDescription>Select an available time slot</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {availableSlots.length === 0 ? <div className="text-center py-6 text-muted-foreground">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No available slots</p>
                <p className="text-sm">Check back later</p>
              </div> : <div className="space-y-2 max-h-60 overflow-y-auto">
                {availableSlots.map(slot => {
              const {
                date,
                time
              } = formatDateTime(slot.startTime);
              const isSelected = selectedSlot === slot.id;
              return <button key={slot.id} onClick={() => handleSlotSelect(slot.id)} className={`w-full p-3 rounded-lg border text-left transition-colors ${isSelected ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted'}`}>
                      <div className="font-medium">{date}</div>
                      <div className="text-sm text-muted-foreground">{time}</div>
                      <div className="text-sm font-medium">${slot.price}</div>
                    </button>;
            })}
              </div>}
            
            <Button className="w-full" size="lg" onClick={handleBookNow} disabled={!selectedSlot}>
              <Calendar className="w-4 h-4 mr-2" />
              Book Selected Slot
            </Button>
            
            <Button
              variant="outline"
              className="w-full"
              onClick={handleMessageTutor}
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              Message
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Reviews Section */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle>Student Reviews</CardTitle>
            <Badge variant="outline">{tutorRatings.length} reviews</Badge>
          </div>
          <CardDescription>What students are saying</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {tutorRatings.length === 0 ? <div className="text-center py-6 text-muted-foreground">
              <Star className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No reviews yet</p>
              <p className="text-sm">Be the first to leave a review!</p>
            </div> : tutorRatings.map(rating => <div key={rating.id} className="space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {renderStars(rating.rating)}
                    </div>
                    <span className="font-medium">{rating.rating}/5</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {new Date(rating.date).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-muted-foreground">{rating.review}</p>
                {rating.helpful && rating.helpful > 0 && <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <span>{rating.helpful} people found this helpful</span>
                  </div>}
              </div>)}
        </CardContent>
      </Card>
    </div>;
}