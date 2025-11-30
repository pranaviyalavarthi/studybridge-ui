import { useLocation, Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
export function Breadcrumbs() {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);
  const getBreadcrumbLabel = (segment, index) => {
    // Handle dynamic routes
    if (segment.match(/^[0-9a-f-]+$/)) {
      const prevSegment = pathSegments[index - 1];
      if (prevSegment === 'tutor') return 'Tutor Profile';
      if (prevSegment === 'booking') return 'Booking';
      if (prevSegment === 'session') return 'Session';
      if (prevSegment === 'planner') return 'Study Plan';
      return 'Details';
    }

    // Map segments to readable labels
    const labels = {
      'find-tutor': 'Find Tutors',
      'tutor': 'Tutors',
      'booking': 'Booking',
      'session': 'Session',
      'planner': 'Study Planner',
      'history': 'History & Reviews',
      'notifications': 'Notifications',
      'sessions': 'Sessions',
      'schedule': 'Schedule',
      'students': 'Students',
      'reviews': 'Reviews',
      'availability': 'Availability',
      'profile': 'Profile'
    };
    return labels[segment] || segment.charAt(0).toUpperCase() + segment.slice(1);
  };
  if (pathSegments.length <= 1) return null;
  return <nav className="flex items-center space-x-1 text-sm">
      <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors">
        Home
      </Link>
      
      {pathSegments.map((segment, index) => {
      const path = '/' + pathSegments.slice(0, index + 1).join('/');
      const isLast = index === pathSegments.length - 1;
      const label = getBreadcrumbLabel(segment, index);
      return <div key={path} className="flex items-center space-x-1">
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
            {isLast ? <span className="text-foreground font-medium">{label}</span> : <Link to={path} className="text-muted-foreground hover:text-foreground transition-colors">
                {label}
              </Link>}
          </div>;
    })}
    </nav>;
}