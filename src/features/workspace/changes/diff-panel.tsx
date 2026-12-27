import {
  CodeBlock,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "../../../components/ui/code-block";
import { useHighlightedCode } from "../../../hooks/use-highlighted-code";
import { DiffLineStatus, FileDiff } from "../../../lib/tauri";

type DiffPanelProps = {
  fileDiff: FileDiff | undefined;
  activeFile: string;
};

const lineStyles: Record<DiffLineStatus, string> = {
  default: "",
  added: "bg-positive-subdued",
  deleted: "bg-destructive-subdued",
  modified: "bg-warning-subdued",
};

export default function DiffPanel({ fileDiff, activeFile }: DiffPanelProps) {
  const lines = useHighlightedCode(
    fileDiff?.content ?? "",
    activeFile.split(".").pop() ?? "",
  );

  return (
    <div className="min-w-0 flex-3 overflow-auto rounded-2xl">
      <CodeBlock className="min-h-full">
        <CodeBlockHeader>
          <CodeBlockTitle>{activeFile}</CodeBlockTitle>
        </CodeBlockHeader>
        <CodeBlockContent lineNumbers>
          {lines.map((line, index) => (
            <CodeBlockLine
              key={index}
              className={lineStyles[fileDiff?.statuses[index] ?? "default"]}
            >
              {line}
            </CodeBlockLine>
          ))}
        </CodeBlockContent>
      </CodeBlock>
    </div>
  );
}
