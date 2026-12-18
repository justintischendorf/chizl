import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect } from "react";

import "./App.css";
import TitleBar from "./components/title-bar";
import { SidebarProvider } from "./components/ui/sidebar";
import { toast } from "./components/ui/toast";
import WelcomeScreen from "./features/welcome/welcome-screen";
import Workspace from "./features/workspace/workspace";
import { useRepositories } from "./hooks/use-repositories";

function App() {
  const {
    data: repositoriesData = [],
    isLoading: isRepositoriesLoading,
    error: repositoriesError,
  } = useRepositories();

  useEffect(() => {
    if (!isRepositoriesLoading) void getCurrentWindow().show();
  }, [isRepositoriesLoading]);

  useEffect(() => {
    if (!repositoriesError) return;
    toast.add({
      type: "error",
      title: "Could not load repositories",
      description: repositoriesError.message,
    });
  }, [repositoriesError]);

  return (
    <>
      <TitleBar />
      <SidebarProvider className="min-h-0 flex-1">
        {isRepositoriesLoading ? null : repositoriesData.length === 0 ? (
          <WelcomeScreen repositories={repositoriesData} />
        ) : (
          <Workspace repositories={repositoriesData} />
        )}
      </SidebarProvider>
    </>
  );
}

export default App;
