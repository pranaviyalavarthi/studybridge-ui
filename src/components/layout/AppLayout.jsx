  
import { Outlet, useLocation } from 'react-router-dom';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { MobileHeader } from './MobileHeader';
import { Breadcrumbs } from './Breadcrumbs';

export function AppLayout({
  role
}) {
  const location = useLocation();
  const showBreadcrumbs = location.pathname !== '/student' && location.pathname !== '/tutor';
  return <SidebarProvider>
      <div className="min-h-screen flex w-full flex-col md:flex-row bg-background">
        <AppSidebar role={role} />
        <SidebarInset>
          <div className="md:hidden">
            <MobileHeader />
          </div>
          <main className="flex-1 flex flex-col min-h-screen">
            {showBreadcrumbs && <div className="border-b bg-card/50 px-4 py-3">
                <Breadcrumbs />
              </div>}
            <div className="flex-1 px-5 py-4 md:p-6">
              <Outlet />
            </div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>;
}