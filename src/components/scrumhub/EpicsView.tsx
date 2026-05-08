import { useState } from "react";
import { Layers, ChevronRight, Sparkles, Loader2, Zap } from "lucide-react";
import type { Ticket } from "./data";
import { cn } from "@/lib/utils";
import { systemLog } from "@/utils/logger";

interface Props {
  tickets: Ticket[];
  onOpen: (t: Ticket) => void;
  onSuggestEpics?: () => Promise<{ epics: { title: string; description: string; icon: string; color: string }[] }>;
}

const STATUS_COLOR = {
  todo: "bg-status-todo",
  "in-progress": "bg-status-progress",
  review: "bg-priority-med",
  done: "bg-status-done",
} as const;

const PRIORITY_DOT = {
  high: "bg-priority-high",
  medium: "bg-priority-med",
  low: "bg-priority-low",
} as const;

const ICON_MAP: Record<string, React.ElementType> = {
  Layers, Zap, Layout: Layers, Shield: Layers, Database: Layers,
};

const COLOR_MAP: Record<string, string> = {
  "accent-blue": "text-status-bar",
  "accent-green": "text-status-done",
  "accent-purple": "text-purple-400",
  "accent-orange": "text-priority-med",
};

export function EpicsView({ tickets, onOpen, onSuggestEpics }: Props) {
  const [generating, setGenerating] = useState(false);
  const [suggestedEpics, setSuggestedEpics] = useState<{ title: string; description: string; icon: string; color: string }[]>([]);

  const map = new Map<string, Ticket[]>();
  for (const t of tickets) {
    if (!map.has(t.epic)) map.set(t.epic, []);
    map.get(t.epic)!.push(t);
  }
  const epics = Array.from(map.entries());

  async function handleGenerate() {
    if (!onSuggestEpics) return;
    setGenerating(true);
    systemLog("AI Roadmap Optimizer analyzing project structure...", "ai", "info");
    try {
      const result = await onSuggestEpics();
      if (result.epics && result.epics.length > 0) {
        setSuggestedEpics(result.epics);
        systemLog(`AI generated ${result.epics.length} strategic epics.`, "ai", "success");
      }
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="h-full overflow-auto bg-editor p-6">
      <div className="mb-6 flex items-baseline justify-between">
        <div className="flex items-baseline gap-3">
          <h1 className="text-xl font-semibold text-foreground">Epicas</h1>
          <span className="font-mono text-xs text-muted-foreground">
            {epics.length} epicas · {tickets.length} tickets
          </span>
        </div>
        {onSuggestEpics && (
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex items-center gap-1.5 px-3 h-7 border border-status-bar/40 text-status-bar rounded-sm text-[12px] font-medium hover:bg-status-bar/10 disabled:opacity-50 transition-all"
          >
            {generating ? (
              <>
                <Loader2 size={12} className="animate-spin" /> Analizando...
              </>
            ) : (
              <>
                <Sparkles size={12} /> Optimizador IA de Epicas
              </>
            )}
          </button>
        )}
      </div>

      <div className="space-y-3">
        {epics.map(([epic, list]) => {
          const total = list.length;
          const done = list.filter((t) => t.status === "done").length;
          const pct = total ? Math.round((done / total) * 100) : 0;
          const points = list.reduce((s, t) => s + t.points, 0);
          return (
            <div key={epic} className="bg-sidebar-bg border border-panel-border rounded-sm">
              <div className="flex items-center justify-between px-4 h-11 border-b border-panel-border">
                <div className="flex items-center gap-2">
                  <Layers size={14} className="text-status-bar" />
                  <h2 className="text-[14px] font-semibold text-foreground">{epic}</h2>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {done}/{total} · {points} pts
                  </span>
                </div>
                <div className="flex items-center gap-3 w-64">
                  <div className="flex-1 h-1.5 bg-editor rounded-sm overflow-hidden">
                    <div
                      className="h-full bg-status-done transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground w-10 text-right">
                    {pct}%
                  </span>
                </div>
              </div>
              <div className="divide-y divide-panel-border">
                {list.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => onOpen(t)}
                    className="w-full flex items-center gap-3 px-4 py-2 hover:bg-list-hover text-left text-[13px]"
                  >
                    <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", STATUS_COLOR[t.status])} />
                    <span className="font-mono text-[11px] text-muted-foreground w-20 shrink-0">
                      {t.id}
                    </span>
                    <span className="flex-1 truncate">{t.title}</span>
                    <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <span className={cn("w-2 h-2 rounded-full", PRIORITY_DOT[t.priority])} />
                      {t.priority}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground w-24 truncate text-right">
                      {t.assignee}
                    </span>
                    <ChevronRight size={14} className="text-muted-foreground" />
                  </button>
                ))}
              </div>
            </div>
          );
        })}

        {/* AI Suggested Epics */}
        {suggestedEpics.length > 0 && (
          <>
            <div className="mt-6 mb-2 flex items-center gap-2">
              <Sparkles size={13} className="text-status-bar" />
              <span className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
                Epicas sugeridas por IA
              </span>
            </div>
            {suggestedEpics.map((epic, i) => {
              const Icon = ICON_MAP[epic.icon] || Layers;
              const colorClass = COLOR_MAP[epic.color] || "text-status-bar";
              return (
                <div key={`s-${i}`} className="bg-sidebar-bg border border-dashed border-status-bar/30 rounded-sm">
                  <div className="flex items-center justify-between px-4 h-11">
                    <div className="flex items-center gap-2">
                      <Icon size={14} className={colorClass} />
                      <h2 className="text-[14px] font-semibold text-foreground">{epic.title}</h2>
                      <span className="font-mono text-[10px] text-status-bar bg-status-bar/10 px-1.5 rounded">
                        IA
                      </span>
                    </div>
                  </div>
                  <div className="px-4 pb-3">
                    <p className="text-[12px] text-muted-foreground">{epic.description}</p>
                  </div>
                </div>
              );
            })}
          </>
        )}
      </div>
    </div>
  );
}
