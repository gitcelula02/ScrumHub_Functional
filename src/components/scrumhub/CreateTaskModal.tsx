import { useState, useEffect } from "react";
import { X, ListTodo, Flag, Calendar, FolderKanban } from "lucide-react";
import { tasks, auth } from "@/lib/api";
import { toast } from "sonner";
import type { TicketStatus } from "./data";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  initialStatus: TicketStatus;
  projectId?: string;
  projectName?: string;
}

interface UserOption {
  id: string;
  name: string;
  email: string;
}

const PRIORITIES = [
  { value: "low", label: "Baja", color: "bg-priority-low" },
  { value: "medium", label: "Media", color: "bg-priority-med" },
  { value: "high", label: "Alta", color: "bg-priority-high" },
];

export default function CreateTaskModal({ open, onClose, onCreated, initialStatus, projectId, projectName }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [users, setUsers] = useState<UserOption[]>([]);
  const [assignee, setAssignee] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [projectList, setProjectList] = useState<{ id: string | number; name: string }[]>([]);

  // Always sync selectedProjectId from projectId prop when modal opens
  useEffect(() => {
    if (open) {
      setTitle("");
      setDescription("");
      setPriority("medium");
      setDueDate("");
      setAssignee("");
      const pid = projectId || "";
      setSelectedProjectId(pid);
      loadData();
    }
  }, [open, projectId]);

  async function loadData() {
    try {
      const [usersRes, projectsRes] = await Promise.all([
        auth.getUsers(),
        import("@/lib/api").then((m) => m.projects.getAll()),
      ]);
      if (usersRes.success && usersRes.users) {
        setUsers(usersRes.users);
      }
      if (projectsRes.success && projectsRes.projects) {
        setProjectList(projectsRes.projects.map((p: { id: string | number; name: string }) => ({ id: p.id, name: p.name })));
      }
    } catch {}
  }

  if (!open) return null;

  const statusMap: Record<TicketStatus, string> = {
    todo: "TODO",
    "in-progress": "IN_PROGRESS",
    review: "BLOCKED",
    done: "DONE",
  };

  // Use explicit projectId from prop OR selectedProjectId from state
  const effectiveProjectId = projectId || selectedProjectId;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const pid = effectiveProjectId;

    if (!title.trim() || !pid) {
      toast.error("Selecciona un proyecto para la tarea");
      return;
    }

    setSubmitting(true);
    try {
      const data: Record<string, unknown> = {
        projectId: pid,
        title: title.trim(),
        description: description.trim(),
        priority,
        status: statusMap[initialStatus],
      };
      if (dueDate) data.dueDate = dueDate;
      if (assignee) data.assignee = assignee;

      const res = await tasks.create(data);
      if (res.success) {
        toast.success(`Tarea "${title}" creada`);
        onCreated();
        onClose();
      } else {
        toast.error(res.message || "Error al crear tarea");
      }
    } catch {
      toast.error("Error de conexion");
    } finally {
      setSubmitting(false);
    }
  }

  // Find pre-selected project name
  const preSelectedName = projectList.find((p) => String(p.id) === effectiveProjectId)?.name;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[460px] max-w-[92vw] bg-popover border border-panel-border shadow-2xl rounded-sm overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 h-10 border-b border-panel-border">
          <div className="flex items-center gap-2">
            <ListTodo size={14} className="text-status-bar" />
            <span className="text-[13px] font-semibold">Nueva tarea</span>
            {preSelectedName && (
              <span className="text-[11px] text-muted-foreground font-mono">
                en <span className="text-status-bar">{preSelectedName}</span>
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center rounded-sm hover:bg-list-hover text-muted-foreground"
          >
            <X size={14} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4 max-h-[70vh] overflow-auto">
          {/* Project selector: shown only when no project is pre-selected */}
          {!projectId ? (
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
                Proyecto
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                required
                className="w-full h-9 px-3 bg-input border border-panel-border rounded-sm outline-none text-[13px] focus:border-status-bar transition-colors"
              >
                <option value="">Seleccionar proyecto...</option>
                {projectList.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            /* Show pre-selected project as a read-only indicator */
            <div className="flex items-center gap-2 px-3 py-2 bg-sidebar-bg border border-panel-border rounded-sm">
              <FolderKanban size={13} className="text-status-bar shrink-0" />
              <span className="text-[12px] text-foreground">{preSelectedName || projectName || "Proyecto"}</span>
              <span className="text-[10px] text-muted-foreground font-mono ml-auto">auto-seleccionado</span>
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
              Titulo
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Titulo de la tarea"
              required
              autoFocus
              className="w-full h-9 px-3 bg-input border border-panel-border rounded-sm outline-none text-[13px] placeholder:text-muted-foreground/50 focus:border-status-bar transition-colors"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
              Descripcion
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripcion de la tarea"
              rows={3}
              className="w-full px-3 py-2 bg-input border border-panel-border rounded-sm outline-none text-[13px] placeholder:text-muted-foreground/50 focus:border-status-bar transition-colors resize-none"
            />
          </div>

          {/* Priority + Due date row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground flex items-center gap-1.5">
                <Flag size={11} /> Prioridad
              </label>
              <div className="flex gap-1">
                {PRIORITIES.map((p) => (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => setPriority(p.value)}
                    className="flex items-center gap-1.5 h-7 px-2 text-[11px] rounded-sm border transition-all"
                    style={{
                      borderColor: priority === p.value ? "var(--color-status-bar)" : "var(--color-panel-border)",
                      backgroundColor: priority === p.value ? "var(--color-accent)" : "transparent",
                      color: priority === p.value ? "var(--color-foreground)" : "var(--color-muted-foreground)",
                    }}
                  >
                    <span className={`w-2 h-2 rounded-full ${p.color}`} />
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground flex items-center gap-1.5">
                <Calendar size={11} /> Vencimiento
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-9 px-3 bg-input border border-panel-border rounded-sm outline-none text-[13px] focus:border-status-bar transition-colors"
              />
            </div>
          </div>

          {/* Assignee */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
              Asignado a
            </label>
            <select
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              className="w-full h-9 px-3 bg-input border border-panel-border rounded-sm outline-none text-[13px] focus:border-status-bar transition-colors"
            >
              <option value="">Sin asignar</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>

          {/* Status display */}
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <span>Estado inicial:</span>
            <span className="font-mono px-2 py-0.5 bg-list-active rounded-sm text-status-bar">
              {initialStatus === "todo"
                ? "Por hacer"
                : initialStatus === "in-progress"
                ? "En progreso"
                : initialStatus === "review"
                ? "En revision"
                : "Hecho"}
            </span>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-8 px-4 text-[12px] border border-panel-border rounded-sm hover:bg-list-hover text-muted-foreground transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting || !title.trim() || !effectiveProjectId}
              className="h-8 px-4 text-[12px] bg-status-bar text-status-bar-fg rounded-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center gap-1.5"
            >
              {submitting ? (
                <>
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creando...
                </>
              ) : (
                "Crear tarea"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
