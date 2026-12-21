import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect } from "react";

import "./App.css";
import { SidebarProvider } from "./components/ui/sidebar";
import WelcomeScreen from "./features/welcome/welcome-screen";
import WorkspaceScreen from "./features/workspace/workspace-screen";
import useErrorToast from "./hooks/use-error-toast";
import useRepositories from "./hooks/use-repositories";

export default function App() {
  const { showError, errorDialog } = useErrorToast();

  const {
    data: repositories = [],
    isLoading: isRepositoriesLoading,
    error: repositoriesError,
  } = useRepositories();

  useEffect(() => {
    if (!isRepositoriesLoading) void getCurrentWindow().show();
  }, [isRepositoriesLoading]);

  useEffect(() => {
    if (!repositoriesError) return;
    showError("Could not load repositories", repositoriesError);
  }, [repositoriesError, showError]);

  return (
    <>
      <SidebarProvider className="h-screen min-h-0 w-screen flex-1">
        {isRepositoriesLoading ? null : repositories.length === 0 ? (
          <WelcomeScreen repositories={repositories} />
        ) : (
          <WorkspaceScreen repositories={repositories} />
        )}
      </SidebarProvider>
      {errorDialog}
    </>
  );
}
