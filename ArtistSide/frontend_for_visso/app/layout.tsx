import type { Metadata } from 'next';
import './globals.css';
import { ReduxProvider } from './providers/ReduxProvider';
import { SidebarProvider } from '@/app/contexts/SidebarContext';
import { SocketProvider } from '@/app/contexts/SocketContext';
import { RealtimeProvider } from './providers/RealtimeProvider';
import DropdownMenuUserMenuDemo from '@/components/DropDownMenu';
import { ToastProvider } from './providers/ToastProvider';
import HideOnRoutes from '@/components/HideOnRoutes';
import { NotificationPermissionBanner } from '@/components/NotificationPermissionBanner';

export const metadata: Metadata = {
  title: 'Your App',
  description: 'Your app description',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ReduxProvider>
          <SocketProvider>
            <ToastProvider>
              <RealtimeProvider>
                <SidebarProvider>
                  <NotificationPermissionBanner />
                  {children}
                  <HideOnRoutes hide={["/pages/login"]}>
                    <DropdownMenuUserMenuDemo />
                  </HideOnRoutes>
                </SidebarProvider>
              </RealtimeProvider>
            </ToastProvider>
          </SocketProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}