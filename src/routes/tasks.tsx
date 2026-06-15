import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { useMemo, useState } from "react";
import { addTask, cycleStatus, deleteTask, progressOf, updateTask, useTasks, type TaskStatus } from "@/lib/tasks";
import { Plus, Trash2, Circle, Loader2, CheckCircle2, CalendarDays, BookMarked } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/tasks")({ component: Tasks });

const statusMeta: Record<TaskStatus, { label: string; icon: any; cls: string }> = {
  todo:  { label: "To do",   icon: Circle,        cls: "bg-white/5 text-muted-foreground border-white/10" },
  doing: { label: "Doing",   icon: Loader2,       cls: "bg-primary/15 text-primary border-primary/30" },
  done:  { label: "Done",    icon: CheckCircle2,  cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
};

function Tasks() {
  const tasks = useTasks();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [due, setDue] = useState("");
  const [filter, setFilter] = useState<"all" | TaskStatus>("all");

  const today = new Date().toISOString().split("T")[0];
  const filtered = useMemo(
    () => (filter === "all" ? tasks : tasks.filter(t => t.status === filter)),
    [tasks, filter]
  );
  const pct = progressOf(tasks);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({ title: title.trim(), subject: subject.trim() || "General", due: due || today });
    setTitle(""); setSubject(""); setDue("");
    toast.success("Task added ✨");
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 md:py-12">
        <div className="mb-8 animate-fade-up">
          <h1 className="text-3xl md:text-5xl font-bold">Your <span className="gradient-text">tasks</span></h1>
          <p className="text-muted-foreground mt-2 text-sm md:text-base">Plan it. Track it. Finish it.</p>
        </div>

        {/* Progress bar */}
        <div className="glass rounded-2xl p-5 mb-6 animate-fade-up">
          <div className="flex items-center justify-between mb-2 text-sm">
            <span className="text-muted-foreground">{tasks.filter(t => t.status === "done").length} of {tasks.length} done</span>
            <span className="font-bold gradient-text">{pct}%</span>
          </div>
          <div className="h-2 rounded-full bg-white/5 overflow-hidden progress-bar">
            <div className="h-full transition-all duration-700" style={{ width: `${pct}%`, background: "var(--gradient-primary)" }} />
          </div>
        </div>

        {/* Add form */}
        <form onSubmit={submit} className="glass rounded-2xl p-4 md:p-5 mb-6 grid gap-3 md:grid-cols-[1.4fr_1fr_auto_auto] animate-fade-up">
          <input
            value={title} onChange={e => setTitle(e.target.value)}
            placeholder="Task title (e.g. Read chapter 3)"
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-ring min-w-0"
          />
          <input
            value={subject} onChange={e => setSubject(e.target.value)}
            placeholder="Subject"
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-ring min-w-0"
          />
          <input
            type="date" value={due} min={today} onChange={e => setDue(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <button type="submit" className="btn-hero rounded-xl px-5 py-2.5 font-semibold inline-flex items-center justify-center gap-2">
            <Plus className="h-4 w-4" /> Add
          </button>
        </form>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-5">
          {(["all", "todo", "doing", "done"] as const).map(f => (
            <button key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                filter === f ? "text-white border-transparent" : "border-white/10 text-muted-foreground hover:text-foreground"
              }`}
              style={filter === f ? { background: "var(--gradient-primary)" } : undefined}
            >
              {f === "all" ? "All" : statusMeta[f].label}
            </button>
          ))}
        </div>

        {/* Cards */}
        {filtered.length === 0 ? (
          <div className="glass rounded-3xl p-10 text-center text-muted-foreground">
            No tasks yet — add one above to get started.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 animate-fade-up">
            {filtered.map(t => {
              const meta = statusMeta[t.status];
              const Icon = meta.icon;
              const overdue = t.status !== "done" && t.due < today;
              return (
                <div key={t.id} className={`glass hover-lift rounded-2xl p-5 flex flex-col gap-3 ${t.status === "done" ? "opacity-80" : ""}`}>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className={`font-semibold leading-snug ${t.status === "done" ? "line-through text-muted-foreground" : ""}`}>
                      {t.title}
                    </h3>
                    <button onClick={() => { deleteTask(t.id); toast("Task removed"); }}
                      className="shrink-0 text-muted-foreground hover:text-destructive transition p-1 rounded-md hover:bg-white/5">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><BookMarked className="h-3.5 w-3.5" />{t.subject}</span>
                    <span className={`inline-flex items-center gap-1 ${overdue ? "text-destructive" : ""}`}>
                      <CalendarDays className="h-3.5 w-3.5" />
                      {new Date(t.due).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                      {overdue && " · overdue"}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      const next = cycleStatus(t.status);
                      updateTask(t.id, { status: next });
                      if (next === "done") toast.success("Nice — task done! 🎉");
                    }}
                    className={`mt-1 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition hover:scale-[1.02] ${meta.cls}`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${t.status === "doing" ? "animate-spin" : ""}`} />
                    {meta.label}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
