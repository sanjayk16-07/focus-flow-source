import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { useMemo, useState } from "react";
import { loadPlans, savePlans, daysLeft, pickMotivation, planTotalHours, planProgress, logHourFor, type Plan } from "@/lib/storage";
import { Sparkles, Target, Clock, TrendingUp, Plus, CheckCircle2 } from "lucide-react";
import { CircularProgress } from "@/components/CircularProgress";
import { Celebrate } from "@/components/Celebrate";
import { toast } from "sonner";

export const Route = createFileRoute("/planner")({
  component: Planner,
});

function Planner() {
  const [subject, setSubject] = useState("");
  const [examDate, setExamDate] = useState("");
  const [hours, setHours] = useState(2);
  const [generated, setGenerated] = useState<Plan | null>(null);
  const [celebrate, setCelebrate] = useState(false);

  const result = useMemo(() => {
    if (!generated) return null;
    const left = daysLeft(generated.examDate);
    const total = planTotalHours(generated);
    const pct = planProgress(generated);
    return {
      left,
      target: generated.hoursPerDay,
      totalHours: total,
      pct: Math.round(pct),
      motivation: pickMotivation(generated.subject.length + left),
    };
  }, [generated]);

  function generate(e: React.FormEvent) {
    e.preventDefault();
    if (!subject || !examDate) return;
    const plan: Plan = {
      id: crypto.randomUUID(),
      subject,
      examDate,
      hoursPerDay: hours,
      createdAt: new Date().toISOString(),
      hoursLogged: 0,
    };
    const all = [...loadPlans(), plan];
    savePlans(all);
    setGenerated(plan);
    toast.success("Plan created!", { description: `Let's crush ${plan.subject} 💪` });
  }

  function logHour() {
    if (!generated) return;
    const wasComplete = planProgress(generated) >= 100;
    const updated = logHourFor(generated.id);
    setGenerated(updated);
    const nowComplete = planProgress(updated) >= 100;
    if (nowComplete && !wasComplete) {
      setCelebrate(true);
      toast.success("🎉 Plan completed!", { description: `Amazing job on ${updated.subject}!` });
      return;
    }
    const cheers = ["Nice work! 🔥", "Keep going! ⚡", "One hour closer 🎯", "Streak protected! 🏆", "Future you says thanks 🙌"];
    toast.success(cheers[updated.hoursLogged % cheers.length], {
      description: pickMotivation(updated.hoursLogged + updated.subject.length),
    });
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 md:py-12">
        <div className="mb-10 animate-fade-up">
          <h1 className="text-4xl md:text-5xl font-bold">
            Build your <span className="gradient-text">plan</span>
          </h1>
          <p className="text-muted-foreground mt-2">Three inputs. Instant clarity.</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          {/* Form */}
          <form onSubmit={generate} className="glass rounded-3xl p-7 space-y-5 animate-fade-up">
            <Field label="Subject">
              <input
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="e.g. Organic Chemistry"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-ring transition"
              />
            </Field>
            <Field label="Exam date">
              <input
                type="date"
                value={examDate}
                min={today}
                onChange={e => setExamDate(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-ring transition"
              />
            </Field>
            <Field label={`Study hours per day: ${hours}h`}>
              <input
                type="range"
                min={1}
                max={12}
                value={hours}
                onChange={e => setHours(+e.target.value)}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>1h</span><span>12h</span>
              </div>
            </Field>

            <button type="submit" className="btn-hero w-full rounded-xl py-3.5 font-semibold inline-flex items-center justify-center gap-2">
              <Sparkles className="h-4 w-4" /> Generate Plan
            </button>
          </form>

          {/* Result */}
          <div className="space-y-5">
            {!result ? (
              <div className="glass rounded-3xl p-10 text-center h-full grid place-items-center animate-fade-up">
                <div>
                  <div className="mx-auto h-16 w-16 rounded-2xl grid place-items-center mb-4" style={{ background: "var(--gradient-primary)" }}>
                    <Target className="h-7 w-7" />
                  </div>
                  <p className="text-muted-foreground">Fill the form to see your plan.</p>
                </div>
              </div>
            ) : (
              <>
                <div className="glass hover-lift rounded-3xl p-6 flex items-center gap-5 animate-fade-up">
                  <CircularProgress value={result.pct} size={140} stroke={12} label="complete" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">Studying for</p>
                    <h2 className="text-2xl font-bold mt-1 truncate">{generated!.subject}</h2>
                    <p className="mt-2 text-sm italic text-muted-foreground border-l-2 pl-3" style={{ borderColor: "oklch(0.65 0.22 295)" }}>
                      "{result.motivation}"
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <Stat icon={Clock} label="Days left" value={result.left} />
                  <Stat icon={Target} label="Daily target" value={`${result.target}h`} />
                  <Stat icon={TrendingUp} label="Progress" value={`${result.pct}%`} />
                </div>

                <div className="glass hover-lift rounded-3xl p-6 animate-fade-up">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">
                      {generated!.hoursLogged}h / {result.totalHours}h
                    </span>
                    <span className="font-semibold gradient-text">{result.pct}%</span>
                  </div>
                  <div className="h-3 rounded-full bg-white/5 overflow-hidden progress-bar">
                    <div
                      className="h-full transition-all duration-1000"
                      style={{ width: `${result.pct}%`, background: "var(--gradient-primary)" }}
                    />
                  </div>
                  {result.pct >= 100 ? (
                    <div className="mt-5 rounded-xl p-4 text-center animate-pop" style={{ background: "var(--gradient-primary)" }}>
                      <CheckCircle2 className="h-6 w-6 mx-auto mb-1 text-white" />
                      <p className="font-bold text-white">Completed! 🎉</p>
                      <p className="text-xs text-white/85 mt-0.5">Congratulations — you crushed it!</p>
                    </div>
                  ) : (
                    <button onClick={logHour} className="mt-5 w-full btn-hero rounded-xl py-3 inline-flex items-center justify-center gap-2 font-semibold">
                      <Plus className="h-4 w-4" /> Log 1 study hour
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </main>
      <Celebrate open={celebrate} subject={generated?.subject ?? ""} onClose={() => setCelebrate(false)} />
      <Footer />
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium mb-2">{label}</span>
      {children}
    </label>
  );
}

function Stat({ icon: Icon, label, value }: { icon: any; label: string; value: React.ReactNode }) {
  return (
    <div className="glass hover-lift rounded-2xl p-4 animate-fade-up">
      <Icon className="h-4 w-4 text-muted-foreground mb-2" />
      <div className="text-2xl font-bold gradient-text">{value}</div>
      <div className="text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
}
