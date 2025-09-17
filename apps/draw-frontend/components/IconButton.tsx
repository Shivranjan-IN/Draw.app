import { LucideIcon } from "lucide-react";

interface IconButtonProps {
  icon: LucideIcon;
  active?: boolean;
  onClick?: () => void;
}

export function IconButton({ icon: Icon, active, onClick }: IconButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`p-3 rounded-lg transition flex items-center justify-center
                  ${active ? "bg-blue-600" : "hover:bg-neutral-700"}`}
    >
      <Icon size={20} />
    </button>
  );
}
