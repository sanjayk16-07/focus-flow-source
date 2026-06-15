import { createFileRoute, Link } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { ArrowRight, ListChecks, Calendar, Flame } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen">
      <Nav />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute -top-32 -left-24 h-96 w-96 rounded-full blur-3xl opacity-40 animate-blob" style={{ background: "oklch(0.55 0.25 270)" }} />
        <div className="absolute top-20 -right-32 h-[28rem] w-[28rem] rounded-full blur-3xl opacity-40 animate-blob" style={{ background: "oklch(0.55 0.25 310)", animationDelay: "4s" }} />

        <div className="relative mx-auto max-w-5xl px-4 pt-20 pb-28 text-center">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs text-muted-foreground mb-8 animate-fade-up">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--gradient-primary)" }} />
            No login. No backend. Just focus.
          </div>

          <h1 className="text-5xl md:text-7xl font-bold leading-[1.05] animate-fade-up" style={{ animationDelay: "0.1s" }}>
            Stop Planning.
            <br />
            <span className="gradient-text">Start Studying.</span>
          </h1>

          <p className="mt-6 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto animate-fade-up" style={{ animationDelay: "0.2s" }}>
            Generate study plans instantly. Track your streak. Crush your exams — all in one focused workspace.
          </p>

          <div className="mt-10 flex items-center justify-center gap-3 animate-fade-up" style={{ animationDelay: "0.3s" }}>
            <Link
              to="/tasks"
              className="btn-hero inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-semibold"
            >
              Open Tasks <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/planner"
              className="glass inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-base font-medium hover:bg-white/10 transition-colors"
            >
              Create My Plan
            </Link>
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: ListChecks, title: "Task Cards", body: "Add study tasks, mark them doing or done, see progress fill up." },
            { icon: Calendar, title: "Instant Plans", body: "Enter a subject and exam date — get a daily target in seconds." },
            { icon: Flame, title: "Stay Consistent", body: "Track streaks and hours across every subject you study." },
          ].map((f, i) => (
            <div key={f.title} className="glass hover-lift rounded-2xl p-6 animate-fade-up" style={{ animationDelay: `${0.1 * i}s` }}>
              <div className="h-11 w-11 rounded-xl grid place-items-center mb-4" style={{ background: "var(--gradient-primary)" }}>
                <f.icon className="h-5 w-5 text-white" />
              </div>
              <h3 className="font-semibold text-lg">{f.title}</h3>
              <p className="text-sm text-muted-foreground mt-1.5">{f.body}</p>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
}
