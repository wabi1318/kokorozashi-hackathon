import { useEffect, useState } from "react";
import { runDemoAgent } from "@/src/agent/runAgent";
import type { AgentRun } from "@/src/domain/types";
import { Dashboard } from "@/src/ui/Dashboard";
import { PrivacyPage } from "@/src/ui/PrivacyPage";

const currentPath = (): string => window.location.pathname;

export function App() {
  const [agentRun, setAgentRun] = useState<AgentRun | undefined>();
  const [path, setPath] = useState(currentPath);

  useEffect(() => {
    void runDemoAgent().then(setAgentRun);
  }, []);

  useEffect(() => {
    const handleNavigation = () => setPath(currentPath());

    window.addEventListener("popstate", handleNavigation);
    return () => window.removeEventListener("popstate", handleNavigation);
  }, []);

  if (path === "/privacy") {
    return <PrivacyPage />;
  }

  if (!agentRun) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f7f4] text-zinc-700">
        <p className="text-sm font-medium">Loading DeskLoop Agent...</p>
      </main>
    );
  }

  return <Dashboard agentRun={agentRun} />;
}
