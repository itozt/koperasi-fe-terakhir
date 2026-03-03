import { cookies } from 'next/headers';

import { AppSidebar } from '@/components/layouts/app-sidebar';
import ContentAnimation from '@/components/layouts/content-animation';
import DashboardHeader from '@/components/layouts/dashboard-header';
import Portals from '@/components/portals';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get('sidebar_state')?.value === 'true';

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar />
      <SidebarInset className='h-screen overflow-hidden flex flex-col bg-[var(--color-background)]'>
        {/* Header - floating card NavBar (source-style) */}
        <div className='px-1 md:px-2 min-w-0 shrink-0'>
          <DashboardHeader />
        </div>

        {/* Main Content - scrollable area */}
        <main className='flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden scrollbar-custom'>
          <ContentAnimation>{children}</ContentAnimation>
        </main>
        <Portals />
      </SidebarInset>
    </SidebarProvider>
  );
}
