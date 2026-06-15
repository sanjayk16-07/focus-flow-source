import { Eye } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="grid place-items-center h-6 w-6 rounded-md" style={{ background: "var(--gradient-primary)" }}>
            <Eye className="h-3.5 w-3.5 text-white" strokeWidth={2.4} />
          </span>
          <span className="font-semibold gradient-text">FocusFlow</span>
          <span className="opacity-60">· Study smart, ship tasks.</span>
        </div>
        <div className="opacity-70">© {new Date().getFullYear()} FocusFlow</div>
      </div>
    </footer>
  );
}
