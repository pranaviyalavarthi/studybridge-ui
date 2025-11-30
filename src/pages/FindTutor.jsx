import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Star, Search, Filter, Clock, CheckCircle, DollarSign } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useChatDock } from '@/components/chat/ChatDock';
export default function FindTutor() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState('all');
  const [selectedRating, setSelectedRating] = useState('all');
  const { toast } = useToast();
  const navigate = useNavigate();
  const { openChat } = useChatDock();
  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => apiFetch('/subjects')
  });

  const { data: tutorsRaw = [] } = useQuery({
    queryKey: ['tutors'],
    queryFn: () => apiFetch('/tutors')
  });

  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me'),
  });

  const { data: mySessions = [] } = useQuery({
    queryKey: ['sessions', 'student'],
    queryFn: () => apiFetch('/sessions?role=student'),
    enabled: !!me && me.role === 'student',
  });

  const [availabilityByTutor, setAvailabilityByTutor] = useState({});

  const tutors = tutorsRaw.map(t => ({
    ...t,
    avatar: t.avatarUrl,
    subjects: (t.subjects || []).map(s => typeof s === 'string' ? s : s.name),
  }));

  const tutorIds = tutors.map(t => t.id).join(',');

  useEffect(() => {
    if (!tutors.length) return;
    let cancelled = false;

    const loadAvailability = async () => {
      const ids = Array.from(new Set(tutors.map(t => t.id)));
      try {
        const entries = await Promise.all(
          ids.map(async tutorId => {
            try {
              const slots = await apiFetch(`/tutors/${tutorId}/availability`);
              return [tutorId, slots];
            } catch {
              return [tutorId, []];
            }
          })
        );
        if (!cancelled) {
          setAvailabilityByTutor(prev => ({
            ...prev,
            ...Object.fromEntries(entries)
          }));
        }
      } catch {
        // ignore availability errors for now
      }
    };

    loadAvailability();
    return () => {
      cancelled = true;
    };
  }, [tutorIds]);

  const getHourlyRate = tutor => {
    const slots = availabilityByTutor[tutor.id] || [];
    if (slots.length) {
      const total = slots.reduce((sum, s) => {
        const priceNum = Number(s.price);
        const safePrice = Number.isFinite(priceNum) ? priceNum : 0;
        return sum + safePrice;
      }, 0);
      const avg = total / slots.length;
      if (!Number.isFinite(avg)) {
        const fallback = Number(tutor.hourlyRate);
        return Number.isFinite(fallback) ? fallback : 0;
      }
      return Math.round(avg);
    }
    const fallback = Number(tutor.hourlyRate);
    return Number.isFinite(fallback) ? fallback : 0;
  };

  const getUpcomingSlots = tutorId => {
    const slots = availabilityByTutor[tutorId] || [];
    return slots.filter(slot => !slot.isBooked).slice(0, 2).map(slot => {
      const date = new Date(slot.startTime);
      return {
        id: slot.id,
        time: date.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit'
        })
      };
    });
  };

  const filteredTutors = tutors.filter(tutor => {
    const matchesSearch =
      searchQuery === '' ||
      tutor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tutor.subjects?.some(subject => subject.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesSubject = selectedSubject === 'all' || tutor.subjects?.includes(selectedSubject);

    const hourly = getHourlyRate(tutor);
    const matchesPrice =
      selectedPriceRange === 'all' ||
      (selectedPriceRange === 'low' && hourly < 50) ||
      (selectedPriceRange === 'medium' && hourly >= 50 && hourly < 75) ||
      (selectedPriceRange === 'high' && hourly >= 75);

    const matchesRating =
      selectedRating === 'all' ||
      (selectedRating === '4+' && (tutor.rating || 0) >= 4.0) ||
      (selectedRating === '4.5+' && (tutor.rating || 0) >= 4.5);

    return matchesSearch && matchesSubject && matchesPrice && matchesRating;
  });
  const getSessionIdForTutor = (tutorId) => {
    if (!Array.isArray(mySessions) || mySessions.length === 0) return null;
    const matches = mySessions.filter(s => s.tutorId === tutorId);
    if (!matches.length) return null;
    const scheduled = matches.find(s => s.status === 'scheduled');
    return (scheduled || matches[0]).id;
  };

  const handleQuickBook = (tutorId, tutorName) => {
    const slots = availabilityByTutor[tutorId] || [];
    const nextSlot = slots.find((s) => !s.isBooked);

    if (!nextSlot) {
      toast({
        title: 'No available slots',
        description: 'This tutor has no upcoming availability. Please view their profile or choose another tutor.',
        variant: 'destructive',
      });
      return;
    }

    toast({
      title: 'Booking initiated',
      description: `Taking you to confirm your session with ${tutorName}.`,
    });

    navigate(`/student/booking/${nextSlot.id}`);
  };

  const handleMessageTutor = (tutorId, tutorName) => {
    const sessionId = getSessionIdForTutor(tutorId);
    if (!sessionId) {
      toast({
        title: 'No session yet',
        description: 'Book a session with this tutor before starting a chat.',
        variant: 'destructive',
      });
      return;
    }
    openChat(sessionId, tutorName);
  };
  return <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Find a Tutor</h1>
        <p className="text-muted-foreground">
          Discover expert tutors for personalized learning experiences
        </p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Search & Filter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input placeholder="Search by name or subject..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-9" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Subject</label>
              <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                <SelectTrigger>
                  <SelectValue placeholder="All subjects" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Subjects</SelectItem>
                  {subjects.map(subject => <SelectItem key={subject.id} value={subject.name}>
                      {subject.name}
                    </SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Price Range</label>
              <Select value={selectedPriceRange} onValueChange={setSelectedPriceRange}>
                <SelectTrigger>
                  <SelectValue placeholder="Any price" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any Price</SelectItem>
                  <SelectItem value="low">Under $50/hr</SelectItem>
                  <SelectItem value="medium">$50-$75/hr</SelectItem>
                  <SelectItem value="high">$75+/hr</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Rating</label>
              <Select value={selectedRating} onValueChange={setSelectedRating}>
                <SelectTrigger>
                  <SelectValue placeholder="Any rating" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Any Rating</SelectItem>
                  <SelectItem value="4+">4.0+ Stars</SelectItem>
                  <SelectItem value="4.5+">4.5+ Stars</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <p className="text-muted-foreground">
          {filteredTutors.length} tutor{filteredTutors.length !== 1 ? 's' : ''} found
        </p>
      </div>

      {/* Tutor Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredTutors.map(tutor => {
        const upcomingSlots = getUpcomingSlots(tutor.id);
        return <Card key={tutor.id} className="hover:shadow-elevated transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={tutor.avatar} />
                      <AvatarFallback>
                        {tutor.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{tutor.name}</CardTitle>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{tutor.rating}</span>
                        <span className="text-muted-foreground text-sm">
                          ({tutor.totalRatings})
                        </span>
                      </div>
                    </div>
                  </div>
                  {tutor.verified && <Badge variant="secondary" className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Verified
                    </Badge>}
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {tutor.bio}
                </p>

                {/* Subjects */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Subjects</p>
                  <div className="flex flex-wrap gap-1">
                    {tutor.subjects?.slice(0, 3).map(subject => <Badge key={subject} variant="outline" className="text-xs">
                        {subject}
                      </Badge>)}
                    {(tutor.subjects?.length || 0) > 3 && <Badge variant="outline" className="text-xs">
                        +{(tutor.subjects?.length || 0) - 3} more
                      </Badge>}
                  </div>
                </div>

                {/* Price */}
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">${getHourlyRate(tutor)}/hour</span>
                </div>

                {/* Available Slots */}
                <div className="space-y-2">
                  <p className="text-sm font-medium flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Next Available
                  </p>
                  {upcomingSlots.length > 0 ? <div className="space-y-1">
                      {upcomingSlots.map(slot => <Badge key={slot.id} variant="outline" className="text-xs mr-1">
                          {slot.time}
                        </Badge>)}
                    </div> : <p className="text-xs text-muted-foreground">No available slots</p>}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" asChild className="flex-1">
                    <Link to={`/student/tutor/${tutor.id}`}>View Profile</Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleMessageTutor(tutor.id, tutor.name)}
                  >
                    Message
                  </Button>
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => handleQuickBook(tutor.id, tutor.name)}
                    disabled={upcomingSlots.length === 0}
                  >
                    Book Now
                  </Button>
                </div>
              </CardContent>
            </Card>;
      })}
      </div>

      {filteredTutors.length === 0 && <Card>
          <CardContent className="text-center py-12">
            <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No tutors found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your search criteria or browse all subjects
            </p>
            <Button variant="outline" onClick={() => {
          setSearchQuery('');
          setSelectedSubject('all');
          setSelectedPriceRange('all');
          setSelectedRating('all');
        }}>
              Clear Filters
            </Button>
          </CardContent>
        </Card>}
    </div>;
}