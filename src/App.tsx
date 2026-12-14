import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect } from "react";

import "./App.css";
import TitleBar from "./components/title-bar";
import WelcomeScreen from "./features/welcome/welcome-screen";
import Workspace from "./features/workspace/workspace";
import useRepositories from "./hooks/use-repositories";

function App() {
  const { repositories, isLoading } = useRepositories();

  useEffect(() => {
    if (!isLoading) void getCurrentWindow().show();
  }, [isLoading]);

  return (
    <>
      <TitleBar />
      {true ? (
        <WelcomeScreen repositories={repositories} />
      ) : (
        <Workspace repositories={repositories} />
      )}
    </>
  );
}

export default App;

// isLoading ? null : repositories.length === 0
