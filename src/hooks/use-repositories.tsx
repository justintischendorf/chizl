import { useEffect, useState } from "react";

import {
  getRepositories,
  getStore,
  REPOSITORIES_KEY,
  RepositoryProps,
} from "../lib/repositories";

export default function useRepositories() {
  const [repositories, setRepositories] = useState<RepositoryProps[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let unlisten: (() => void) | undefined;

    async function loadRepositories() {
      try {
        const store = await getStore();
        setRepositories(await getRepositories());

        unlisten = await store.onKeyChange<RepositoryProps[]>(
          REPOSITORIES_KEY,
          (value) => {
            setRepositories(value ?? []);
          },
        );
      } catch (e) {
        setError(String(e));
      } finally {
        setIsLoading(false);
      }
    }
    void loadRepositories();

    return () => unlisten?.();
  }, []);

  return { repositories, error, isLoading };
}
