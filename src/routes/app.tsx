import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { AppSidebar } from "@/components/app/Sidebar";
import { Topbar } from "@/components/app/Topbar";
import { supabase } from "@/integrations/supabase/client";
import { PaperSelectionProvider, useSelectedPaper } from "@/components/app/PaperSelection";
import { useRouterState } from "@tanstack/react-router";

export const Route = createFileRoute("/app")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    if (typeof window === "undefined") return;
    // Ensure the session is fully restored before any child loader/query fires,
    // otherwise server functions are called without a bearer token (401).
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session) {
      throw redirect({ to: "/login", search: { redirect: location.href } as any });
    }
  },
  component: AppLayout,
});

function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <PaperSelectionProvider>
    <div className="flex min-h-screen w-full bg-background">
      <AppSidebar mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 md:p-8">
          <div className="animate-fade-in">
            <PaperOutlet />
          </div>
        </main>
      </div>
    </div>
    </PaperSelectionProvider>
  );
}

function PaperOutlet() {
  const { paper } = useSelectedPaper();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const paperTool = ["/app/chat", "/app/infographic", "/app/figures", "/app/presentations", "/app/thesis"].includes(pathname);
  return <Outlet key={paperTool ? paper?.id ?? "none" : "workspace"} />;
}