import { useEffect, useMemo } from "react";
import { CheckCircle2, PartyPopper } from "lucide-react";

interface Props {
  open: boolean;
  subject: string;
  onClose: () => void;
}

export function Celebrate({ open, subject, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(onClose, 6000);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const pieces = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        duration: 2 + Math.random() * 2.5,
        rotate: Math.random() * 360,
        color: ["#a78bfa", "#60a5fa", "#f472b6", "#34d399", "#fbbf24"][i % 5],
        size: 6 + Math.random() * 8,
      })),
    [open]
  );

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[200] grid place-items-center px-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-up" onClick={onClose} />

      {/* Confetti */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {pieces.map((p, i) => (
          <span
            key={i}
            className="absolute top-[-20px] block rounded-sm"
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.size * 0.4,
              background: p.color,
              transform: `rotate(${p.rotate}deg)`,
              animation: `confetti-fall ${p.duration}s ${p.delay}s linear forwards`,
            }}
          />
        ))}
      </div>

      <div
        className="relative glass rounded-3xl p-8 max-w-sm w-full text-center animate-pop"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div
          className="mx-auto h-20 w-20 rounded-full grid place-items-center mb-4 animate-pop"
          style={{ background: "var(--gradient-primary)" }}
        >
          <CheckCircle2 className="h-10 w-10 text-white" strokeWidth={2.5} />
        </div>
        <h2 className="text-3xl font-bold gradient-text mb-2">Completed!</h2>
        <p className="text-foreground/90 font-medium">
          You finished <span className="font-bold">{subject}</span>
        </p>
        <p className="text-sm text-muted-foreground mt-3 flex items-center justify-center gap-1.5">
          <PartyPopper className="h-4 w-4" />
          Congratulations — your effort paid off!
        </p>
        <button
          onClick={onClose}
          className="btn-hero mt-6 w-full rounded-xl py-3 font-semibold"
        >
          Keep going
        </button>
      </div>

      <style>{`
        @keyframes confetti-fall {
          to { transform: translateY(110vh) rotate(720deg); opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}
