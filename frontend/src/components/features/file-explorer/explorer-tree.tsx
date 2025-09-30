import { useTranslation } from "react-i18next";
import TreeNode from "./tree-node";
import { I18nKey } from "#/i18n/declaration";

interface ExplorerTreeProps {
  files: string[] | null;
  defaultOpen?: boolean;
}

export function ExplorerTree({
  files,
  defaultOpen = false,
}: ExplorerTreeProps) {
  const { t } = useTranslation();
  
  console.log('🔍 EXPLORER_TREE_DEBUG: ExplorerTree rendered with files:', files);
  console.log('🔍 EXPLORER_TREE_DEBUG: files type:', typeof files, 'Is Array:', Array.isArray(files));
  console.log('🔍 EXPLORER_TREE_DEBUG: files length:', files?.length);
  
  if (!files?.length) {
    const message = !files
      ? I18nKey.EXPLORER$LOADING_WORKSPACE_MESSAGE
      : I18nKey.EXPLORER$EMPTY_WORKSPACE_MESSAGE;
    console.log('🔍 EXPLORER_TREE_DEBUG: Showing message:', message);
    return <div className="text-sm text-gray-400 pt-4">{t(message)}</div>;
  }
  
  console.log('🔍 EXPLORER_TREE_DEBUG: Rendering', files.length, 'files');
  return (
    <div className="w-full h-full pt-[4px]">
      {files.map((file) => (
        <TreeNode key={file} path={file} defaultOpen={defaultOpen} />
      ))}
    </div>
  );
}
