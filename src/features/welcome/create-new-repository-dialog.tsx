import { open as openFinder } from "@tauri-apps/plugin-dialog";
import { FolderCode, FolderSearch, Info } from "lucide-react";
import { useState } from "react";

import { BouncingDots } from "../../components/ui/bouncing-dots";
import Button from "../../components/ui/button";
import { Checkbox } from "../../components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/dialog";
import Input from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "../../components/ui/native-select";
import Separator from "../../components/ui/separator";
import { TextShimmerWave } from "../../components/ui/text-shimmer-wave";
import Toast from "../../components/ui/toast";
import {
  addRepository,
  normalizePath,
  type RepositoryProps,
} from "../../lib/repositories";
import {
  GitIgnoreOption,
  initializeNewRepository,
  LicenseOption,
} from "../../lib/tauri";

type CreateNewRepositoryProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  repositories: RepositoryProps[];
};

export default function CreateNewRepositoryDialog({
  open,
  onOpenChange,
  repositories,
}: CreateNewRepositoryProps) {
  const [path, setPath] = useState<string>("");
  const [repoName, setName] = useState<string>("");
  const [gitIgnoreOption, setGitIgnoreOption] =
    useState<GitIgnoreOption>("none");
  const [licenseOption, setLicenseOption] = useState<LicenseOption>("none");
  const [isWithReadme, setIsWithReadme] = useState<boolean>(false);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isCreatingError, setIsCreatingError] = useState<null | string>(null);
  const [errorKey, setErrorKey] = useState<number>(0);

  function showError(message: string) {
    setIsCreatingError(message);
    setErrorKey((key) => key + 1);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setPath("");
      setName("");
      setGitIgnoreOption("none");
      setLicenseOption("none");
      setIsWithReadme(false);
    }
    onOpenChange(nextOpen);
  }

  async function handleFilePick() {
    const selected = await openFinder({
      directory: true,
      multiple: false,
      title: "Choose where to create the repository",
    });
    if (selected) {
      setPath(String(selected));
    }
  }

  async function handleCreate() {
    const isAlreadyAdded = repositories.some(
      (repo) =>
        normalizePath(repo.repoPath) === normalizePath(`${path}/${repoName}`),
    );
    if (isAlreadyAdded) {
      showError("Repository already exists");
      return;
    }

    setIsCreating(true);
    setIsCreatingError(null);
    try {
      const repoPath = await initializeNewRepository(
        path,
        repoName,
        gitIgnoreOption,
        licenseOption,
        isWithReadme,
      );
      await addRepository({ repoPath, repoName });
      handleOpenChange(false);
    } catch (e) {
      showError(String(e));
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-120 lg:max-w-140">
        <DialogHeader className="flex flex-row gap-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-subdued">
            <FolderCode className="size-5 shrink-0 text-primary-emphasis" />
          </span>
          <div className="flex flex-col gap-1">
            <DialogTitle>Create a new repository</DialogTitle>
            <DialogDescription>
              Chizl runs git init in a new folder and makes the first commit for
              you.
            </DialogDescription>
          </div>
        </DialogHeader>
        <Separator />
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <Label htmlFor="repository-name">Repository Name</Label>
            <Input
              required
              id="repository-name"
              value={repoName}
              onChange={(e) => {
                setName(e.target.value);
              }}
              placeholder="masterpiece"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="create-path">Location</Label>
            <div className="flex gap-1">
              <Input
                required
                id="create-path"
                value={path}
                onChange={(e) => {
                  setPath(e.target.value);
                }}
                placeholder="/path/to/projects"
                className="flex-10"
                aria-describedby="create-path-hint"
              />
              <Button
                type="button"
                aria-label="Choose folder"
                title="Choose folder"
                variant={"outline"}
                onClick={handleFilePick}
              >
                <FolderSearch />
              </Button>
            </div>
            {path !== "" && (
              <div className="flex items-start gap-1 contain-inline-size">
                <Info className="mt-0.5 size-3 shrink-0 text-muted-foreground" />
                <span
                  id="create-path-hint"
                  className="min-w-0 text-xs wrap-anywhere text-muted-foreground"
                >
                  Will be created at{" "}
                  <span className="text-foreground">
                    {repoName
                      ? `${normalizePath(path)}/${repoName}`
                      : normalizePath(path)}
                  </span>
                  .
                </span>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-1">
            <Label id="initialize-with">Initialize with</Label>
            <div
              role="group"
              aria-labelledby="initialize-with"
              className="flex flex-col gap-3 rounded-xl border border-border bg-muted p-5"
            >
              <div className="flex gap-2">
                <Checkbox
                  id="with-readme"
                  checked={isWithReadme}
                  onCheckedChange={(checked) => setIsWithReadme(checked)}
                />
                <Label htmlFor="with-readme">Initialize with a README</Label>
              </div>
              <Separator />
              <div className="flex flex-col gap-1">
                <Label htmlFor="gitignore-template">.gitignore template</Label>
                <NativeSelect
                  id="gitignore-template"
                  className="w-full"
                  value={gitIgnoreOption}
                  onChange={(e) =>
                    setGitIgnoreOption(e.target.value as GitIgnoreOption)
                  }
                >
                  <NativeSelectOption value="none">None</NativeSelectOption>
                  <NativeSelectOption value="node">Node</NativeSelectOption>
                  <NativeSelectOption value="python">Python</NativeSelectOption>
                  <NativeSelectOption value="java">Java</NativeSelectOption>
                  <NativeSelectOption value="csharp">C#</NativeSelectOption>
                  <NativeSelectOption value="c">C</NativeSelectOption>
                  <NativeSelectOption value="cpp">C++</NativeSelectOption>
                  <NativeSelectOption value="go">Go</NativeSelectOption>
                  <NativeSelectOption value="rust">Rust</NativeSelectOption>
                  <NativeSelectOption value="swift">Swift</NativeSelectOption>
                  <NativeSelectOption value="ruby">Ruby</NativeSelectOption>
                </NativeSelect>
              </div>
              <Separator />
              <div className="flex flex-col gap-1">
                <Label htmlFor="license">License</Label>
                <NativeSelect
                  id="license"
                  className="w-full"
                  value={licenseOption}
                  onChange={(e) =>
                    setLicenseOption(e.target.value as LicenseOption)
                  }
                >
                  <NativeSelectOption value="none">None</NativeSelectOption>
                  <NativeSelectOption value="mit">MIT</NativeSelectOption>
                  <NativeSelectOption value="apache">
                    Apache 2.0
                  </NativeSelectOption>
                  <NativeSelectOption value="gpl">GPL 3.0</NativeSelectOption>
                </NativeSelect>
              </div>
            </div>
          </div>
          <Separator />
          <div className="flex w-full justify-end gap-2">
            <Button
              type="button"
              aria-label="Cancel"
              title="Cancel"
              variant={"outline"}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              aria-label="Create repository"
              title="Create repository"
              disabled={isCreating || path === "" || repoName === ""}
              aria-busy={isCreating}
              onClick={handleCreate}
              className={
                isCreating ? "disabled:opacity-100" : "text-foreground"
              }
            >
              {isCreating ? (
                <>
                  <TextShimmerWave className="text-foreground" duration={1.4}>
                    Creating
                  </TextShimmerWave>
                  <BouncingDots className="w-6" />
                </>
              ) : (
                "Create repository"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
      {isCreatingError !== null && (
        <Toast
          key={errorKey}
          variant={"error"}
          title="Creating repository failed"
        >
          {isCreatingError}
        </Toast>
      )}
    </Dialog>
  );
}
