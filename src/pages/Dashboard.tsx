import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Layout } from "../components/scrumhub/Layout";
import { projects, tasks, ai } from "../lib/api";
import { apiTaskToTicket } from "../lib/types";
import type { Ticket, TicketStatus } from "../components/scrumhub/data";
import type { ApiTask, ApiProject } from "../lib/types";
import { toast } from "sonner";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [projectList, setProjectList] = useState<ApiProject[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [projectsRes, tasksRes] = await Promise.all([
        projects.getAll(),
        tasks.getAll(),
      ]);

      if (projectsRes.success && projectsRes.projects) {
        setProjectList(projectsRes.projects);
      }

      if (tasksRes.success && tasksRes.tasks) {
        const projectMap = new Map<number, string>();
        if (projectsRes.projects) {
          for (const p of projectsRes.projects) {
            projectMap.set(p.id, p.name);
          }
        }
        const mapped = (tasksRes.tasks as ApiTask[]).map((task) =>
          apiTaskToTicket(task, projectMap.get(task.projectId || task.project_id || 0) || "Proyecto")
        );
        setTickets(mapped);
      }
    } catch (err) {
      console.error("Error loading data:", err);
      toast.error("Error al cargar datos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleMoveTicket = async (id: string, status: TicketStatus) => {
    const numericId = id.replace("SCR-", "");
    const dbStatus =
      status === "todo"
        ? "TODO"
        : status === "in-progress"
        ? "IN_PROGRESS"
        : status === "review"
        ? "BLOCKED"
        : "DONE";

    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status } : t))
    );

    try {
      const res = await tasks.update(numericId, { status: dbStatus });
      if (!res.success) {
        toast.error("Error al mover ticket");
        loadData();
      }
    } catch {
      toast.error("Error al actualizar ticket");
      loadData();
    }
  };

  const handleAIChat = async (message: string) => {
    const res = await ai.chat(message);
    if (res.success) {
      const result = res.result;
      if (result.type === "task_created" || result.type === "task_updated" || result.type === "project_created") {
        toast.success(result.message || "Operacion exitosa");
        loadData();
      } else if (result.type === "help" || result.type === "search_results") {
        toast(result.message || "Respuesta de IA", { duration: 6000 });
      } else {
        toast(result.message || "Comando procesado");
      }
    } else {
      toast.error(res.message || "Error en IA");
    }
  };

  const handleCreateProject = () => {
    loadData();
  };

  const handleCreateTask = async (
    _title: string,
    _description: string,
    _priority: string,
    _status: TicketStatus,
    _dueDate: string,
    _projectId?: string
  ): Promise<boolean> => {
    // Task creation is handled by CreateTaskModal directly
    return true;
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="w-5 h-5 border-2 border-status-bar border-t-transparent rounded-full animate-spin" />
          <span className="text-[13px] font-mono">Cargando proyectos...</span>
        </div>
      </div>
    );
  }

  return (
    <Layout
      tickets={tickets}
      projects={projectList.map((p: ApiProject) => ({ id: p.id, name: p.name }))}
      onMoveTicket={handleMoveTicket}
      onAIChat={handleAIChat}
      onCreateProject={handleCreateProject}
      onCreateTask={handleCreateTask}
      onRefresh={loadData}
      user={user!}
      onLogout={logout}
    />
  );
}
