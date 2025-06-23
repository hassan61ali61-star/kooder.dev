import React from "react";
import { useSelector } from "react-redux";

import { useFiles } from "#/context/files";
import { cn } from "#/utils/utils";
import { useListFiles } from "#/hooks/query/use-list-files";
import { useListFile } from "#/hooks/query/use-list-file";
import { Filename } from "./filename";
import { RootState } from "#/store";

interface TreeNodeProps {
  path: string;
  defaultOpen?: boolean;
}

function TreeNode({ path, defaultOpen = false }: TreeNodeProps) {
  const { setFileContent, setSelectedPath, files, selectedPath } = useFiles();
  const [isOpen, setIsOpen] = React.useState(defaultOpen);
  const { curAgentState } = useSelector((state: RootState) => state.agent);

  const isDirectory = path.endsWith("/");

  const { data: paths } = useListFiles({
    path,
    enabled: isDirectory && isOpen,
  });

  const { data: fileContent, refetch } = useListFile({ path });

  React.useEffect(() => {
    if (fileContent) {
      if (fileContent !== files[path]) {
        setFileContent(path, fileContent);
      }
    }
  }, [fileContent, path]);

  React.useEffect(() => {
    if (selectedPath === path && !isDirectory) {
      refetch();
    }
  }, [curAgentState, selectedPath, path, isDirectory]);

  const fileParts = path.split("/");
  const filename =
    fileParts[fileParts.length - 1] || fileParts[fileParts.length - 2];

  const handleClick = async () => {
    if (isDirectory) setIsOpen((prev) => !prev);
    else {
      setSelectedPath(path);
      await refetch();
    }
  };

  const isSelected = path === selectedPath;

  return (
    <div className="text-xs text-white"> {/* Changed from text-gray-400 to text-white */}
      <button
        type={isDirectory ? "button" : "submit"}
        name="file"
        value={path}
        onClick={handleClick}
        className={cn(
          "flex items-center justify-between w-full text-left hover:bg-white/5 rounded-[3px] transition-colors py-0.5", // More subtle hover
          isSelected && !isDirectory && "bg-blue-600/30 text-white" // More subtle selection
        )}
      >
        <div className={cn(
          "cursor-pointer text-nowrap rounded-[3px] px-1 py-0.5 flex items-center gap-1.5 w-full",
          isSelected && !isDirectory && "bg-blue-600/30 text-white",
          "hover:text-white"
        )}>
          <Filename
            name={filename}
            type={isDirectory ? "folder" : "file"}
            isOpen={isOpen}
          />
        </div>
      </button>

      {isOpen && paths && (
        <div className="ml-3 border-l border-gray-600/20 pl-1.5"> {/* More subtle border */}
          {paths.map((child, index) => (
            <TreeNode key={index} path={child} />
          ))}
        </div>
      )}
    </div>
  );
}

export default React.memo(TreeNode);