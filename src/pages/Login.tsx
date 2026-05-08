import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Sparkles, Mail, Lock, Eye, EyeOff } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await login(email, password);
    setSubmitting(false);
  }

  return (
    <div className="h-screen w-screen flex bg-background text-foreground overflow-hidden">
      {/* Left panel - branding */}
      <div className="hidden lg:flex w-[480px] bg-sidebar-bg flex-col items-center justify-center p-12 border-r border-panel-border relative">
        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle_at_30%_50%,var(--color-status-bar),transparent_70%)]" />
        <div className="relative z-10 text-center">
          <div className="w-16 h-16 rounded-xl bg-status-bar flex items-center justify-center text-2xl font-bold text-white mb-6 mx-auto">
            S
          </div>
          <h1 className="text-2xl font-semibold mb-2">ScrumHub</h1>
          <p className="text-muted-foreground text-[13px] leading-relaxed max-w-xs">
            Gestion agil de proyectos con inteligencia artificial al estilo VS Code.
          </p>
          <div className="mt-8 flex items-center justify-center gap-2 text-[11px] text-muted-foreground font-mono">
            <Sparkles size={12} className="text-status-bar" />
            <span>IA integrada</span>
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-[360px]">
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-1">Iniciar sesion</h2>
            <p className="text-[13px] text-muted-foreground">
              Ingresa tus credenciales para continuar
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
                Email
              </label>
              <div className="flex items-center gap-2 h-9 px-3 bg-input border border-panel-border rounded-sm focus-within:border-status-bar transition-colors">
                <Mail size={14} className="text-muted-foreground shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@proyecto.com"
                  required
                  className="flex-1 bg-transparent outline-none text-[13px] placeholder:text-muted-foreground/50"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold tracking-wider uppercase text-muted-foreground">
                Contrasena
              </label>
              <div className="flex items-center gap-2 h-9 px-3 bg-input border border-panel-border rounded-sm focus-within:border-status-bar transition-colors">
                <Lock size={14} className="text-muted-foreground shrink-0" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  required
                  className="flex-1 bg-transparent outline-none text-[13px] placeholder:text-muted-foreground/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-9 bg-status-bar text-status-bar-fg rounded-sm text-[13px] font-medium hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Iniciando...
                </>
              ) : (
                "Iniciar sesion"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-[12px] text-muted-foreground">
            No tienes cuenta?{" "}
            <Link to="/register" className="text-status-bar hover:underline">
              Registrate
            </Link>
          </p>

          <div className="mt-4 p-3 bg-sidebar-bg border border-panel-border rounded-sm">
            <p className="text-[11px] text-muted-foreground font-mono">
              <span className="text-status-bar">Demo:</span> admin@proyecto.com / admin123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
