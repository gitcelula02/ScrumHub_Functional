// Re-export types from shared types module
export type {
  TicketStatus,
  Priority,
  Ticket,
  Tab,
} from "@/lib/types";

// Keep empty TICKETS placeholder for backwards compatibility - data comes from API now
export const TICKETS: import("@/lib/types").Ticket[] = [];
