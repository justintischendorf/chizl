import { FolderCode, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";

import logo from "../../assets/app-icon.svg";
import Button from "../../components/ui/button";
import Separator from "../../components/ui/separator";
import { WanderingEyes } from "../../components/ui/wandering-eyes";
import { RepositoryProps } from "../../lib/repositories";
import AddExistingRepositoryDialog from "./add-existing-repository-dialog";
import CloneRepositoryForm from "./clone-repository-form";
import CreateNewRepositoryDialog from "./create-new-repository-dialog";

type WelcomeScreenProps = {
  repositories: RepositoryProps[];
};

export default function WelcomeScreen({ repositories }: WelcomeScreenProps) {
  const [isCreateNewRepositoryOpen, setIsCreateNewRepositoryOpen] =
    useState(false);
  const [isAddExistingRepositoryOpen, setIsAddExistingRepositoryOpen] =
    useState(false);

  return (
    <main className="relative flex min-h-[calc(100vh-3.25rem)] items-center justify-center overflow-hidden p-10 lg:p-20">
      <img
        src={logo}
        alt="Logo"
        className="absolute top-1/2 -left-37.5 w-100 -translate-y-1/2 mask-r-from-40% mask-r-to-95% opacity-15 lg:w-150"
      />
      <div className="relative flex flex-row">
        <div className="relative flex-2 pr-5">
          <h1 className="flex flex-col text-4xl font-bold">
            <span className="flex items-center gap-3 text-foreground">
              Let's carve out
              <WanderingEyes className="h-[1.1em] [--duration:16s]" />
            </span>
            <span className="text-primary-emphasis">
              your first repository.
            </span>
          </h1>
          <p className="mt-5 text-muted-foreground">
            Chizl doesn't know any repositories yet. Clone one, start something
            new, or point it at a folder that's already under Git.
          </p>
          <div className="mt-10 flex flex-col items-baseline gap-2">
            <p className="text-sm text-muted-foreground">Start locally</p>
            <div className="rounded-xl border border-border bg-muted">
              <Separator></Separator>
              <Button
                type="button"
                aria-label="Create repository"
                title="Create repository"
                variant={"ghost"}
                onClick={(e) => {
                  e.preventDefault();
                  setIsCreateNewRepositoryOpen(true);
                }}
                className="group flex h-15 w-120 flex-row items-center justify-between gap-0 hover:bg-foreground/5"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary-subdued p-2">
                    <Plus className="size-4 text-primary-emphasis" />
                  </div>
                  <div className="flex flex-col items-start gap-0.5">
                    <p className="text-sm text-foreground">
                      Create a new repository
                    </p>
                    <span className="text-xs text-muted-foreground">
                      Start fresh with a README, .gitignore, and license
                    </span>
                  </div>
                </div>
                <ChevronRight className="-translate-x-2 transition-all duration-150 ease-in-out group-hover:translate-x-0" />
              </Button>
              <CreateNewRepositoryDialog
                open={isCreateNewRepositoryOpen}
                onOpenChange={setIsCreateNewRepositoryOpen}
                repositories={repositories}
              />
              <Button
                type="button"
                aria-label="Open add existing repository dialog"
                title="Open add existing repository dialog"
                variant={"ghost"}
                onClick={(e) => {
                  e.preventDefault();
                  setIsAddExistingRepositoryOpen(true);
                }}
                className="group flex h-15 w-120 flex-row items-center justify-between gap-0 hover:bg-foreground/5"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-primary-subdued p-2">
                    <FolderCode className="size-4 text-primary-emphasis" />
                  </div>
                  <div className="flex flex-col items-start gap-0.5">
                    <p className="text-sm text-foreground">
                      Add an existing repository
                    </p>
                    <span className="text-xs text-muted-foreground">
                      Pick a folder that already uses Git
                    </span>
                  </div>
                </div>
                <ChevronRight className="-translate-x-2 transition-all duration-150 ease-in-out group-hover:translate-x-0" />
              </Button>
              <AddExistingRepositoryDialog
                open={isAddExistingRepositoryOpen}
                onOpenChange={setIsAddExistingRepositoryOpen}
                repositories={repositories}
              />
            </div>
          </div>
        </div>
        <CloneRepositoryForm repositories={repositories} />
      </div>
    </main>
  );
}
