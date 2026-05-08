import { useState } from "react";
import { ChevronRight, ChevronDown, Circle, CircleDot, CheckCircle2, AlertCircle, Plus, FolderPlus, FolderKanban } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ActivityView } from "./ActivityBar";
import type { Ticket } from "./data";

interface ProjectInfo {
  id: number;
  name: string;
}

interface Props {
  view: ActivityView;
  tickets: Ticket[];
  projects: ProjectInfo[];
  selectedProjectId: number | null;
  activeId: string | null;
  onOpen: (t: Ticket) => void;
  onSelectProject: (proj: ProjectInfo) => void;
  onCreateProject: () => void;
  onCreateTask: (status: TicketStatus, isGlobal?: boolean) => void;
}

const VIEW_TITLE: Record<ActivityView, string> = {
  projects: "EXPLORADOR",
  backlog: "BACKLOG",
  sprints: "SPRINTS",
  search: "BUSCAR",
  branches: "RAMAS",
  epics: "EPICAS",
  permissions: "EQUIPO",
};

const STATUS_ICON = {
  todo: Circle,
  "in-progress": CircleDot,
  review: AlertCircle,
  done: CheckCircle2,
} as const;

const STATUS_COLOR = {
  todo: "text-status-todo",
  "in-progress": "text-status-progress",
  review: "text-priority-med",
  done: "text-status-done",
} as const;

interface EpicNode {
  id: string;
  label: string;
  tickets: Ticket[];
}

interface ProjectNode {
  id: string;
  label: string;
  epics: EpicNode[];
}

function buildTree(tickets: Ticket[], projects: ProjectInfo[]): (ProjectNode & { apiId?: number })[] {
  // Group tickets by project name and epic
  const ticketMap = new Map<string, Map<string, Ticket[]>>();
  for (const t of tickets) {
    const proj = t.project || "Proyecto";
    if (!ticketMap.has(proj)) ticketMap.set(proj, new Map());
    const epics = ticketMap.get(proj)!;
    const epic = t.epic || "Backlog";
    if (!epics.has(epic)) epics.set(epic, []);
    epics.get(epic)!.push(t);
  }

  // Build from API project list (with IDs)
  return projects.map((p) => {
    const epicMap = ticketMap.get(p.name) || new Map();
    const epics: EpicNode[] = [];
    if (epicMap.size > 0) {
      for (const [epic, list] of epicMap) {
        epics.push({ id: `${p.name}/${epic}`, label: epic, tickets: list });
      }
    }
    return { id: p.name, label: p.name, epics, apiId: p.id };
  });
}

export function Sidebar({ view, tickets, projects, selectedProjectId, activeId, onOpen, onSelectProject, onCreateProject, onCreateTask }: Props) {
  const tree = buildTree(tickets, projects);
  const [openEpics, setOpenEpics] = useState<Set<string>>(
    () => new Set(tree.flatMap((n) => n.epics.map((c) => c.id)))
  );

  const toggleEpic = (id: string) => {
    const next = new Set(openEpics);
    next.has(id) ? next.delete(id) : next.add(id);
    setOpenEpics(next);
  };

  return (
    <aside className="w-64 bg-sidebar-bg border-r border-panel-border flex flex-col select-none">
      <div className="h-9 px-4 flex items-center text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
        {VIEW_TITLE[view]}
      </div>
      <div className="flex-1 overflow-auto pb-2 text-[13px] text-sidebar-fg">
        {tree.map((proj) => {
          const hasEpics = proj.epics.length > 0;
          const totalTickets = proj.epics.reduce((sum, e) => sum + e.tickets.length, 0);
          return (
            <div key={proj.id}>
              {/* Project header - clickable to filter board by project */}
              <button
                onClick={() => proj.apiId && onSelectProject({ id: proj.apiId, name: proj.label })}
                className={cn(
                  "w-full flex items-center gap-1 px-2 py-0.5 text-left hover:bg-list-hover transition-colors",
                  selectedProjectId === proj.apiId && "bg-list-active hover:bg-list-active"
                )}
                title={proj.apiId ? `Filtrar tablero: ${proj.label}` : undefined}
              >
                <FolderKanban size={13} className="text-status-bar shrink-0" />
                <span className="font-semibold uppercase text-[11px] tracking-wide truncate">
                  {proj.label}
                </span>
                <span className="font-mono text-[10px] text-muted-foreground ml-auto">
                  {totalTickets}
                </span>
              </button>
              {/* Epics inside project - collapsible */}
              {hasEpics &&
                proj.epics.map((epic) => {
                  const epicOpen = openEpics.has(epic.id);
                  return (
                    <div key={epic.id}>
                      <button
                        onClick={() => toggleEpic(epic.id)}
                        className="w-full flex items-center gap-1 pl-6 pr-2 py-0.5 hover:bg-list-hover text-left"
                      >
                        {epicOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        <span className="text-sidebar-fg/90 text-[12px]">{epic.label}</span>
                        <span className="font-mono text-[10px] text-muted-foreground ml-auto">
                          {epic.tickets.length}
                        </span>
                      </button>
                      {epicOpen &&
                        epic.tickets.map((t) => {
                          const Icon = STATUS_ICON[t.status];
                          const isActive = t.id === activeId;
                          return (
                            <button
                              key={t.id}
                              onClick={() => onOpen(t)}
                              className={cn(
                                "w-full flex items-center gap-2 pl-11 pr-2 py-0.5 text-left hover:bg-list-hover",
                                isActive && "bg-list-active hover:bg-list-active"
                              )}
                            >
                              <Icon size={13} className={cn("shrink-0", STATUS_COLOR[t.status])} />
                              <span className="font-mono text-[11px] text-muted-foreground shrink-0">
                                {t.id}
                              </span>
                              <span className="truncate text-[12px]">{t.title}</span>
                            </button>
                          );
                        })}
                    </div>
                  );
                })}
              {/* Empty project state */}
              {!hasEpics && (
                <div className="pl-6 pr-2 py-1 text-[11px] text-muted-foreground/50 italic">
                  Sin tareas
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom actions */}
      <div className="border-t border-panel-border flex flex-col gap-0.5 p-1">
        <button
          onClick={onCreateProject}
          className="flex items-center gap-2 px-2 py-1.5 text-left text-[12px] hover:bg-list-hover text-sidebar-fg rounded-sm transition-colors"
        >
          <FolderPlus size={14} className="text-status-bar" />
          <span>Nuevo proyecto</span>
        </button>
        <button
          onClick={() => onCreateTask("todo", true)}
          className="flex items-center gap-2 px-2 py-1.5 text-left text-[12px] hover:bg-list-hover text-sidebar-fg rounded-sm transition-colors"
        >
          <Plus size={14} className="text-status-bar" />
          <span>Nueva tarea</span>
        </button>
      </div>
    </aside>
  );
}
