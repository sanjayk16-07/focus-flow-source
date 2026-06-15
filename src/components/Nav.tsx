import { Link } from "@tanstack/react-router";
import { Eye, Sun, Moon, Smartphone, Tablet, Laptop } from "lucide-react";
import { useUI } from "@/lib/ui-context";
import { useState } from "react";

export function Nav() {
  const { theme, toggleTheme, device, setDevice } = useUI();
  const [open, setOpen] = useState(false);
  const linkCls = "text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-lg";
  const active = { className: "text-sm text-foreground bg-white/10 px-3 py-2 rounded-lg" };

  const devBtn = (d: typeof device, Icon: any) => (
    <button
      key={d}
      onClick={() => setDevice(d)}
      aria-label={`${d} view`}
      className={`p-1.5 rounded-md transition-all ${device === d ? "bg-white/15 text-foreground scale-110" : "text-muted-foreground hover:text-foreground hover:bg-white/5"}`}
    >
      <Icon className="h-4 w-4" />
    </button>
  );

  const links = (
    <>
      <Link to="/" className={linkCls} activeOptions={{ exact: true }} activeProps={active} onClick={() => setOpen(false)}>Home</Link>
      <Link to="/tasks" className={linkCls} activeProps={active} onClick={() => setOpen(false)}>Tasks</Link>
      <Link to="/planner" className={linkCls} activeProps={active} onClick={() => setOpen(false)}>Planner</Link>
      <Link to="/dashboard" className={linkCls} activeProps={active} onClick={() => setOpen(false)}>Dashboard</Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50">
      <div className="mx-auto max-w-6xl px-3 sm:px-4 py-3 sm:py-4">
        <nav className="glass rounded-2xl px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
          {/* Stylish logo */}
          <Link to="/" className="flex items-center gap-2 font-bold shrink-0 group">
            <span className="relative grid place-items-center h-10 w-10 rounded-2xl overflow-hidden shadow-lg" style={{ background: "var(--gradient-primary)" }}>
              <span className="absolute inset-0 opacity-60 blur-md" style={{ background: "var(--gradient-primary)" }} />
              <span className="absolute -inset-2 rounded-full opacity-30 animate-pulse" style={{ background: "radial-gradient(circle, white, transparent 60%)" }} />
              <Eye className="h-5 w-5 text-white relative z-10 transition-transform duration-500 group-hover:scale-110" strokeWidth={2.4} />
              <span className="absolute inset-0 rounded-2xl ring-1 ring-white/30" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="gradient-text text-lg tracking-tight">FocusFlow</span>
              <span className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground hidden sm:block mt-0.5">study · tasks</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">{links}</div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="hidden lg:flex items-center gap-0.5 glass rounded-lg p-1">
              {devBtn("phone", Smartphone)}
              {devBtn("tablet", Tablet)}
              {devBtn("laptop", Laptop)}
            </div>
            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="relative h-9 w-9 grid place-items-center rounded-xl glass hover:scale-110 transition-transform overflow-hidden"
            >
              <Sun className={`h-4 w-4 absolute transition-all duration-500 ${theme === "light" ? "rotate-0 opacity-100" : "rotate-90 opacity-0"}`} />
              <Moon className={`h-4 w-4 absolute transition-all duration-500 ${theme === "dark" ? "rotate-0 opacity-100" : "-rotate-90 opacity-0"}`} />
            </button>
            {/* Mobile menu */}
            <button
              onClick={() => setOpen(o => !o)}
              aria-label="Menu"
              className="md:hidden h-9 w-9 grid place-items-center rounded-xl glass"
            >
              <div className="flex flex-col gap-1">
                <span className={`h-0.5 w-4 bg-foreground transition-transform ${open ? "translate-y-1.5 rotate-45" : ""}`} />
                <span className={`h-0.5 w-4 bg-foreground transition-opacity ${open ? "opacity-0" : ""}`} />
                <span className={`h-0.5 w-4 bg-foreground transition-transform ${open ? "-translate-y-1.5 -rotate-45" : ""}`} />
              </div>
            </button>
          </div>
        </nav>

        {/* Mobile dropdown */}
        {open && (
          <div className="md:hidden mt-2 glass rounded-2xl p-2 flex flex-col animate-fade-up">
            {links}
          </div>
        )}
      </div>
    </header>
  );
}
