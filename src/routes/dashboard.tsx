import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { usePlans, getStreak, daysLeft, planTotalHours, planProgress, logHourFor, pickMotivation } from "@/lib/storage";
import { BookOpen, Flame, Clock, Plus, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import { Celebrate } from "@/components/Celebrate";

export const Route = createFileRoute("/dashboard")({
  component: Dashboard,
});

function Dashboard() {
  const plans = usePlans();
  const [streak, setStreak] = useState(0);
  const [celebrate, setCelebrate] = useState<string | null>(null);
  useEffect(() => {
    const u = () => setStreak(getStreak());
    u();
    window.addEventListener("focusflow:update", u);
    return () => window.removeEventListener("focusflow:update", u);
  }, []);

  const totalHours = plans.reduce((a, p) => a + p.hoursLogged, 0);
  const chartData = plans.map(p => ({
    name: p.subject.length > 10 ? p.subject.slice(0, 10) + "…" : p.subject,
    hours: p.hoursLogged,
  }));

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 md:py-12">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 animate-fade-up">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold">Your <span className="gradient-text">dashboard</span></h1>
            <p className="text-muted-foreground mt-2">Tracking what matters.</p>
          </div>
          <Link to="/planner" className="btn-hero inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
            <Plus className="h-4 w-4" /> New Plan
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-3 mb-8">
          <BigStat icon={BookOpen} label="Subjects" value={plans.length} />
          <BigStat icon={Flame} label="Study streak" value={`${streak} ${streak === 1 ? "day" : "days"}`} />
          <BigStat icon={Clock} label="Hours completed" value={`${totalHours}h`} />
        </div>

        <div className="glass rounded-3xl p-6 mb-8 animate-fade-up">
          <h2 className="font-semibold mb-4">Progress by subject</h2>
          {plans.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No plans yet — create one to see your chart.</p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer>
                <BarChart data={chartData}>
                  <defs>
                    <linearGradient id="barG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.7 0.22 280)" />
                      <stop offset="100%" stopColor="oklch(0.55 0.22 310)" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 0.08)" />
                  <XAxis dataKey="name" stroke="oklch(0.72 0.03 270)" fontSize={12} />
                  <YAxis stroke="oklch(0.72 0.03 270)" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      background: "oklch(0.2 0.05 270 / 0.95)",
                      border: "1px solid oklch(1 0 0 / 0.15)",
                      borderRadius: 12,
                      color: "white",
                    }}
                  />
                  <Bar dataKey="hours" fill="url(#barG)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {plans.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2 animate-fade-up">
            {plans.map(p => {
              const left = daysLeft(p.examDate);
              const total = planTotalHours(p);
              const pct = planProgress(p);
              const done = pct >= 100;
              const onLog = () => {
                const wasDone = planProgress(p) >= 100;
                const u = logHourFor(p.id);
                const nowDone = planProgress(u) >= 100;
                if (nowDone && !wasDone) {
                  setCelebrate(u.subject);
                  toast.success("🎉 Plan completed!", { description: `Amazing job on ${u.subject}!` });
                  return;
                }
                toast.success("Logged 1 hour 🎯", {
                  description: pickMotivation(u.hoursLogged + u.subject.length),
                });
              };
              return (
                <div key={p.id} className={`glass hover-lift rounded-2xl p-5 ${done ? "ring-2 ring-primary/50" : ""}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-lg flex items-center gap-2">
                        {p.subject}
                        {done && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white" style={{ background: "var(--gradient-primary)" }}>
                            <CheckCircle2 className="h-3 w-3" /> Done
                          </span>
                        )}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {left} days left · {p.hoursLogged}h / {total}h
                      </p>
                    </div>
                    <span className="text-sm font-bold gradient-text">{Math.round(pct)}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden progress-bar mb-4">
                    <div className="h-full transition-all duration-1000" style={{ width: `${pct}%`, background: "var(--gradient-primary)" }} />
                  </div>
                  {done ? (
                    <div className="w-full rounded-xl py-2 text-sm font-semibold text-center text-white inline-flex items-center justify-center gap-2" style={{ background: "var(--gradient-primary)" }}>
                      <CheckCircle2 className="h-4 w-4" /> Completed — great work! 🎉
                    </div>
                  ) : (
                    <button
                      onClick={onLog}
                      className="w-full rounded-xl py-2 text-sm font-semibold border border-white/10 hover:bg-white/5 inline-flex items-center justify-center gap-2 transition"
                    >
                      <Plus className="h-3.5 w-3.5" /> Log 1 hour
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
      <Celebrate open={!!celebrate} subject={celebrate ?? ""} onClose={() => setCelebrate(null)} />
      <Footer />
    </div>
  );
}

function BigStat({ icon: Icon, label, value }: { icon: any; label: string; value: React.ReactNode }) {
  return (
    <div className="glass hover-lift rounded-3xl p-6 animate-fade-up">
      <div className="h-10 w-10 rounded-xl grid place-items-center mb-4" style={{ background: "var(--gradient-primary)" }}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="text-3xl font-bold">{value}</div>
      <div className="text-sm text-muted-foreground mt-1">{label}</div>
    </div>
  );
}
