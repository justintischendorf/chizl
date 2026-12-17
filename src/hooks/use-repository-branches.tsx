import { useEffect, useState } from "react";

import {
  Branch,
  getRepositoryBranches,
  switchCurrentBranch,
} from "../lib/tauri";

export default function useRepositoryBranches(path: string) {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSwitching, setIsSwitching] = useState<boolean>(false);

  useEffect(() => {
    async function loadBranches() {
      setIsLoading(true);
      setError(null);
      try {
        setBranches(await getRepositoryBranches(path));
      } catch (e) {
        setBranches([]);
        setError(String(e));
      } finally {
        setIsLoading(false);
      }
    }
    void loadBranches();
  }, [path]);

  const current = branches.find((b) => b.isCurrent);

  async function switchBranch(branch: Branch) {
    setIsSwitching(true);
    setError(null);
    try {
      await switchCurrentBranch(path, branch);
    } catch (e) {
      setError(String(e));
    }
    try {
      setBranches(await getRepositoryBranches(path));
    } catch (e) {
      setError(String(e));
    } finally {
      setIsSwitching(false);
    }
  }

  return { branches, current, error, isLoading, isSwitching, switchBranch };
}
