import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { GraduationCap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiFetch, setAuthToken } from '@/lib/api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const navigate = useNavigate();
  const { toast } = useToast();
  const validate = (vals) => {
    const errs = {};
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((vals.email || '').trim());
    if (!vals.email || !emailOk) errs.email = 'Enter a valid email address';
    if (!vals.password || vals.password.length < 6) errs.password = 'Password must be at least 6 characters';
    return errs;
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const errs = validate({ email, password });
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    try {
      setLoading(true);
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      if (!data?.user || !data?.token) {
        throw new Error('Unexpected response from server');
      }

      if (data.user.role !== role) {
        throw new Error('Selected role does not match your account role');
      }

      setAuthToken(data.token);

      toast({
        title: "Login Successful",
        description: `Welcome back! Redirecting to your ${role} dashboard...`
      });

      navigate(role === 'student' ? '/student' : '/tutor');
    } catch (err) {
      toast({
        title: "Login failed",
        description: err.message || 'Something went wrong. Please try again.',
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };
  return <div className="min-h-screen flex flex-col bg-gradient-to-br from-academic-blue-light to-background">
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
            <Button asChild variant="ghost" size="sm"><Link to="/signup">Sign up</Link></Button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-elevated">
        <CardHeader className="text-center space-y-4">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto">
            <GraduationCap className="w-8 h-8 text-primary-foreground" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
            <CardDescription className="text-base">
              Sign in to your StudyBridge account
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onBlur={() => setErrors(validate({ email, password }))}
                className={errors.email ? 'border-red-500 focus-visible:ring-red-500' : ''}
              />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onBlur={() => setErrors(validate({ email, password }))}
                className={errors.password ? 'border-red-500 focus-visible:ring-red-500' : ''}
              />
              {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium">I am a:</Label>
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <Checkbox id="student" checked={role === 'student'} onCheckedChange={() => setRole('student')} />
                  <Label htmlFor="student" className="text-sm">Student</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="tutor" checked={role === 'tutor'} onCheckedChange={() => setRole('tutor')} />
                  <Label htmlFor="tutor" className="text-sm">Tutor</Label>
                </div>
              </div>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={loading}>
              Sign In
            </Button>

            <div className="text-center space-y-2">
              <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                Forgot your password?
              </Link>
              <p className="text-sm text-muted-foreground">
                Don't have an account?{' '}
                <Link to="/signup" className="text-primary hover:underline font-medium">
                  Sign up
                </Link>
              </p>
            </div>
          </form>
        </CardContent>
      </Card>
      </div>
    </div>;
}