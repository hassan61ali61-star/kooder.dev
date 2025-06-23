import { FaFile } from "react-icons/fa";
import { getExtension } from "#/utils/utils";
import { EXTENSION_ICON_MAP } from "../../extension-icon-map.constant";
import React from "react";

interface FileIconProps {
  filename: string;
}

export function FileIcon({ filename }: FileIconProps) {
  const extension = getExtension(filename);
  const iconElement = EXTENSION_ICON_MAP[extension];
  
  if (React.isValidElement(iconElement)) {
    // Clone the existing element with smaller size if possible
    return React.cloneElement(iconElement as React.ReactElement<any>, { 
      size: 12,
      width: 12,
      height: 12,
      style: { fontSize: '12px', width: '12px', height: '12px' }
    });
  }
  
  return <FaFile size={12} />;
}