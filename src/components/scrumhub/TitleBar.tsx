import { Search, LogOut, Sparkles, Bot } from "lucide-react";

export function TitleBar({
  onPalette,
  userName,
  onLogout,
}: {
  onPalette: () => void;
  userName: string;
  onLogout?: () => void;
}) {
  return (
    <header className="h-8 bg-titlebar border-b border-panel-border flex items-center px-3 select-none">
      <div className="flex items-center gap-2 w-48">
        <div className="w-4 h-4 rounded-sm bg-status-bar flex items-center justify-center text-[9px] font-bold text-white">
          S
        </div>
        <span className="text-[12px] text-foreground">ScrumHub</span>
      </div>
      <div className="flex-1 flex justify-center items-center gap-1.5">
        {/* AI indicator badge */}
        <div className="relative flex-shrink-0">
          <div className="w-5 h-5 rounded-full bg-status-bar/20 flex items-center justify-center ring-1 ring-status-bar/50">
            <Bot size={11} className="text-status-bar" />
          </div>
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-status-bar animate-pulse" />
        </div>
        <button
          onClick={onPalette}
          className="flex items-center gap-2 h-6 w-[420px] max-w-[60%] px-2.5 bg-input border border-panel-border rounded-sm text-[12px] text-muted-foreground hover:border-status-bar/60 hover:bg-input/80 transition-all group"
        >
          <Sparkles size={12} className="text-status-bar group-hover:scale-110 transition-transform" />
          <span className="truncate text-[11px]">
            Preguntale a la IA o ejecuta un comando...
          </span>
          <span className="ml-auto font-mono text-[10px] px-1.5 py-0.5 bg-status-bar/10 text-status-bar rounded-sm border border-status-bar/30 group-hover:bg-status-bar/20 transition-colors">
            Ctrl+Shift+P
          </span>
        </button>
      </div>
      <div className="w-48 flex justify-end items-center gap-2 text-[12px] text-muted-foreground">
        <span className="font-mono">v1.0.0</span>
        <div className="w-6 h-6 rounded-full bg-accent text-accent-foreground text-[10px] font-semibold flex items-center justify-center">
          {userName || "?"}
        </div>
        {onLogout && (
          <button
            onClick={onLogout}
            title="Cerrar sesion"
            className="w-6 h-6 flex items-center justify-center hover:text-foreground"
          >
            <LogOut size={13} />
          </button>
        )}
      </div>
    </header>
  );
}
