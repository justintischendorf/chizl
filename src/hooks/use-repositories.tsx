import { useEffect, useState } from "react";

import {
  getRepositories,
  getStore,
  REPOSITORIES_KEY,
} from "../lib/repositories";

export default function useRepositories() {
  const [repositories, setRepositories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let unlisten: (() => void) | undefined;

    async function loadRepositories() {
      try {
        const store = await getStore();
        setRepositories(await getRepositories());

        unlisten = await store.onKeyChange<string[]>(
          REPOSITORIES_KEY,
          (value) => {
            setRepositories(value ?? []);
          },
        );
      } finally {
        setIsLoading(false);
      }
    }
    void loadRepositories();

    return () => unlisten?.();
  }, []);

  return { repositories, isLoading };
}
