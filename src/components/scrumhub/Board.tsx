import { useState } from "react";
import { MoreHorizontal, Plus, ArrowLeft, FolderKanban, Sparkles, Loader2, Layers, MessageSquare, UserPlus, MousePointerClick } from "lucide-react";
import type { Ticket, TicketStatus } from "./data";
import { cn } from "@/lib/utils";
import { systemLog } from "@/utils/logger";

interface Props {
  tickets: Ticket[];
  onOpen: (t: Ticket) => void;
  onMove: (id: string, status: TicketStatus) => void;
  onCreateTask: (initialStatus: TicketStatus) => void;
  onSuggestTasks?: () => Promise<void>;
  projectName?: string;
  onBackToAll?: () => void;
}

const COLUMNS: { id: TicketStatus; label: string }[] = [
  { id: "todo", label: "Por hacer" },
  { id: "in-progress", label: "En progreso" },
  { id: "review", label: "En revision" },
  { id: "done", label: "Hecho" },
];

const PRIORITY_DOT = {
  high: "bg-priority-high",
  medium: "bg-priority-med",
  low: "bg-priority-low",
} as const;

function WelcomeScreen() {
  return (
    <div className="h-full flex items-center justify-center bg-editor select-none">
      <div className="text-center max-w-xl px-8">
        {/* Logo */}
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <div className="w-20 h-20 rounded-2xl bg-status-bar/10 border border-status-bar/30 flex items-center justify-center">
              <Layers size={36} className="text-status-bar" />
            </div>
            <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-status-bar flex items-center justify-center">
              <Sparkles size={12} className="text-white" />
            </div>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-xl font-semibold text-foreground mb-3">
          Bienvenido a ScrumHub
        </h2>
        <p className="text-[13px] text-muted-foreground leading-relaxed mb-10 max-w-sm mx-auto">
          Gestiona tus proyectos agiles con tableros Kanban, asistente de IA y seguimiento en tiempo real.
        </p>

        {/* Quick actions */}
        <div className="grid grid-cols-1 gap-2 max-w-sm mx-auto">
          <div className="flex items-center gap-3 px-4 py-3 bg-sidebar-bg border border-panel-border rounded-sm text-left">
            <MousePointerClick size={16} className="text-status-bar shrink-0" />
            <div>
              <p className="text-[13px] text-foreground">Selecciona un proyecto</p>
              <p className="text-[11px] text-muted-foreground">
                Haz clic en un proyecto del EXPLORADOR para ver su tablero
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-4 py-3 bg-sidebar-bg border border-panel-border rounded-sm text-left">
            <MessageSquare size={16} className="text-status-bar shrink-0" />
            <div>
              <p className="text-[13px] text-foreground">Usa el asistente IA</p>
              <p className="text-[11px] text-muted-foreground">
                Presiona <kbd className="font-mono text-[10px] px-1 py-0.5 bg-editor border border-panel-border rounded-sm">Ctrl+Shift+P</kbd> para comandos de IA
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 px-4 py-3 bg-sidebar-bg border border-panel-border rounded-sm text-left">
            <UserPlus size={16} className="text-status-bar shrink-0" />
            <div>
              <p className="text-[13px] text-foreground">Invita a tu equipo</p>
              <p className="text-[11px] text-muted-foreground">
                Agrega miembros desde la vista de Permisos del equipo
              </p>
            </div>
          </div>
        </div>

        {/* Tip */}
        <p className="mt-8 text-[11px] text-muted-foreground/60 font-mono">
          Tip: Crea tu primer proyecto desde el boton <span className="text-status-bar">+ Nuevo proyecto</span> en el EXPLORADOR
        </p>
      </div>
    </div>
  );
}

