import { useState, useEffect, useRef } from "react";
import { Terminal, X, ChevronUp, Circle, AlertTriangle, CheckCircle2, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LogEntry } from "@/utils/logger";

const SOURCE_COLORS: Record<string, string> = {
  kanban: "text-purple-400",
  ai: "text-status-bar",
  auth: "text-priority-med",
  system: "text-status-done",
  http: "text-muted-foreground",
};

const TYPE_ICONS: Record<string, React.ElementType> = {
  error: AlertTriangle,
  warning: AlertTriangle,
  success: CheckCircle2,
  info: Info,
};

const TYPE_COLORS: Record<string, string> = {
  error: "text-priority-high",
  warning: "text-priority-med",
  success: "text-status-done",
  info: "text-muted-foreground",
};

export default function TerminalPanel() {
  const [open, setOpen] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: "init",
      timestamp: new Date(),
      message: "SCRUMHUB v1.0.0 Neural Core connected.",
      source: "system",
      type: "success",
    },
  ]);
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleLog = (e: Event) => {
      const detail = (e as CustomEvent<LogEntry>).detail;
      setLogs((prev) => [...prev, detail]);
    };
    window.addEventListener("scrumhub:log" as any, handleLog);
    return () => window.removeEventListener("scrumhub:log" as any, handleLog);
  }, []);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  if (!open) {
    return (
      <div className="h-7 bg-titlebar border-t border-panel-border flex items-center px-3 select-none">
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
        >
          <Terminal size={12} />
          <span>Terminal</span>
          <span className="font-mono text-[10px] bg-sidebar-bg px-1 rounded">
            {logs.length}
          </span>
        </button>
        <div className="flex-1" />
        <span className="text-[10px] text-muted-foreground/50 font-mono">
          {logs[logs.length - 1]?.message.slice(0, 60) || "idle"}
        </span>
      </div>
    );
  }

  return (
    <div className="h-48 bg-editor border-t border-panel-border flex flex-col">
      <div className="h-7 bg-titlebar border-b border-panel-border flex items-center px-2 gap-2 select-none">
        <button
          onClick={() => setOpen(false)}
          className="flex items-center gap-1.5 text-[11px] text-muted-foreground hover:text-foreground"
        >
          <ChevronUp size={12} />
        </button>
        <span className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
          Terminal
        </span>
        <span className="font-mono text-[10px] bg-sidebar-bg px-1.5 rounded text-muted-foreground">
          {logs.length}
        </span>
        <div className="flex-1" />
        <button
          onClick={() => setLogs([])}
          className="text-[10px] text-muted-foreground hover:text-foreground px-1"
        >
          clear
        </button>
        <button
          onClick={() => setOpen(false)}
          className="w-5 h-5 flex items-center justify-center rounded-sm hover:bg-list-hover text-muted-foreground"
        >
          <X size={12} />
        </button>
      </div>
      <div
        ref={terminalRef}
        className="flex-1 overflow-auto font-mono text-[11px] leading-relaxed p-2 space-y-px"
      >
        {logs.map((log) => {
          const time = new Date(log.timestamp).toLocaleTimeString("es-ES", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          });
          const Icon = TYPE_ICONS[log.type] || Circle;
          return (
            <div
              key={log.id}
              className="flex items-start gap-2 hover:bg-list-hover/50 px-1 rounded-sm"
            >
              <span className="text-[10px] text-muted-foreground/60 shrink-0 w-[68px] select-none">
                [{time}]
              </span>
              <span
                className={cn(
                  "text-[10px] font-semibold shrink-0 w-[52px] capitalize select-none",
                  SOURCE_COLORS[log.source] || "text-muted-foreground"
                )}
              >
                {log.source}
              </span>
              <Icon
                size={11}
                className={cn("shrink-0 mt-0.5", TYPE_COLORS[log.type])}
              />
              <span
                className={cn(
                  "truncate",
                  log.type === "error" && "text-priority-high",
                  log.type === "warning" && "text-priority-med",
                  log.type === "success" && "text-status-done"
                )}
              >
                {log.message}
              </span>
            </div>
          );
        })}
        {logs.length > 0 && (
          <div className="flex items-center gap-2 px-1 opacity-70">
            <span className="text-[10px] text-muted-foreground/60">[{new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}]</span>
            <span className="text-[10px] text-status-done font-semibold">user</span>
            <span className="text-[10px] text-foreground/80">@scrumhub:~$</span>
            <span className="w-2 h-4 bg-foreground/60 animate-pulse" />
          </div>
        )}
      </div>
    </div>
  );
}
