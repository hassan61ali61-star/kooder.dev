import { FolderIcon } from "./folder-icon";
import { FileIcon } from "./file-icon";

interface FilenameProps {
  name: string;
  type: "folder" | "file";
  isOpen: boolean;
}

export function Filename({ name, type, isOpen }: FilenameProps) {
  return (
    <div className="cursor-pointer text-nowrap rounded-[3px] nowrap flex items-center gap-1.5 aria-selected:bg-neutral-600 aria-selected:text-white hover:text-white">
      <div className="flex-shrink-0">
        {type === "folder" && <FolderIcon isOpen={isOpen} />}
        {type === "file" && <FileIcon filename={name} />}
      </div>
      <div className="flex-grow text-xs truncate">{name}</div>
    </div>
  );
}