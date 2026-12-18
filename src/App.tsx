import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect } from "react";

import "./App.css";
import TitleBar from "./components/title-bar";
import { SidebarProvider } from "./components/ui/sidebar";
import Toast from "./components/ui/toast";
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
      {repositoriesError !== null && (
        <Toast variant={"error"} title="Store could not load Repositories">
          {repositoriesError.message}
        </Toast>
      )}
    </>
  );
}

export default App;
