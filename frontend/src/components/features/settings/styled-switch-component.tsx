import { cn } from "#/utils/utils";

interface StyledSwitchComponentProps {
  isToggled: boolean;
}

export function StyledSwitchComponent({
  isToggled,
}: StyledSwitchComponentProps) {
  return (
    <div
      className={cn(
        "w-12 h-6 rounded-xl flex items-center p-1 cursor-pointer transition-all duration-200",
        isToggled && "justify-end bg-blue-600",
        !isToggled &&
          "justify-start bg-neutral-700 border border-neutral-600",
      )}
    >
      <div
        className={cn(
          "w-4 h-4 rounded-xl transition-all duration-200 bg-white",
        )}
      />
    </div>
  );
}