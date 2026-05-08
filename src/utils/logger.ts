export interface LogEntry {
  id: string;
  timestamp: Date;
  message: string;
  source: string;
  type: "info" | "success" | "warning" | "error";
}

export const systemLog = (
  message: string,
  source: string = "system",
  type: LogEntry["type"] = "info"
) => {
  const log: LogEntry = {
    id: Math.random().toString(36).substring(2, 9),
    timestamp: new Date(),
    message,
    source,
    type,
  };

  const event = new CustomEvent("scrumhub:log", { detail: log });
  window.dispatchEvent(event);
};
