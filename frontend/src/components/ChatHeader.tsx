import { HeartPulse, Moon, RotateCcw, Sun, X } from "lucide-react";

interface ChatHeaderProps {
  clinicName: string;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onClear: () => void;
  onClose: () => void;
}

export function ChatHeader({ clinicName, theme, onToggleTheme, onClear, onClose }: ChatHeaderProps) {
  return (
    <div className="flex items-center justify-between bg-clinic-navy px-4 py-3 text-white">
      <div className="flex items-center gap-3">
        <div className="relative grid h-10 w-10 place-items-center rounded-full bg-white/10">
          <HeartPulse size={20} />
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-clinic-navy bg-emerald-400" />
        </div>
        <div>
          <p className="text-sm font-semibold">{clinicName}</p>
          <p className="text-xs text-teal-100">AI Clinic Receptionist • Online</p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={onToggleTheme}
          className="rounded-full p-2 hover:bg-white/10"
          aria-label="Toggle theme"
          title="Toggle theme"
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button
          type="button"
          onClick={onClear}
          className="rounded-full p-2 hover:bg-white/10"
          aria-label="Clear conversation"
          title="Clear conversation"
        >
          <RotateCcw size={16} />
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-2 hover:bg-white/10"
          aria-label="Close chat"
          title="Close"
        >
          <X size={17} />
        </button>
      </div>
    </div>
  );
}
