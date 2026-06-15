import { useEffect, useState } from "react";

export interface Plan {
  id: string;
  subject: string;
  examDate: string; // ISO date
  hoursPerDay: number;
  createdAt: string;
  hoursLogged: number;
}

const KEY = "focusflow.plans.v1";
const STREAK_KEY = "focusflow.streak.v1";

export function loadPlans(): Plan[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function savePlans(plans: Plan[]) {
  localStorage.setItem(KEY, JSON.stringify(plans));
  window.dispatchEvent(new Event("focusflow:update"));
}

export function usePlans() {
  const [plans, setPlans] = useState<Plan[]>([]);
  useEffect(() => {
    setPlans(loadPlans());
    const h = () => setPlans(loadPlans());
    window.addEventListener("focusflow:update", h);
    window.addEventListener("storage", h);
    return () => {
      window.removeEventListener("focusflow:update", h);
      window.removeEventListener("storage", h);
    };
  }, []);
  return plans;
}

export function daysLeft(examDate: string) {
  const d = new Date(examDate).getTime() - Date.now();
  return Math.max(0, Math.ceil(d / 86400000));
}

// Fixed total hours target for a plan (locked at creation).
export function planTotalHours(plan: Plan) {
  const start = new Date(plan.createdAt).getTime();
  const end = new Date(plan.examDate).getTime();
  const totalDays = Math.max(1, Math.ceil((end - start) / 86400000));
  return totalDays * plan.hoursPerDay;
}

export function planProgress(plan: Plan) {
  const total = planTotalHours(plan);
  return Math.min(100, (plan.hoursLogged / total) * 100);
}

export function logHourFor(planId: string) {
  const all = loadPlans().map(p =>
    p.id === planId ? { ...p, hoursLogged: p.hoursLogged + 1 } : p
  );
  savePlans(all);
  bumpStreak();
  return all.find(p => p.id === planId)!;
}

export function getStreak(): number {
  if (typeof window === "undefined") return 0;
  try {
    const s = JSON.parse(localStorage.getItem(STREAK_KEY) || "{}");
    return s.count || 0;
  } catch {
    return 0;
  }
}

export function bumpStreak() {
  const today = new Date().toDateString();
  const s = JSON.parse(localStorage.getItem(STREAK_KEY) || "{}");
  if (s.lastDate === today) return;
  const yesterday = new Date(Date.now() - 86400000).toDateString();
  const next = { count: s.lastDate === yesterday ? (s.count || 0) + 1 : 1, lastDate: today };
  localStorage.setItem(STREAK_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event("focusflow:update"));
}

export const motivations = [
  "Small steps every day beat a single sprint.",
  "Your future self is cheering for the work you do today.",
  "Progress, not perfection. Show up and start.",
  "Discipline is choosing what you want most over what you want now.",
  "One focused hour is worth three distracted ones.",
  "You don't have to be great to start, but you have to start to be great.",
];
export function pickMotivation(seed: number) {
  return motivations[seed % motivations.length];
}
