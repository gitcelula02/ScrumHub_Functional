import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ActivityBar, type ActivityView } from "./ActivityBar";
import { Sidebar } from "./Sidebar";
import { Tabs } from "./Tabs";
import { Board } from "./Board";
import { TicketView, PropertiesPanel } from "./TicketView";
import { EpicsView } from "./EpicsView";
import { PermissionsView } from "./PermissionsView";
import { AINotifications } from "./AINotifications";
import { StatusBar } from "./StatusBar";
import { TitleBar } from "./TitleBar";
import { CommandPalette } from "./CommandPalette";
import TerminalPanel from "./TerminalPanel";
import CreateProjectModal from "./CreateProjectModal";
import CreateTaskModal from "./CreateTaskModal";
import { systemLog } from "@/utils/logger";
import { ai } from "@/lib/api";
import type { Ticket, Tab, TicketStatus } from "./data";
import { exportSprintReport } from "./exportPdf";

const DASHBOARD_TAB: Tab = { id: "dashboard", label: "Tablero", kind: "dashboard" };
const EPICS_TAB: Tab = { id: "epics", label: "Epicas", kind: "epics" };
const PERMS_TAB: Tab = { id: "permissions", label: "Permisos del equipo", kind: "permissions" };

interface ProjectInfo {
  id: number;
  name: string;
}

interface Props {
  tickets: Ticket[];
  projects: ProjectInfo[];
  onMoveTicket: (id: string, status: TicketStatus) => void;
  onAIChat: (message: string) => Promise<void>;
  onCreateProject: () => void;
  onCreateTask: (title: string, description: string, priority: string, status: TicketStatus, dueDate: string, projectId?: string) => Promise<boolean>;
  onRefresh: () => void;
  user: { name: string; email: string; avatar?: string };
  onLogout: () => void;
  projectId?: string;
}

