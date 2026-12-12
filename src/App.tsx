import "./App.css";
import { useEffect, useState } from "react";

import TitleBar from "./components/title-bar";
import WelcomeScreen from "./features/welcome/welcome-screen";
import Workspace from "./features/workspace/workspace";
import {
  getRepositories,
  getStore,
  REPOSITORIES_KEY,
} from "./lib/repositories";

function App() {
  const [repositories, setRepositories] = useState<string[]>([]);

  useEffect(() => {
    let unlisten: (() => void) | undefined;

    async function loadRepositories() {
      const store = await getStore();
      setRepositories(await getRepositories());

      unlisten = await store.onKeyChange<string[]>(
        REPOSITORIES_KEY,
        (value) => {
          setRepositories(value ?? []);
        },
      );
    }
    void loadRepositories();

    return () => unlisten?.();
  }, []);

  return (
    <>
      <TitleBar />
      {repositories.length === 0 ? <WelcomeScreen /> : <Workspace />}
    </>
  );
}

export default App;
