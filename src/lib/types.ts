// API response types (raw from backend)
export interface ApiProject {
  id: number;
  name: string;
  description: string;
  color?: string;
  icon?: string;
  owner: number;
  owner_id?: number;
  created_at: string;
  members: ApiMember[];
  stats: ProjectStats;
}

export interface ApiMember {
  id: string;
  name: string;
  email?: string;
  avatar?: string;
}

export interface ApiTask {
  id: number;
  title: string;
  description?: string;
  status: string;
  priority: string;
  due_date?: string;
  dueDate?: string;
  project_id?: number;
  projectId?: number;
  project_name?: string;
  assignee?: string;
  assignee_name?: string;
  reporter?: number;
  parent_id?: number;
  order_index?: number;
  type?: string;
  created_at?: string;
}

export interface ProjectStats {
  total: number;
  todo: number;
  inProgress: number;
  review: number;
  done: number;
  overdue: number;
  highPriority?: number;
  mediumPriority?: number;
  lowPriority?: number;
}

// UI types (for components)
export type TicketStatus = "todo" | "in-progress" | "review" | "done";
export type Priority = "high" | "medium" | "low";

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: Priority;
  assignee: string;
  reporter: string;
  project: string;
  epic: string;
  sprint: string;
  points: number;
  due: string;
  labels: string[];
  comments: { author: string; when: string; body: string }[];
}

export interface Tab {
  id: string;
  label: string;
  kind: "dashboard" | "ticket" | "epics" | "permissions";
  ticketId?: string;
}

// Mapping functions
export function mapStatus(status: string): TicketStatus {
  switch (status?.toUpperCase()) {
    case "TODO": return "todo";
    case "IN_PROGRESS": return "in-progress";
    case "BLOCKED": return "review";
    case "DONE": return "done";
    default: return "todo";
  }
}

export function mapPriority(priority: string): Priority {
  switch (priority?.toLowerCase()) {
    case "high":
    case "urgent": return "high";
    case "medium": return "medium";
    case "low": return "low";
    default: return "medium";
  }
}

export function apiTaskToTicket(task: ApiTask, projectName = "Proyecto"): Ticket {
  const due = task.due_date || task.dueDate || "";
  return {
    id: `SCR-${task.id}`,
    title: task.title || "",
    description: task.description || "",
    status: mapStatus(task.status),
    priority: mapPriority(task.priority),
    assignee: task.assignee_name || task.assignee || "Sin asignar",
    reporter: "Equipo",
    project: task.project_name || projectName,
    epic: "Backlog",
    sprint: "Actual",
    points: 0,
    due: due ? new Date(due).toISOString().split("T")[0] : "",
    labels: [],
    comments: [],
  };
}