export function Board({ tickets, onOpen, onMove, onCreateTask, onSuggestTasks, projectName, onBackToAll }: Props) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<TicketStatus | null>(null);
  const [suggesting, setSuggesting] = useState(false);

  async function handleSuggest() {
    if (!onSuggestTasks) return;
    setSuggesting(true);
    systemLog("AI Neural Core generating tasks...", "ai", "info");
    try {
      await onSuggestTasks();
    } finally {
      setSuggesting(false);
    }
  }

  // Show welcome screen when no project is selected
  if (!projectName) {
    return <WelcomeScreen />;
  }

  return (
    <div className="h-full overflow-auto bg-editor p-6">
      <div className="mb-6 flex items-baseline justify-between">
        <div className="flex items-baseline gap-3">
          {onBackToAll && (
            <button
              onClick={onBackToAll}
              className="flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground transition-colors mr-1"
              title="Volver a todos los proyectos"
            >
              <ArrowLeft size={14} />
            </button>
          )}
          {projectName ? (
            <h1 className="text-xl font-semibold text-foreground flex items-center gap-2">
              <FolderKanban size={18} className="text-status-bar" />
              {projectName}
            </h1>
          ) : (
            <h1 className="text-xl font-semibold text-foreground">Tablero</h1>
          )}
          <span className="font-mono text-xs text-muted-foreground">
            {tickets.length} tickets · branch <span className="text-status-bar">main</span>
          </span>
        </div>
        {projectName && (
          <div className="flex items-center gap-2">
            {onSuggestTasks && (
              <button
                onClick={handleSuggest}
                disabled={suggesting}
                className="flex items-center gap-1.5 px-3 h-7 border border-status-bar/40 text-status-bar rounded-sm text-[12px] font-medium hover:bg-status-bar/10 disabled:opacity-50 transition-all"
              >
                {suggesting ? (
                  <>
                    <Loader2 size={12} className="animate-spin" /> Generando...
                  </>
                ) : (
                  <>
                    <Sparkles size={12} /> Sugerir tareas IA
                  </>
                )}
              </button>
            )}
            <button
              onClick={() => onCreateTask("todo")}
              className="flex items-center gap-1.5 px-3 h-7 bg-status-bar text-status-bar-fg rounded-sm text-[12px] font-medium hover:opacity-90 transition-opacity"
            >
              <Plus size={13} /> Nueva tarea
            </button>
          </div>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const items = tickets.filter((t) => t.status === col.id);
          const isOver = overCol === col.id;
          return (
            <div
              key={col.id}
              onDragOver={(e) => {
                e.preventDefault();
                if (overCol !== col.id) setOverCol(col.id);
              }}
              onDragLeave={() => setOverCol((c) => (c === col.id ? null : c))}
              onDrop={(e) => {
                e.preventDefault();
                if (dragId) onMove(dragId, col.id);
                setDragId(null);
                setOverCol(null);
              }}
              className={cn(
                "bg-sidebar-bg border rounded-sm flex flex-col min-h-[200px] transition-colors",
                isOver ? "border-status-bar" : "border-panel-border"
              )}
            >
              <div className="flex items-center justify-between px-3 h-9 border-b border-panel-border">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
                    {col.label}
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground bg-editor px-1.5 rounded">
                    {items.length}
                  </span>
                </div>
                <button
                  onClick={() => onCreateTask(col.id)}
                  className="text-muted-foreground hover:text-foreground hover:bg-list-hover rounded-sm w-5 h-5 flex items-center justify-center transition-colors"
                  title={`Agregar tarea a ${col.label}`}
                >
                  <Plus size={14} />
                </button>
              </div>
              <div className="p-2 flex flex-col gap-2 flex-1">
                {items.map((t) => (
                  <div
                    key={t.id}
                    draggable
                    onDragStart={() => setDragId(t.id)}
                    onDragEnd={() => {
                      setDragId(null);
                      setOverCol(null);
                    }}
                    onClick={() => onOpen(t)}
                    className={cn(
                      "cursor-grab active:cursor-grabbing text-left bg-editor hover:bg-list-hover border border-panel-border hover:border-status-bar/60 transition-colors rounded-sm p-3",
                      dragId === t.id && "opacity-40"
                    )}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="font-mono text-[11px] text-muted-foreground">{t.id}</span>
                      <MoreHorizontal size={14} className="text-muted-foreground" />
                    </div>
                    <p className="text-[13px] text-foreground leading-snug mb-3">{t.title}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className={cn("w-2 h-2 rounded-full", PRIORITY_DOT[t.priority])} />
                        <span className="text-[11px] text-muted-foreground capitalize">
                          {t.priority}
                        </span>
                      </div>
                      <div
                        className="w-6 h-6 rounded-full bg-accent text-accent-foreground text-[10px] font-semibold flex items-center justify-center"
                        title={t.assignee}
                      >
                        {t.assignee
                          .split(" ")
                          .map((p) => p[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                    </div>
                  </div>
                ))}
                {items.length === 0 && (
                  <div className="flex-1 flex items-center justify-center text-[11px] text-muted-foreground/60 italic py-6">
                    Suelta aqui
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
