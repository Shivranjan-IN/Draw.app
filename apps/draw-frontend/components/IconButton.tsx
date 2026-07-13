import { LucideIcon } from "lucide-react";

interface IconButtonProps {
  icon: LucideIcon;
  active?: boolean;
  onClick?: () => void;
  title?: string;
}

export function IconButton({ icon: Icon, active, onClick, title }: IconButtonProps) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-2.5 rounded-xl transition-all flex items-center justify-center
                  ${active
          ? "bg-blue-600 shadow-lg shadow-blue-600/30 scale-105"
          : "hover:bg-neutral-700 text-neutral-300 hover:text-white"
        }`}
    >
      <Icon size={20} />
    </button>
  );
}
