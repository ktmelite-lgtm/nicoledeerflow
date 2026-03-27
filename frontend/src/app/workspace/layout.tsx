"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { Toaster } from "sonner";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { signInWithFeishu } from "@/core/auth/feishu";
import { CommandPalette } from "@/components/workspace/command-palette";
import { WorkspaceSidebar } from "@/components/workspace/workspace-sidebar";
import { getLocalSettings, useLocalSettings } from "@/core/settings";
import { env } from "@/env";
import { authClient } from "@/server/better-auth/client";

const queryClient = new QueryClient();

export default function WorkspaceLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const { data: session, isPending } = authClient.useSession();
  const [settings, setSettings] = useLocalSettings();
  const [open, setOpen] = useState(false); // SSR default: open (matches server render)
  const [isRedirecting, setIsRedirecting] = useState(false);

  const shouldEnforceFeishuAuth =
    env.NEXT_PUBLIC_FEISHU_LOGIN_ENABLED === "true" &&
    env.NEXT_PUBLIC_STATIC_WEBSITE_ONLY !== "true";

  useEffect(() => {
    if (!shouldEnforceFeishuAuth || isPending || session || isRedirecting) {
      return;
    }

    setIsRedirecting(true);
    void signInWithFeishu();
  }, [isPending, isRedirecting, session, shouldEnforceFeishuAuth]);

  useLayoutEffect(() => {
    // Runs synchronously before first paint on the client — no visual flash
    setOpen(!getLocalSettings().layout.sidebar_collapsed);
  }, []);
  useEffect(() => {
    setOpen(!settings.layout.sidebar_collapsed);
  }, [settings.layout.sidebar_collapsed]);
  const handleOpenChange = useCallback(
    (open: boolean) => {
      setOpen(open);
      setSettings("layout", { sidebar_collapsed: !open });
    },
    [setSettings],
  );

  if (shouldEnforceFeishuAuth && (isPending || !session || isRedirecting)) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SidebarProvider
        className="h-screen"
        open={open}
        onOpenChange={handleOpenChange}
      >
        <WorkspaceSidebar />
        <SidebarInset className="min-w-0">{children}</SidebarInset>
      </SidebarProvider>
      <CommandPalette />
      <Toaster position="top-center" />
    </QueryClientProvider>
  );
}
