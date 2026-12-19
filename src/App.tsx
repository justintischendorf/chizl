import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect } from "react";

import "./App.css";
import TitleBar from "./components/title-bar";
import { SidebarProvider } from "./components/ui/sidebar";
import WelcomeScreen from "./features/welcome/welcome-screen";
import WorkspaceScreen from "./features/workspace/workspace-screen";
import useErrorToast from "./hooks/use-error-toast";
import { useRepositories } from "./hooks/use-repositories";

function App() {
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
      <TitleBar />
      <SidebarProvider className="min-h-0 flex-1">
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

export default App;