export function Layout({ tickets, projects, onMoveTicket, onAIChat, onCreateProject, onCreateTask, onRefresh, user, onLogout, projectId }: Props) {
  const [view, setView] = useState<ActivityView>("projects");
  const [tabs, setTabs] = useState<Tab[]>([DASHBOARD_TAB]);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [taskInitialStatus, setTaskInitialStatus] = useState<TicketStatus>("todo");
  const [isGlobalTask, setIsGlobalTask] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectInfo | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "p") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Filter tickets by selected project
  const filteredTickets = useMemo(() => {
    if (!selectedProject) return tickets;
    return tickets.filter((t) => t.project === selectedProject.name);
  }, [tickets, selectedProject]);

  const openTab = (tab: Tab) => {
    setTabs((prev) => (prev.find((p) => p.id === tab.id) ? prev : [...prev, tab]));
    setActiveTab(tab.id);
  };

  const openTicket = (t: Ticket) => {
    openTab({ id: t.id, label: t.id, kind: "ticket", ticketId: t.id });
  };

  const handleViewChange = (v: ActivityView) => {
    setView(v);
    if (v === "epics") openTab(EPICS_TAB);
    else if (v === "permissions") openTab(PERMS_TAB);
    else if (v === "projects" || v === "backlog" || v === "sprints" || v === "search" || v === "branches") {
      openTab(DASHBOARD_TAB);
    }
  };

  const closeTab = (id: string) => {
    if (id === "dashboard") return;
    setTabs((prev) => {
      const next = prev.filter((p) => p.id !== id);
      if (activeTab === id) setActiveTab(next[next.length - 1]?.id ?? "dashboard");
      return next;
    });
  };

  const current = tabs.find((t) => t.id === activeTab) ?? DASHBOARD_TAB;
  const currentTicket =
    current.kind === "ticket" ? filteredTickets.find((t) => t.id === current.ticketId) : null;
  const sidebarActiveId = currentTicket?.id ?? null;

  const alertCount = useMemo(() => {
    const now = new Date();
    return tickets.filter((t) => {
      if (t.status === "done" || !t.due) return false;
      const d = new Date(t.due);
      const days = Math.ceil((d.getTime() - now.getTime()) / 86400000);
      return days < 0 || (days <= 2 && t.priority === "high");
    }).length + 1;
  }, [tickets]);

  const initials = user.name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleOpenCreateTask = (status: TicketStatus, isGlobal: boolean = false) => {
    setTaskInitialStatus(status);
    setIsGlobalTask(isGlobal);
    setTaskModalOpen(true);
  };

  const handleSelectProject = (proj: ProjectInfo) => {
    // Toggle: if same project clicked again, deselect
    if (selectedProject?.id === proj.id) {
      setSelectedProject(null);
    } else {
      setSelectedProject(proj);
    }
  };

  // AI: Suggest tasks for selected project
  const handleSuggestTasks = async () => {
    if (!selectedProject) return;
    systemLog("AI Neural Core analyzing project...", "ai", "info");
    try {
      const res = await ai.suggestTasks(String(selectedProject.id), "Generar tareas para el sprint actual");
      if (res.success) {
        const count = res.tasksGenerated || res.tasks?.length || 0;
        systemLog(`AI generated ${count} tasks for "${selectedProject.name}".`, "ai", "success");
        toast.success(`IA genero ${count} tareas`);
        onRefresh();
      } else {
        toast.error(res.message || "Error al generar tareas");
      }
    } catch {
      toast.error("Error de conexion con IA");
    }
  };

  // AI: Suggest epics for selected project
  const handleSuggestEpics = async () => {
    if (!selectedProject) return { epics: [] };
    systemLog("AI Roadmap Optimizer analyzing project structure...", "ai", "info");
    try {
      const res = await ai.suggestEpics(String(selectedProject.id));
      if (res.success && res.epics) {
        systemLog(`AI generated ${res.epics.length} strategic epics.`, "ai", "success");
        toast.success(`IA genero ${res.epics.length} epicas`);
        return res;
      }
      toast.error("Error al generar epicas");
    } catch {
      toast.error("Error de conexion con IA");
    }
    return { epics: [] };
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-editor text-foreground overflow-hidden">
      <TitleBar onPalette={() => setPaletteOpen(true)} userName={initials} onLogout={onLogout} />
      <div className="flex-1 flex min-h-0">
        <ActivityBar
          active={view}
          onChange={handleViewChange}
          onNotifications={() => setNotificationsOpen(true)}
          onExport={() => exportSprintReport(filteredTickets)}
          alertCount={alertCount}
          onLogout={onLogout}
        />
        <Sidebar
          view={view}
          tickets={tickets}
          projects={projects}
          selectedProjectId={selectedProject?.id ?? null}
          activeId={sidebarActiveId}
          onOpen={openTicket}
          onSelectProject={handleSelectProject}
          onCreateProject={() => setProjectModalOpen(true)}
          onCreateTask={handleOpenCreateTask}
        />
        <main className="flex-1 flex flex-col min-w-0">
          <Tabs tabs={tabs} activeId={activeTab} onSelect={setActiveTab} onClose={closeTab} />
          <div className="flex-1 flex min-h-0">
            <div className="flex-1 min-w-0">
              {current.kind === "dashboard" && (
                <Board
                  tickets={filteredTickets}
                  onOpen={openTicket}
                  onMove={onMoveTicket}
                  onCreateTask={handleOpenCreateTask}
                  onSuggestTasks={selectedProject ? handleSuggestTasks : undefined}
                  projectName={selectedProject?.name}
                  onBackToAll={selectedProject ? () => setSelectedProject(null) : undefined}
                />
              )}
              {current.kind === "epics" && (
                <EpicsView
                  tickets={filteredTickets}
                  onOpen={openTicket}
                  onSuggestEpics={selectedProject ? handleSuggestEpics : undefined}
                />
              )}
              {current.kind === "permissions" && <PermissionsView />}
              {current.kind === "ticket" && currentTicket && (
                <TicketView ticket={currentTicket} />
              )}
            </div>
            {currentTicket && <PropertiesPanel ticket={currentTicket} />}
          </div>
        </main>
      </div>
      <StatusBar
        branch="main"
        onPalette={() => setPaletteOpen(true)}
        alertCount={alertCount}
        onNotifications={() => setNotificationsOpen(true)}
      />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSend={onAIChat}
      />
      <AINotifications
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        tickets={filteredTickets}
      />

      {/* Terminal Panel */}
      <TerminalPanel />

      {/* Modals */}
      <CreateProjectModal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        onCreated={onRefresh}
      />
      <CreateTaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        onCreated={onRefresh}
        initialStatus={taskInitialStatus}
        projectId={isGlobalTask ? undefined : (selectedProject ? String(selectedProject.id) : projectId)}
        projectName={isGlobalTask ? undefined : selectedProject?.name}
      />
    </div>
  );
}
