import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Star, Search, Filter, CheckCircle, Shield, DollarSign, Clock, GraduationCap } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { apiFetch } from '@/lib/api'

export default function FindTutorMarketing() {
  const { data: tutors = [] } = useQuery({
    queryKey: ['marketing-tutors'],
    queryFn: () => apiFetch('/tutors'),
  })

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => apiFetch('/subjects'),
  })

  const featuredTutors = useMemo(
    () => tutors.slice(0, 3),
    [tutors]
  )

  return (
    <div className="min-h-screen">
      {/* Top Nav */}
      <header className="w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg grid place-items-center">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg">StudyBridge</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm"><Link to="/login">Log in</Link></Button>
            <Button asChild size="sm"><Link to="/signup">Sign up</Link></Button>
          </div>
        </div>
      </header>
      {/* Hero */}
      <section className="relative overflow-hidden border-b">
        <div className="absolute -top-20 -left-20 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-10 -right-10 h-96 w-96 rounded-full bg-purple-400/20 dark:bg-purple-300/10 blur-3xl [animation-duration:6s]" />
        <div className="max-w-6xl mx-auto px-4 py-16 grid gap-10 lg:grid-cols-2 items-center relative">
          <div className="space-y-6">
            <Badge variant="secondary" className="w-fit">For Students</Badge>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
              Find the perfect tutor for any subject
            </h1>
            <p className="text-muted-foreground text-lg">
              Browse verified experts, compare ratings and prices, and book a session in minutes.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/signup"><Search className="w-4 h-4 mr-2" /> Browse Tutors</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/signup">Create Free Account</Link>
              </Button>
            </div>
            <div className="flex items-center gap-4 pt-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="font-medium">4.9/5</span>
                <span className="text-muted-foreground">average tutor rating</span>
              </div>
              <div className="flex items-center gap-1">
                <Shield className="w-4 h-4" />
                <span className="text-muted-foreground">Verified profiles</span>
              </div>
            </div>
          </div>

          <div className="grid gap-3">
            <Card className="shadow-elevated overflow-hidden">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2"><GraduationCap className="w-4 h-4" /> How it works</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-md border p-3">
                  <div className="flex items-center gap-2 mb-2 text-sm font-medium"><Search className="w-4 h-4" /> 1. Search</div>
                  <p className="text-sm text-muted-foreground">Filter by subject, price, and rating to narrow down results.</p>
                </div>
                <div className="rounded-md border p-3">
                  <div className="flex items-center gap-2 mb-2 text-sm font-medium"><Shield className="w-4 h-4" /> 2. Compare</div>
                  <p className="text-sm text-muted-foreground">Review verified profiles, bios, and student feedback.</p>
                </div>
                <div className="rounded-md border p-3">
                  <div className="flex items-center gap-2 mb-2 text-sm font-medium"><Clock className="w-4 h-4" /> 3. Book</div>
                  <p className="text-sm text-muted-foreground">Pick an open time and confirm instantly—no waiting.</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Featured Tutors */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-semibold mb-6">Featured tutors</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredTutors.map(tutor => (
            <Card key={tutor.id} className="hover:shadow-elevated transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={tutor.avatarUrl} />
                      <AvatarFallback>
                        {tutor.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-lg">{tutor.name}</CardTitle>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{tutor.rating}</span>
                        <span className="text-muted-foreground text-sm">({tutor.totalRatings})</span>
                      </div>
                    </div>
                  </div>
                  {tutor.verified && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Verified
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-2">{tutor.bio}</p>
                <div className="flex flex-wrap gap-1">
                  {tutor.subjects?.slice(0, 3).map(subject => (
                    <Badge key={subject} variant="outline" className="text-xs">{subject}</Badge>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium">{tutor.estimatedHourlyRate ? `$${tutor.estimatedHourlyRate}/hour` : '$—/hour'}</span>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" asChild className="flex-1">
                    <Link to="/signup">View Profile</Link>
                  </Button>
                  <Button size="sm" className="flex-1" asChild>
                    <Link to="/signup">Book Now</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Browse by subject */}
      <section className="max-w-6xl mx-auto px-4 pb-12">
        <h2 className="text-2xl font-semibold mb-6">Browse by subject</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {subjects.slice(0, 8).map(s => (
            <Card key={s.id} className="overflow-hidden">
              <div className="h-28 w-full grid place-items-center bg-gradient-to-br from-primary/10 to-purple-400/10">
                <div className="relative z-10 flex items-center gap-2 rounded-md border bg-background/70 px-3 py-1 text-sm backdrop-blur">
                  <span>{s.icon}</span>
                  <span className="font-medium">{s.name}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
        <div className="mt-6">
          <Button asChild variant="outline">
            <Link to="/signup"><Filter className="w-4 h-4 mr-2" /> See all filters</Link>
          </Button>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 py-12 text-center space-y-4 border-t">
        <h3 className="text-2xl font-semibold">Ready to find your tutor?</h3>
        <p className="text-muted-foreground">Join for free and book your first session in minutes.</p>
        <div className="flex justify-center gap-3">
          <Button asChild size="lg"><Link to="/signup">Create Account</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/signup">Browse Tutors</Link></Button>
        </div>
      </section>
    </div>
  )
}
