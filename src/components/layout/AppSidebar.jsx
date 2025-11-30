import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Calendar, GraduationCap, Home, MessageSquare, Search, Star, Bell, User, BarChart3, Clock, LogOut } from 'lucide-react';
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarHeader, useSidebar } from '@/components/ui/sidebar';
import { useToast } from '@/hooks/use-toast';
const studentNavItems = [{
  title: 'Dashboard',
  url: '/student',
  icon: Home
}, {
  title: 'Find Tutors',
  url: '/student/find-tutor',
  icon: Search
}, {
  title: 'My Sessions',
  url: '/student/sessions',
  icon: MessageSquare
}, {
  title: 'Messages',
  url: '/student/messages',
  icon: MessageSquare
}, {
  title: 'Study Planner',
  url: '/student/planner',
  icon: BookOpen
}, {
  title: 'History & Reviews',
  url: '/student/history',
  icon: Star
}, {
  title: 'Notifications',
  url: '/student/notifications',
  icon: Bell
}];
const tutorNavItems = [{
  title: 'Dashboard',
  url: '/tutor',
  icon: BarChart3
}, {
  title: 'Schedule',
  url: '/tutor/schedule',
  icon: Calendar
}, {
  title: 'Sessions',
  url: '/tutor/sessions',
  icon: MessageSquare
}, {
  title: 'Messages',
  url: '/tutor/messages',
  icon: MessageSquare
}, {
  title: 'Students',
  url: '/tutor/students',
  icon: GraduationCap
}, {
  title: 'Reviews',
  url: '/tutor/reviews',
  icon: Star
}, {
  title: 'Availability',
  url: '/tutor/availability',
  icon: Clock
}];
export function AppSidebar({
  role
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isMobile, setOpenMobile } = useSidebar();
  const {
    toast
  } = useToast();
  const currentPath = location.pathname;
  const navItems = role === 'student' ? studentNavItems : tutorNavItems;
  const handleLogout = () => {
    toast({
      title: "Logged out",
      description: "You have been successfully logged out."
    });
    setTimeout(() => {
      navigate('/login');
    }, 1000);
  };
  const isActive = path => {
    if (path === '/student' || path === '/tutor') {
      return currentPath === path;
    }
    return currentPath.startsWith(path);
  };
  const getNavClassName = path => {
    const baseClasses = "w-full justify-start transition-colors";
    return isActive(path) ? `${baseClasses} bg-primary text-primary-foreground hover:bg-primary-hover` : `${baseClasses} text-muted-foreground hover:text-foreground hover:bg-muted`;
  };
  const handleNavigate = () => {
    if (isMobile) setOpenMobile(false);
  };
  return <Sidebar className="w-64">
      <SidebarHeader className="p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h2 className="font-semibold text-lg">StudyBridge</h2>
            <p className="text-xs text-muted-foreground capitalize">{role}</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{role === 'student' ? 'Student Portal' : 'Tutor Portal'}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map(item => <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} className={getNavClassName(item.url)} onClick={handleNavigate}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink to={`/${role}/profile`} className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" onClick={handleNavigate}>
                    <User className="w-4 h-4" />
                    <span>Profile</span>
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <button onClick={() => { handleLogout(); handleNavigate(); }} className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
                    <LogOut className="w-4 h-4" />
                    <span>Logout</span>
                  </button>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>;
}