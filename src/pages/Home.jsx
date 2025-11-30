import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Calendar, MessageSquare, Sparkles, Star, CheckCircle2, GraduationCap, Shield, Timer, Play, Code2 } from 'lucide-react';
import { useRef, useState } from 'react';
export default function Home() {
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const handlePlay = () => {
    if (videoRef.current) {
      videoRef.current.play();
      setPlaying(true);
    }
  };
  return <div className="min-h-screen flex flex-col">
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
      <section className="relative overflow-hidden">
        {/* Animated gradient blobs instead of images */}
        <div className="absolute -top-20 -left-20 h-80 w-80 rounded-full bg-primary/20 blur-3xl animate-pulse" />
        <div className="absolute -bottom-10 -right-10 h-96 w-96 rounded-full bg-purple-400/20 dark:bg-purple-300/10 blur-3xl animate-pulse [animation-duration:6s]" />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
        <div className="max-w-6xl mx-auto px-4 py-16 grid gap-10 lg:grid-cols-2 items-center relative">
          <div className="space-y-6">
            <Badge variant="secondary" className="w-fit">New</Badge>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight">
              Personalized tutoring that bridges the gap in your learning
            </h1>
            <p className="text-muted-foreground text-lg">
              StudyBridge connects students with expert tutors. Plan your study, book sessions, and track progress — all in one place.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg"><Link to="/find-tutor"><Sparkles className="w-4 h-4 mr-2" /> Find a Tutor</Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/signup">Get Started Free</Link></Button>
            </div>
            <div className="flex items-center gap-4 pt-2 text-sm text-muted-foreground">
              <div className="flex -space-x-2">
                {['AJ', 'DK', 'SC'].map((txt, i) => <Avatar key={i} className="w-8 h-8 border bg-muted">
                    <AvatarFallback>{txt}</AvatarFallback>
                  </Avatar>)}
              </div>
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="font-medium">4.9/5</span>
                <span className="text-muted-foreground">from 1,000+ students</span>
              </div>
            </div>
          </div>

          {/* Visual product previews using gradients and icons */}
          <div className="grid gap-3">
            <Card className="shadow-elevated overflow-hidden">
              <div className="aspect-video relative grid place-items-center bg-gradient-to-br from-primary/10 via-blue-400/10 to-purple-400/10">
                <video className="h-full w-full object-cover" src={`${import.meta.env.BASE_URL}online_class.mp4`} ref={videoRef} controls={playing} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
                {!playing && <Button size="lg" variant="secondary" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full h-14 w-14 p-0" onClick={handlePlay}>
                    <Play className="w-6 h-6" />
                  </Button>}
              </div>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Calendar className="w-4 h-4" /> Live Sessions</CardTitle>
              </CardHeader>
            </Card>
            <div className="grid sm:grid-cols-2 gap-3">
              <Card className="overflow-hidden">
                <div className="h-28 w-full grid place-items-center bg-gradient-to-br from-amber-300/15 to-primary/10 relative overflow-hidden">
                  <img src="/smart_planner.jpg" alt="Smart Planner" className="absolute inset-0 h-full w-full object-cover blur-sm opacity-30 select-none pointer-events-none" />
                  <div className="relative z-10 flex items-center gap-2 rounded-md border bg-background/60 px-3 py-1 text-sm backdrop-blur">
                    <BookOpen className="w-4 h-4" /> Smart Planner
                  </div>
                </div>
                <CardHeader className="py-3">
                  <CardTitle className="text-base flex items-center gap-2"><BookOpen className="w-4 h-4" /> Smart Planner</CardTitle>
                </CardHeader>
              </Card>
              <Card className="overflow-hidden">
                <div className="h-28 w-full grid place-items-center bg-gradient-to-br from-emerald-300/15 to-purple-300/10 relative overflow-hidden">
                  <img src="/reviews.jpg" alt="Reviews" className="absolute inset-0 h-full w-full object-cover blur-sm opacity-30 select-none pointer-events-none" />
                  <div className="relative z-10 flex items-center gap-2 rounded-md border bg-background/60 px-3 py-1 text-sm backdrop-blur">
                    <MessageSquare className="w-4 h-4" /> Reviews & Feedback
                  </div>
                </div>
                <CardHeader className="py-3">
                  <CardTitle className="text-base flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Reviews</CardTitle>
                </CardHeader>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Logos strip */}
      <section className="border-y bg-muted/30">
        <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6 items-center">
          {['MIT', 'Stanford', 'Berkeley', 'UCLA', 'CMU', 'Harvard'].map((name, i) => <div key={i} className="text-center text-muted-foreground text-sm opacity-80">{name}</div>)}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-2xl font-semibold mb-6">Why StudyBridge</h2>
        <div className="grid gap-4 md:grid-cols-4">
          {[{
          icon: <CheckCircle2 className="w-5 h-5" />,
          title: 'Verified Tutors',
          desc: 'Handpicked experts across subjects.'
        }, {
          icon: <Sparkles className="w-5 h-5" />,
          title: 'AI Assist',
          desc: 'Generate plans and summaries in seconds.'
        }, {
          icon: <Shield className="w-5 h-5" />,
          title: 'Safe & Secure',
          desc: 'Privacy-first and secure payments.'
        }, {
          icon: <Timer className="w-5 h-5" />,
          title: 'Flexible Scheduling',
          desc: 'Book, reschedule, and cancel easily.'
        }].map((f, i) => <Card key={i}>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">{f.icon}{f.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{f.desc}</CardContent>
            </Card>)}
        </div>
      </section>

      {/* Subjects Gallery - gradient tiles with icons */}
      <section className="max-w-6xl mx-auto px-4 pb-4">
        <h2 className="text-2xl font-semibold mb-6">Top Subjects</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[{
          icon: <BookOpen className="w-5 h-5" />,
          title: 'Mathematics',
          bg: 'from-primary/20 to-blue-400/20'
        }, {
          icon: <Code2 className="w-5 h-5" />,
          title: 'Computer Science',
          bg: 'from-purple-400/20 to-emerald-300/20'
        }, {
          icon: <MessageSquare className="w-5 h-5" />,
          title: 'English',
          bg: 'from-amber-300/20 to-rose-300/20'
        }, {
          icon: <GraduationCap className="w-5 h-5" />,
          title: 'Physics',
          bg: 'from-cyan-300/20 to-indigo-400/20'
        }].map((s, i) => <Card key={i} className="overflow-hidden">
              <div className={`h-40 w-full grid place-items-center bg-gradient-to-br ${s.bg}`}>
                <div className="flex items-center gap-2 rounded-md border bg-background/60 px-3 py-2 backdrop-blur">
                  {s.icon}
                  <span className="font-medium">{s.title}</span>
                </div>
              </div>
            </Card>)}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-muted/40">
        <div className="max-w-6xl mx-auto px-4 py-12 grid gap-6 md:grid-cols-3">
          {[{
          name: 'Alice Johnson',
          title: 'Student',
          quote: 'My grades improved after 3 sessions. The planner keeps me on track.',
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b1e6f06e?q=80&w=200&auto=format&fit=crop'
        }, {
          name: 'David Kim',
          title: 'Student',
          quote: 'The AI summaries save me time. I focus on what matters next.',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop'
        }, {
          name: 'Dr. Sarah Chen',
          title: 'Tutor',
          quote: 'As a tutor, scheduling and reviews are seamless.',
          avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?q=80&w=200&auto=format&fit=crop'
        }].map((t, i) => <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback>{t.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-medium">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.title}</div>
                  </div>
                </div>
                <p className="italic">“{t.quote}”</p>
              </CardContent>
            </Card>)}
        </div>
      </section>

      {/* Stats band */}
      <section className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid gap-4 sm:grid-cols-3 text-center">
          {[{
          label: 'Active Tutors',
          value: '250+'
        }, {
          label: 'Students Helped',
          value: '10,000+'
        }, {
          label: 'Avg. Rating',
          value: '4.9/5'
        }].map((s, i) => <Card key={i}>
              <CardContent className="p-6">
                <div className="text-3xl font-bold mb-1">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </CardContent>
            </Card>)}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 py-12 text-center space-y-4">
        <h3 className="text-2xl font-semibold">Ready to start?</h3>
        <p className="text-muted-foreground">Join for free and book your first session in minutes.</p>
        <div className="flex justify-center gap-3">
          <Button asChild size="lg"><Link to="/signup">Create Account</Link></Button>
          <Button asChild size="lg" variant="outline"><Link to="/find-tutor">Explore Tutors</Link></Button>
        </div>
      </section>

      <footer className="mt-auto border-t">
        <div className="max-w-6xl mx-auto px-4 py-6 text-sm text-muted-foreground flex items-center justify-between">
          <span>&copy; {new Date().getFullYear()} StudyBridge</span>
          <div className="flex gap-4">
            <Link to="/find-tutor" className="hover:text-foreground">Find Tutors</Link>
            <Link to="/signup" className="hover:text-foreground">Become a Tutor</Link>
            <Link to="/find-tutor" className="hover:text-foreground">How it Works</Link>
          </div>
        </div>
      </footer>
    </div>;
}