import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, Mail, Calendar, Star, Edit, Save, Camera, Shield, BookOpen, DollarSign, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
export default function Profile() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: me, refetch: refetchMe } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiFetch('/auth/me'),
  });

  const activeRole = me?.role || (location.pathname.startsWith('/tutor') ? 'tutor' : 'student');

  const { data: sessions = [] } = useQuery({
    queryKey: ['sessions', activeRole],
    queryFn: () => apiFetch(`/sessions?role=${activeRole}`),
    enabled: !!me,
  });

  const { data: paymentsSummary } = useQuery({
    queryKey: ['payments-summary'],
    queryFn: () => apiFetch('/payments/summary'),
    enabled: !!me,
  });

  const { data: ratingSummary } = useQuery({
    queryKey: ['tutor-rating-summary', me?.id],
    queryFn: () => apiFetch(`/tutors/${me.id}/rating-summary`),
    enabled: !!me && me.role === 'tutor',
  });

  const { data: tutorReviews = [] } = useQuery({
    queryKey: ['tutor-reviews', me?.id],
    queryFn: () => apiFetch(`/tutors/${me.id}/reviews`),
    enabled: !!me && me.role === 'tutor',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState(null);

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  // Initialize profile data once `me` is loaded
  useEffect(() => {
    if (me) {
      setProfileData({
        name: me.name,
        email: me.email,
        bio: me.bio || '',
        subjects: '',
        hourlyRate: '',
      });
    }
  }, [me]);

  if (!me || !profileData) {
    return <div>Loading...</div>;
  }

  const activeUser = me;

  // Calculate user stats
  const userSessions = sessions;
  const completedSessions = userSessions.filter(s => s.status === 'completed');
  const totalHours = completedSessions.reduce((total, session) => total + (session.durationMinutes || session.duration || 0), 0) / 60;
  const totalEarnings = paymentsSummary?.totalAmount || 0;
  const userRatings = activeUser.role === 'tutor' ? tutorReviews : [];
  const averageRatingNumber =
    ratingSummary?.averageRating != null ? Number(ratingSummary.averageRating) : null;

  const displayAverageRating =
    averageRatingNumber != null && !Number.isNaN(averageRatingNumber)
      ? averageRatingNumber.toFixed(1)
      : '0.0';
  const handleInputChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };
  const handleSave = async () => {
    try {
      await apiFetch('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({
          name: profileData.name,
          bio: profileData.bio,
        }),
      });

      await refetchMe();

      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated."
      });
      setIsEditing(false);
    } catch (err) {
      toast({
        title: "Update failed",
        description: err.message || 'Could not update your profile.',
        variant: 'destructive',
      });
    }
  };
  const handleChangePassword = async () => {
    const { currentPassword, newPassword, confirmPassword } = passwordData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({
        title: 'Missing information',
        description: 'Please fill in all password fields.',
        variant: 'destructive',
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        title: 'Password too short',
        description: 'New password must be at least 6 characters long.',
        variant: 'destructive',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: 'Passwords do not match',
        description: 'New password and confirmation must match.',
        variant: 'destructive',
      });
      return;
    }

    setIsUpdatingPassword(true);
    try {
      await apiFetch('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });

      toast({
        title: 'Password Updated',
        description: 'Your password has been changed successfully.',
      });
    } catch (err) {
      toast({
        title: 'Password update failed',
        description: err.message || 'Could not update your password.',
        variant: 'destructive',
      });
    } finally {
      setIsUpdatingPassword(false);
    }
  };
  const handleCancel = () => {
    // Reset to original data
    setProfileData({
      name: activeUser.name,
      email: activeUser.email,
      bio: activeUser.bio || '',
      subjects: '',
      hourlyRate: ''
    });
    setIsEditing(false);
  };
  const formatDate = dateString => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });
  };
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
          <p className="text-muted-foreground">
            Manage your account settings and personal information
          </p>
        </div>
        <div className="flex gap-2">
          {isEditing ? <>
              <Button variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </> : <Button onClick={() => setIsEditing(true)}>
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Your personal details and contact information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Avatar Section */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="relative">
                  <Avatar className="w-20 h-20">
                    <AvatarImage src={activeUser.avatarUrl} />
                    <AvatarFallback className="text-lg">
                      {activeUser.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  {isEditing && <button className="absolute -bottom-1 -right-1 p-1 bg-primary text-primary-foreground rounded-full hover:bg-primary-hover transition-colors">
                      <Camera className="w-3 h-3" />
                    </button>}
                </div>
                <div>
                  <h3 className="font-medium">{activeUser.name}</h3>
                  <p className="text-sm text-muted-foreground capitalize">{activeUser.role}</p>
                  {activeUser.verified && <Badge variant="secondary" className="mt-1 flex items-center gap-1 w-fit">
                      <Shield className="w-3 h-3" />
                      Verified
                    </Badge>}
                </div>
              </div>

              {/* Form Fields */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" value={profileData.name} onChange={e => handleInputChange('name', e.target.value)} disabled={!isEditing} />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" value={profileData.email} disabled />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea id="bio" value={profileData.bio} onChange={e => handleInputChange('bio', e.target.value)} disabled={!isEditing} placeholder={activeUser.role === 'tutor' ? "Tell students about your experience and teaching style..." : "Tell tutors about your learning goals and interests..."} className="min-h-[100px]" />
              </div>

              {activeUser.role === 'tutor' && <>
                  <div className="space-y-2">
                    <Label htmlFor="subjects">Subjects (comma-separated)</Label>
                    <Input id="subjects" value={profileData.subjects} onChange={e => handleInputChange('subjects', e.target.value)} disabled={!isEditing} placeholder="Mathematics, Physics, Chemistry" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                    <Input id="hourlyRate" type="number" value={profileData.hourlyRate} onChange={e => handleInputChange('hourlyRate', e.target.value)} disabled={!isEditing} placeholder="65" />
                  </div>
                </>}
            </CardContent>
          </Card>

          {/* Account Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Account Settings</CardTitle>
              <CardDescription>Manage your account preferences and security</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-3 rounded-lg border space-y-3">
                <div>
                  <h4 className="font-medium">Change Password</h4>
                  <p className="text-sm text-muted-foreground">Update your account password</p>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <div className="space-y-1">
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={e =>
                        setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))
                      }
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={passwordData.newPassword}
                      onChange={e =>
                        setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))
                      }
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={e =>
                        setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    size="sm"
                    onClick={handleChangePassword}
                    disabled={isUpdatingPassword}
                  >
                    {isUpdatingPassword ? 'Updating...' : 'Update Password'}
                  </Button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 rounded-lg border">
                <div>
                  <h4 className="font-medium">Two-Factor Authentication</h4>
                  <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    toast({
                      title: 'Coming soon',
                      description: 'Two-factor authentication is not available yet.',
                    })
                  }
                >
                  Enable
                </Button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 rounded-lg border">
                <div>
                  <h4 className="font-medium">Email Notifications</h4>
                  <p className="text-sm text-muted-foreground">Manage your notification preferences</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/notifications')}
                >
                  Manage
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Stats Sidebar */}
        <div className="space-y-6">
          {/* Account Info */}
          <Card>
            <CardHeader>
              <CardTitle>Account Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Joined</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(activeUser.joinedAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">Account Type</p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {activeUser.role}
                  </p>
                </div>
              </div>

              {activeUser.role === 'tutor' && <div className="flex items-center gap-3">
                  <Star className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-medium">Rating</p>
                    <p className="text-xs text-muted-foreground">
                      {displayAverageRating}/5 ({ratingSummary?.totalReviews ?? 0} reviews)
                    </p>
                  </div>
                </div>}
            </CardContent>
          </Card>

          {/* Activity Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Activity Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">Total Sessions</span>
                </div>
                <span className="font-medium">{completedSessions.length}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">Hours {activeUser.role === 'student' ? 'Learned' : 'Taught'}</span>
                </div>
                <span className="font-medium">{totalHours.toFixed(1)}</span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm">
                    {activeUser.role === 'student' ? 'Total Spent' : 'Total Earned'}
                  </span>
                </div>
                <span className="font-medium">${totalEarnings}</span>
              </div>

              {userRatings.length > 0 && <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Reviews Given</span>
                  </div>
                  <span className="font-medium">{userRatings.length}</span>
                </div>}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                size="sm"
                onClick={() =>
                  toast({
                    title: 'Support',
                    description: 'Contact support at support@studybridge.com (placeholder).',
                  })
                }
              >
                <Mail className="w-4 h-4 mr-2" />
                Contact Support
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start"
                size="sm"
                onClick={() =>
                  toast({
                    title: 'Coming soon',
                    description: 'Data export is not available yet.',
                  })
                }
              >
                <BookOpen className="w-4 h-4 mr-2" />
                Download Data
              </Button>
              
              <Button
                variant="outline"
                className="w-full justify-start text-destructive hover:text-destructive"
                size="sm"
                onClick={() =>
                  toast({
                    title: 'Not implemented',
                    description: 'Account deletion is not available in this demo.',
                    variant: 'destructive',
                  })
                }
              >
                <User className="w-4 h-4 mr-2" />
                Delete Account
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>;
}