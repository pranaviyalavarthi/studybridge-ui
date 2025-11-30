import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, Calendar, CheckCircle, Clock, CreditCard, Settings, Star, AlertCircle, Filter } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '@/lib/api';
import { Switch } from '@/components/ui/switch';
export default function Notifications() {
  const [filter, setFilter] = useState('all');
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({
    booking: true,
    reminder: true,
    payment: true,
    rating: true,
    system: true,
  });
  const {
    toast
  } = useToast();
  const { data: notifications = [], refetch } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => apiFetch('/notifications'),
  });

  const { data: notificationSettings, isLoading: settingsLoading, refetch: refetchSettings } = useQuery({
    queryKey: ['notifications', 'settings'],
    queryFn: () => apiFetch('/notifications/settings'),
  });

  useEffect(() => {
    if (notificationSettings) {
      setSettings({
        booking: !!notificationSettings.booking,
        reminder: !!notificationSettings.reminder,
        payment: !!notificationSettings.payment,
        rating: !!notificationSettings.rating,
        system: !!notificationSettings.system,
      });
    }
  }, [notificationSettings]);

  const isTypeEnabled = type => {
    if (!type) return true;
    return settings[type] !== false;
  };

  const filteredNotifications = notifications.filter(notif => isTypeEnabled(notif.type)).filter(notif => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notif.isRead;
    if (filter === 'read') return notif.isRead;
    return notif.type === filter;
  });
  const unreadCount = notifications.filter(notif => !notif.isRead).length;
  const todayNotifications = notifications.filter(notif => {
    const notifDate = new Date(notif.createdAt).toDateString();
    const today = new Date().toDateString();
    return notifDate === today;
  }).length;
  const getNotificationIcon = type => {
    switch (type) {
      case 'booking':
        return Calendar;
      case 'reminder':
        return Clock;
      case 'payment':
        return CreditCard;
      case 'rating':
        return Star;
      case 'system':
        return Settings;
      default:
        return Bell;
    }
  };
  const getNotificationColor = type => {
    switch (type) {
      case 'booking':
        return 'text-blue-500';
      case 'reminder':
        return 'text-orange-500';
      case 'payment':
        return 'text-green-500';
      case 'rating':
        return 'text-yellow-500';
      case 'system':
        return 'text-gray-500';
      default:
        return 'text-gray-500';
    }
  };
  const formatRelativeTime = timestampString => {
    const timestamp = new Date(timestampString);
    const now = new Date();
    const diffInMs = now.getTime() - timestamp.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return timestamp.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: timestamp.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };
  const handleMarkAsRead = async notificationId => {
    try {
      await apiFetch(`/notifications/${notificationId}`, {
        method: 'PATCH',
        body: JSON.stringify({ isRead: true }),
      });
      await refetch();
      toast({
        title: "Marked as read",
        description: "Notification has been marked as read.",
      });
    } catch (err) {
      toast({
        title: "Failed to update notification",
        description: err.message || 'Something went wrong. Please try again.',
        variant: "destructive",
      });
    }
  };
  const handleMarkAllAsRead = async () => {
    try {
      await apiFetch('/notifications/mark-all-read', {
        method: 'POST',
      });
      await refetch();
      toast({
        title: "All notifications marked as read",
        description: `${unreadCount} notifications have been marked as read.`,
      });
    } catch (err) {
      toast({
        title: "Failed to update notifications",
        description: err.message || 'Something went wrong. Please try again.',
        variant: "destructive",
      });
    }
  };
  const handleSaveSettings = async () => {
    try {
      await apiFetch('/notifications/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      await refetchSettings();
      toast({
        title: "Settings updated",
        description: "Your notification preferences have been saved.",
      });
    } catch (err) {
      toast({
        title: "Failed to update settings",
        description: err.message || 'Something went wrong. Please try again.',
        variant: "destructive",
      });
    }
  };
  const handleNotificationClick = notification => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }
    if (notification.actionUrl) {
      // In a real app, this would navigate to the URL
      toast({
        title: "Navigating...",
        description: `Opening ${notification.actionText || 'page'}...`
      });
    }
  };
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground">
            Stay updated with your tutoring activities
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowSettings(prev => !prev)}>
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
          {unreadCount > 0 && <Button size="sm" onClick={handleMarkAllAsRead}>
              <CheckCircle className="w-4 h-4 mr-2" />
              Mark All Read
            </Button>}
        </div>
      </div>

      {/* Notification Settings */}
      {showSettings && (
        <div className="w-full mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
              <CardDescription>
                Choose which types of notifications you want to receive.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {settingsLoading && !notificationSettings && (
                <div className="py-2 text-sm text-muted-foreground">
                  Loading notification settings...
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Bookings</p>
                    <p className="text-sm text-muted-foreground">
                      Session confirmations and schedule changes.
                    </p>
                  </div>
                  <Switch
                    checked={settings.booking}
                    disabled={settingsLoading}
                    onCheckedChange={value =>
                      setSettings(prev => ({ ...prev, booking: value }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Reminders</p>
                    <p className="text-sm text-muted-foreground">
                      Upcoming sessions and task due dates.
                    </p>
                  </div>
                  <Switch
                    checked={settings.reminder}
                    disabled={settingsLoading}
                    onCheckedChange={value =>
                      setSettings(prev => ({ ...prev, reminder: value }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Payments</p>
                    <p className="text-sm text-muted-foreground">
                      Payment confirmations and receipts.
                    </p>
                  </div>
                  <Switch
                    checked={settings.payment}
                    disabled={settingsLoading}
                    onCheckedChange={value =>
                      setSettings(prev => ({ ...prev, payment: value }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Reviews</p>
                    <p className="text-sm text-muted-foreground">
                      Requests to rate your completed sessions.
                    </p>
                  </div>
                  <Switch
                    checked={settings.rating}
                    disabled={settingsLoading}
                    onCheckedChange={value =>
                      setSettings(prev => ({ ...prev, rating: value }))
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">System Updates</p>
                    <p className="text-sm text-muted-foreground">
                      Important updates and recommendations from StudyBridge.
                    </p>
                  </div>
                  <Switch
                    checked={settings.system}
                    disabled={settingsLoading}
                    onCheckedChange={value =>
                      setSettings(prev => ({ ...prev, system: value }))
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button size="sm" onClick={handleSaveSettings} disabled={settingsLoading}>
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unread</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{unreadCount}</div>
            <p className="text-xs text-muted-foreground">
              Need your attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayNotifications}</div>
            <p className="text-xs text-muted-foreground">
              New notifications
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{notifications.length}</div>
            <p className="text-xs text-muted-foreground">
              All notifications
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Notifications List */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <CardTitle>All Notifications</CardTitle>
              <CardDescription>Recent updates and reminders</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <select value={filter} onChange={e => setFilter(e.target.value)} className="px-3 py-1 text-sm border rounded-md bg-background w-full sm:w-auto">
                <option value="all">All Notifications</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
                <option value="booking">Bookings</option>
                <option value="reminder">Reminders</option>
                <option value="payment">Payments</option>
                <option value="rating">Reviews</option>
                <option value="system">System</option>
              </select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredNotifications.length === 0 ? <div className="text-center py-12">
              <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">
                {filter === 'all' ? 'No notifications' : `No ${filter} notifications`}
              </h3>
              <p className="text-muted-foreground">
                {filter === 'all' ? 'You\'re all caught up! New notifications will appear here.' : `You don't have any ${filter} notifications at the moment.`}
              </p>
            </div> : <div className="space-y-3">
              {filteredNotifications.map(notification => {
            const IconComponent = getNotificationIcon(notification.type);
            const iconColor = getNotificationColor(notification.type);
            return <div key={notification.id} className={`p-4 rounded-lg border transition-colors cursor-pointer hover:bg-muted/50 ${!notification.isRead ? 'bg-primary/5 border-primary/20' : ''}`} onClick={() => handleNotificationClick(notification)}>
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded-full bg-muted ${iconColor}`}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      
                      <div className="flex-1 space-y-1">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                          <h4 className="font-medium">{notification.title}</h4>
                          <div className="flex items-center gap-2">
                            {!notification.isRead && <Badge variant="default" className="text-xs px-2 py-1">
                                New
                              </Badge>}
                            <span className="text-xs text-muted-foreground">
                              {formatRelativeTime(notification.createdAt)}
                            </span>
                          </div>
                        </div>
                        
                        <p className="text-sm text-muted-foreground">
                          {notification.message}
                        </p>
                        
                        {notification.actionUrl && notification.actionText && <Button variant="outline" size="sm" className="mt-2" asChild>
                            <Link to={notification.actionUrl}>
                              {notification.actionText}
                            </Link>
                          </Button>}
                      </div>
                      
                      {!notification.isRead && <Button variant="ghost" size="sm" onClick={e => {
                  e.stopPropagation();
                  handleMarkAsRead(notification.id);
                }} className="text-xs">
                          Mark Read
                        </Button>}
                    </div>
                  </div>;
          })}
            </div>}
        </CardContent>
      </Card>
    </div>;
}