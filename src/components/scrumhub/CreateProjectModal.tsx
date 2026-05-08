import { useState } from "react";
import { X, FolderKanban, Palette } from "lucide-react";
import { projects } from "@/lib/api";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

const COLORS = [
  { name: "Azul", value: "#007ACC" },
  { name: "Verde", value: "#4CAF50" },
  { name: "Naranja", value: "#FF9800" },
  { name: "Rojo", value: "#F44336" },
  { name: "Morado", value: "#9C27B0" },
  { name: "Cyan", value: "#00BCD4" },
];

const ICONS = ["📁", "🚀", "💡", "🎯", "⚡", "🛠️", "📦", "🔧"];

export default function CreateProjectModal({ open, onClose, onCreated }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#007ACC");
  const [icon, setIcon] = useState("📁");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    try {
      const res = await projects.create({
        name: name.trim(),
        description: description.trim(),
        color,
        icon,
      });
      if (res.success) {
        toast.success(`Proyecto "${name}" creado`);
        setName("");
        setDescription("");
        setColor("#007ACC");
        setIcon("📁");
        onCreated();
        onClose();
      } else {
        toast.error(res.message || "Error al crear proyecto");
      }
    } catch {
      toast.error("Error de conexion");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[440px] max-w-[92vw] bg-popover border border-panel-border shadow-2xl rounded-sm overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 h-10 border-b border-panel-border">
          <div className="flex items-center gap-2">
            <FolderKanban size={14} className="text-status-bar" />
            <span className="text-[13px] font-semibold">Nuevo proyecto</span>
          </div>
          <button
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center rounded-sm hover:bg-list-hover text-muted-foreground"
          >
            <X size={14} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
              Nombre
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre del proyecto"
              required
              autoFocus
              className="w-full h-9 px-3 bg-input border border-panel-border rounded-sm outline-none text-[13px] placeholder:text-muted-foreground/50 focus:border-status-bar transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
              Descripcion
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripcion breve del proyecto"
              rows={2}
              className="w-full px-3 py-2 bg-input border border-panel-border rounded-sm outline-none text-[13px] placeholder:text-muted-foreground/50 focus:border-status-bar transition-colors resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground flex items-center gap-1.5">
              <Palette size={11} /> Color
            </label>
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setColor(c.value)}
                  title={c.name}
                  className="w-7 h-7 rounded-sm border-2 transition-all"
                  style={{
                    backgroundColor: c.value,
                    borderColor: color === c.value ? "#fff" : "transparent",
                    boxShadow: color === c.value ? `0 0 0 1px ${c.value}` : "none",
                  }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
              Icono
            </label>
            <div className="flex gap-1 flex-wrap">
              {ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className="w-8 h-8 text-base flex items-center justify-center rounded-sm border transition-all"
                  style={{
                    borderColor: icon === ic ? "#007ACC" : "var(--color-panel-border)",
                    backgroundColor: icon === ic ? "var(--color-accent)" : "transparent",
                  }}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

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
              disabled={submitting || !name.trim()}
              className="h-8 px-4 text-[12px] bg-status-bar text-status-bar-fg rounded-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity flex items-center gap-1.5"
            >
              {submitting ? (
                <>
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creando...
                </>
              ) : (
                "Crear proyecto"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
