import { useQuery } from "@tanstack/react-query";

import { getRepositories } from "../lib/repositories";

export const repositoriesQueryKey = ["repositories"];

export const repositoriesQueryFn = async () => {
  return await getRepositories();
};

export default function useRepositories() {
  return useQuery({
    queryKey: repositoriesQueryKey,
    queryFn: repositoriesQueryFn,
  });
}
