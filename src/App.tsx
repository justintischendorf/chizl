import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect } from "react";

import "./App.css";
import TitleBar from "./components/title-bar";
import { SidebarProvider } from "./components/ui/sidebar";
import Toast from "./components/ui/toast";
import WelcomeScreen from "./features/welcome/welcome-screen";
import Workspace from "./features/workspace/workspace";
import useRepositories from "./hooks/use-repositories";

function App() {
  const { repositories, isLoading, error } = useRepositories();

  useEffect(() => {
    if (!isLoading) void getCurrentWindow().show();
  }, [isLoading]);

  return (
    <>
      <TitleBar />
      <SidebarProvider className="min-h-0 flex-1">
        {isLoading ? null : repositories.length === 0 ? (
          <WelcomeScreen repositories={repositories} />
        ) : (
          <Workspace repositories={repositories} />
        )}
      </SidebarProvider>
      {error !== null && (
        <Toast variant={"error"} title="Store could not load Repositories">
          {error}
        </Toast>
      )}
    </>
  );
}

export default App;
