import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../../components/ui/tabs";
import { RepositoryProps } from "../../../lib/repositories";
import CommitForm from "./commit-form";

type ChangesPanelProps = {
  selectedRepository: RepositoryProps;
};

export default function ChangesPanel({
  selectedRepository,
}: ChangesPanelProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col justify-between p-2">
      <Tabs defaultValue="overview">
        <TabsList variant="line">
          <TabsTrigger value="changes">Changes</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>
        <TabsContent value="changes">Changes</TabsContent>
        <TabsContent value="history">History</TabsContent>
      </Tabs>
      <CommitForm selectedRepository={selectedRepository} />
    </div>
  );
}
