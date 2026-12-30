import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { IdleSessionGuard } from "@/features/auth/components/IdleSessionGuard";
import { RealtimeConnection } from "@/components/realtime/RealtimeConnection";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SidebarProvider>
      <div className="flex h-dvh w-full overflow-hidden">
        <Sidebar />
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Header />
          {/* `relative` keeps absolutely positioned descendants (sr-only text) inside this scroller; without it they sit
              below the content and stretch the whole page, giving a second scrollbar. */}
          <main className="relative flex-1 overflow-y-scroll p-3 sm:p-6 bg-page">
            {children}
          </main>
        </div>
      </div>
      <IdleSessionGuard />
      <RealtimeConnection />
    </SidebarProvider>
  );
}
