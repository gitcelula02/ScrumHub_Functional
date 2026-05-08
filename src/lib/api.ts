const API_PREFIX = "/api";

async function fetchJSON(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_PREFIX}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    credentials: "include",
  });
  if (res.status === 401) {
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }
  return res.json();
}

// Auth
export const auth = {
  me: () => fetchJSON("/auth/me"),
  login: (email: string, password: string) =>
    fetchJSON("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (name: string, email: string, password: string) =>
    fetchJSON("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),
  logout: () => fetchJSON("/auth/logout", { method: "POST" }),
  getUsers: () => fetchJSON("/auth/users"),
};

// Projects
export const projects = {
  getAll: () => fetchJSON("/projects/all"),
  getById: (id: string) => fetchJSON(`/projects/${id}`),
  create: (data: Record<string, unknown>) =>
    fetchJSON("/projects", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: Record<string, unknown>) =>
    fetchJSON(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) =>
    fetchJSON(`/projects/${id}`, { method: "DELETE" }),
  addMember: (projectId: string, email: string) =>
    fetchJSON(`/projects/${projectId}/members`, {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  getTree: (id: string) => fetchJSON(`/projects/${id}/tree`),
};

// Tasks
export const tasks = {
  getAll: () => fetchJSON("/tasks"),
  getMyTasks: () => fetchJSON("/tasks/my-tasks"),
  getById: (id: string) => fetchJSON(`/tasks/${id}`),
  getByProject: (projectId: string) =>
    fetchJSON(`/tasks/project/${projectId}`),
  getStats: () => fetchJSON("/tasks/stats"),
  create: (data: Record<string, unknown>) =>
    fetchJSON("/tasks", { method: "POST", body: JSON.stringify(data) }),
  update: (id: string, data: Record<string, unknown>) =>
    fetchJSON(`/tasks/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id: string) =>
    fetchJSON(`/tasks/${id}`, { method: "DELETE" }),
  addComment: (taskId: string, text: string) =>
    fetchJSON(`/tasks/${taskId}/comments`, {
      method: "POST",
      body: JSON.stringify({ text }),
    }),
};

// AI
export const ai = {
  chat: (message: string, projectId?: string) =>
    fetchJSON("/ai/chat", {
      method: "POST",
      body: JSON.stringify({ message, projectId }),
    }),
  history: (projectId?: string) =>
    fetchJSON(`/ai/history${projectId ? `?projectId=${projectId}` : ""}`),
  checkAlerts: () => fetchJSON("/ai/check-alerts", { method: "POST" }),
  suggestTasks: (projectId: string, sprintGoal?: string) =>
    fetchJSON("/ai/suggest-tasks", {
      method: "POST",
      body: JSON.stringify({ projectId, sprintGoal }),
    }),
  suggestEpics: (projectId: string) =>
    fetchJSON("/ai/suggest-epics", {
      method: "POST",
      body: JSON.stringify({ projectId }),
    }),
};
