import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { LogOut, Moon, Sun } from "lucide-react";

export const Route = createFileRoute("/app/settings")({ head: () => ({ meta: [{ title: "Settings | Papertwin" }, { name: "description", content: "Manage your Papertwin account, appearance and session preferences." }, { property: "og:title", content: "Settings | Papertwin" }, { property: "og:description", content: "Manage your Papertwin account, appearance and session preferences." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" } ] }), component: SettingsPage });

function SettingsPage() {
  const { user, signOut } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate({ to: "/login" });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Manage your account and preferences.</p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
        <div className="text-sm font-semibold">Account</div>
        <div className="mt-4 space-y-3">
          <div>
            <Label className="text-xs text-muted-foreground">Email</Label>
            <Input value={user?.email ?? ""} disabled className="mt-1 rounded-xl" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">User ID</Label>
            <Input value={user?.id ?? ""} disabled className="mt-1 rounded-xl font-mono text-xs" />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
        <div className="text-sm font-semibold">Appearance</div>
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-muted-foreground">Theme</div>
          <Button variant="outline" size="sm" onClick={toggle} className="rounded-full">
            {theme === "dark" ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
            {theme === "dark" ? "Light" : "Dark"} mode
          </Button>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
        <div className="text-sm font-semibold">Session</div>
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-muted-foreground">Sign out of this device</div>
          <Button variant="outline" size="sm" onClick={handleSignOut} className="rounded-full">
            <LogOut className="mr-2 h-4 w-4" /> Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}