import { Dialog, DialogContent } from "../../components/ui/dialog";
import { RepositoryProps } from "../../lib/repositories";
import CloneRepositoryForm from "./clone-repository-form";

type CloneRepositoryProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  repositories: RepositoryProps[];
};

export default function CloneRepositoryDialog({
  open,
  onOpenChange,
  repositories,
}: CloneRepositoryProps) {
  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="h-90 sm:max-w-120 lg:max-w-140">
        <CloneRepositoryForm
          classname="bg-popover border-none"
          repositories={repositories}
        />
      </DialogContent>
    </Dialog>
  );
}
