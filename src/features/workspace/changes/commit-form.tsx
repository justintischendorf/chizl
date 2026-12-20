import { ArrowRight } from "lucide-react";
import { useState } from "react";

import { BouncingDots } from "../../../components/ui/bouncing-dots";
import Button from "../../../components/ui/button";
import Input from "../../../components/ui/input";
import { Textarea } from "../../../components/ui/textarea";
import useErrorToast from "../../../hooks/use-error-toast";
import { refreshBranches } from "../../../lib/refresh-branches";
import { RepositoryProps } from "../../../lib/repositories";
import { Branch, ChangedFile, commitChanges } from "../../../lib/tauri";

type CommitFormProps = {
  selectedRepository: RepositoryProps;
  currentBranch: Branch | null | undefined;
  toBeCommitted: ChangedFile[];
};

export default function CommitForm({
  selectedRepository,
  currentBranch,
  toBeCommitted,
}: CommitFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isCommitting, setIsCommitting] = useState<boolean>(false);

  const { showError, errorDialog } = useErrorToast();

  function resetStates() {
    setTitle("");
    setDescription("");
  }

  async function handleCommit() {
    setIsCommitting(true);
    try {
      await commitChanges(
        selectedRepository.path,
        toBeCommitted,
        title,
        description,
      );
      await refreshBranches(selectedRepository.path);
      resetStates();
    } catch (e) {
      showError("Failed to commit changes", e);
    } finally {
      setIsCommitting(false);
    }
  }

  return (
    <div className="flex h-1/4 shrink-0 flex-col overflow-hidden rounded-xl border border-border bg-background/30 backdrop-blur-[10px] backdrop-brightness-115 backdrop-saturate-130">
      <Input
        required
        id="commit-title"
        aria-label="Commit summary"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Summary (required)"
        className="rounded-none border-0 bg-transparent text-xs focus-visible:ring-0 md:text-xs"
      />
      <Textarea
        id="commit-description"
        aria-label="Commit description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description"
        className="field-sizing-fixed flex-1 border-0 bg-transparent text-xs focus-visible:ring-0 md:text-xs dark:bg-transparent"
      />
      <div className="flex min-h-0 items-center justify-between gap-2 px-2 py-2">
        <span className="flex min-w-0 items-center gap-1 text-xxs text-muted-foreground">
          <span className="shrink-0 whitespace-nowrap">
            {toBeCommitted?.length} files
          </span>
          <ArrowRight className="size-3 shrink-0" />
          <span className="min-w-0 truncate">{currentBranch?.name}</span>
        </span>
        <Button
          type="button"
          title="Commit changes"
          aria-label="Commit changes"
          size="xs"
          disabled={
            title.trim() === "" || toBeCommitted.length === 0 || isCommitting
          }
          aria-busy={isCommitting}
          className={isCommitting ? "disabled:opacity-100" : undefined}
          onClick={(e) => {
            e.preventDefault();
            handleCommit();
          }}
        >
          {isCommitting ? (
            <BouncingDots className="w-6" />
          ) : (
            <span>Commit</span>
          )}
        </Button>
      </div>
      {errorDialog}
    </div>
  );
}
