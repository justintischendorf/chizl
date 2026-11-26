import { invoke } from "@tauri-apps/api/core";
import { useEffect, useState } from "react";

import "./App.css";

function App() {
  const [greeting, setGreeting] = useState<string | null>(null);

  useEffect(() => {
    invoke<string>("greet", { name: "Karl" }).then(setGreeting);
  }, []);

  return (
    <main>
      <p className="text-xl text-fg">{greeting ?? "Loading..."}</p>
    </main>
  );
}

export default App;
