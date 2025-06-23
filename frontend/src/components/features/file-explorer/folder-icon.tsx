import { FaFolder, FaFolderOpen } from "react-icons/fa";

interface FolderIconProps {
  isOpen: boolean;
}

export function FolderIcon({ isOpen }: FolderIconProps) {
  return isOpen ? (
    <FaFolderOpen color="D9D3D0" className="icon" size={12} />
  ) : (
    <FaFolder color="D9D3D0" className="icon" size={12} />
  );
}