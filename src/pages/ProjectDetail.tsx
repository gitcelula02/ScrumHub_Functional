import { useState, useEffect, useCallback } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Layout } from "../components/scrumhub/Layout";
import { projects, tasks, ai } from "../lib/api";
import { apiTaskToTicket } from "../lib/types";
import type { Ticket, TicketStatus } from "../components/scrumhub/data";
import type { ApiTask } from "../lib/types";
import { toast } from "sonner";

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, logout } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [projectName, setProjectName] = useState("Proyecto");
  const [projectId, setProjectId] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [projectRes, tasksRes] = await Promise.all([
        projects.getById(id),
        tasks.getByProject(id),
      ]);

      if (projectRes.success && projectRes.project) {
        setProjectName(projectRes.project.name || "Proyecto");
        setProjectId(projectRes.project.id || 0);
      }

      if (tasksRes.success && tasksRes.tasks) {
        const mapped = (tasksRes.tasks as ApiTask[]).map((task) =>
          apiTaskToTicket(task, projectName)
        );
        setTickets(mapped);
      }
    } catch (err) {
      console.error("Error loading project:", err);
      toast.error("Error al cargar proyecto");
    } finally {
      setLoading(false);
    }
  }, [id, projectName]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleMoveTicket = async (ticketId: string, status: TicketStatus) => {
    const numericId = ticketId.replace("SCR-", "");
    const dbStatus =
      status === "todo"
        ? "TODO"
        : status === "in-progress"
        ? "IN_PROGRESS"
        : status === "review"
        ? "BLOCKED"
        : "DONE";

    setTickets((prev) =>
      prev.map((t) => (t.id === ticketId ? { ...t, status } : t))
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
    const res = await ai.chat(message, id);
    if (res.success) {
      const result = res.result;
      if (result.type === "task_created" || result.type === "task_updated" || result.type === "project_created") {
        toast.success(result.message || "Operacion exitosa");
        loadData();
      } else {
        toast(result.message || "Comando procesado", { duration: 6000 });
      }
    } else {
      toast.error(res.message || "Error en IA");
    }
  };

  const handleCreateProject = () => {
    loadData();
  };

  const handleCreateTask = async (): Promise<boolean> => {
    return true;
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-background">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="w-5 h-5 border-2 border-status-bar border-t-transparent rounded-full animate-spin" />
          <span className="text-[13px] font-mono">Cargando proyecto...</span>
        </div>
      </div>
    );
  }

  return (
    <Layout
      tickets={tickets}
      projects={[{ id: projectId, name: projectName }]}
      onMoveTicket={handleMoveTicket}
      onAIChat={handleAIChat}
      onCreateProject={handleCreateProject}
      onCreateTask={handleCreateTask}
      onRefresh={loadData}
      user={user!}
      onLogout={logout}
      projectId={projectId ? String(projectId) : undefined}
    />
  );
}
