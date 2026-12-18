import { open as openFinder } from "@tauri-apps/plugin-dialog";
import {
  CircleExclamationPoint,
  FolderCode,
  FolderSearch,
  Info,
} from "lucide-react";
import { useState } from "react";

import { repositoriesQueryKey } from "../hooks/use-repositories";
import { queryClient } from "../lib/query-client";
import {
  addRepository,
  isAbsolutePath,
  normalizePath,
  type RepositoryProps,
} from "../lib/repositories";
import {
  GitIgnoreOption,
  initializeNewRepository,
  LicenseOption,
} from "../lib/tauri";
import ToastDialog from "./toast-dialog";
import Button from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "./ui/combobox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import Input from "./ui/input";
import { Label } from "./ui/label";
import Separator from "./ui/separator";
import { TextShimmerWave } from "./ui/text-shimmer-wave";
import { toast } from "./ui/toast";

type Option<T> = { value: T; label: string };

const GITIGNORE_OPTIONS: Option<GitIgnoreOption>[] = [
  { value: "none", label: "None" },
  { value: "node", label: "Node" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "csharp", label: "C#" },
  { value: "c", label: "C" },
  { value: "cpp", label: "C++" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "swift", label: "Swift" },
  { value: "ruby", label: "Ruby" },
];

const LICENSE_OPTIONS: Option<LicenseOption>[] = [
  { value: "none", label: "None" },
  { value: "mit", label: "MIT" },
  { value: "apache", label: "Apache 2.0" },
  { value: "gpl", label: "GPL 3.0" },
];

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
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [path, setPath] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [gitIgnoreOption, setGitIgnoreOption] =
    useState<GitIgnoreOption>("none");
  const [licenseOption, setLicenseOption] = useState<LicenseOption>("none");
  const [isWithReadme, setIsWithReadme] = useState<boolean>(false);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [popupContainer, setPopupContainer] = useState<HTMLDivElement | null>(
    null,
  );
  const errorTitle = "Failed to create new repository";

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setPath("");
      setName("");
      setGitIgnoreOption("none");
      setLicenseOption("none");
      setIsWithReadme(false);
      setIsCreating(false);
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
      (repo) => normalizePath(repo.path) === normalizePath(`${path}/${name}`),
    );

    if (isAlreadyAdded) {
      handleOpenChange(false);
      toast.add({
        type: "error",
        title: "Repository already exists",
      });
      return;
    }

    try {
      setIsCreating(true);
      const createdPath = await initializeNewRepository(
        path,
        name,
        gitIgnoreOption,
        licenseOption,
        isWithReadme,
      );
      await addRepository({ path: createdPath, name });
      await queryClient.invalidateQueries({ queryKey: repositoriesQueryKey });
      handleOpenChange(false);
    } catch (e) {
      handleOpenChange(false);
      const id = toast.add({
        type: "error",
        title: errorTitle,
        actionProps: {
          children: "Details",
          onClick() {
            setErrorDetails(String(e));
            toast.close(id);
          },
        },
      });
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-120 lg:max-w-140">
        <div ref={setPopupContainer} className="absolute" />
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
              value={name}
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
                size={"sm"}
                onClick={handleFilePick}
              >
                <FolderSearch />
              </Button>
            </div>
            {path !== "" && !isAbsolutePath(path) && (
              <div className="flex items-center gap-1">
                <CircleExclamationPoint className="size-3 text-destructive" />
                <span className="text-xs text-destructive">
                  Please enter an absolute path, e.g. /Users/you/projects.
                </span>
              </div>
            )}
            {isAbsolutePath(path) && (
              <div className="flex items-start gap-1 contain-inline-size">
                <Info className="mt-0.5 size-3 shrink-0 text-muted-foreground" />
                <span
                  id="create-path-hint"
                  className="min-w-0 text-xs wrap-anywhere text-muted-foreground"
                >
                  Will be created at{" "}
                  <span className="text-foreground">
                    {name
                      ? `${normalizePath(path)}/${name}`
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
                <Combobox
                  items={GITIGNORE_OPTIONS}
                  value={GITIGNORE_OPTIONS.find(
                    (option) => option.value === gitIgnoreOption,
                  )}
                  onValueChange={(option) =>
                    setGitIgnoreOption(option?.value ?? "none")
                  }
                >
                  <ComboboxInput
                    id="gitignore-template"
                    className="w-full"
                    placeholder="None"
                  />
                  <ComboboxContent container={popupContainer}>
                    <ComboboxEmpty>No template found.</ComboboxEmpty>
                    <ComboboxList>
                      {(option: Option<GitIgnoreOption>) => (
                        <ComboboxItem key={option.value} value={option}>
                          {option.label}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </div>
              <Separator />
              <div className="flex flex-col gap-1">
                <Label htmlFor="license">License</Label>
                <Combobox
                  items={LICENSE_OPTIONS}
                  value={LICENSE_OPTIONS.find(
                    (option) => option.value === licenseOption,
                  )}
                  onValueChange={(option) =>
                    setLicenseOption(option?.value ?? "none")
                  }
                >
                  <ComboboxInput
                    id="license"
                    className="w-full"
                    placeholder="None"
                  />
                  <ComboboxContent container={popupContainer}>
                    <ComboboxEmpty>No license found.</ComboboxEmpty>
                    <ComboboxList>
                      {(option: Option<LicenseOption>) => (
                        <ComboboxItem key={option.value} value={option}>
                          {option.label}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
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
              disabled={isCreating || !isAbsolutePath(path) || name === ""}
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
                </>
              ) : (
                "Create repository"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
      <ToastDialog
        open={errorDetails !== null}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setErrorDetails(null);
        }}
        details={errorDetails ?? ""}
        title={errorTitle}
      />
    </Dialog>
  );
}
