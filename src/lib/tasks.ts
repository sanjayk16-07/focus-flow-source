import { useEffect, useState } from "react";

export type TaskStatus = "todo" | "doing" | "done";

export interface Task {
  id: string;
  title: string;
  subject: string;
  due: string; // ISO date
  status: TaskStatus;
  createdAt: string;
}

const KEY = "focusflow.tasks.v1";

export function loadTasks(): Task[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
export function saveTasks(t: Task[]) {
  localStorage.setItem(KEY, JSON.stringify(t));
  window.dispatchEvent(new Event("focusflow:tasks"));
}
export function useTasks() {
  const [t, setT] = useState<Task[]>([]);
  useEffect(() => {
    setT(loadTasks());
    const h = () => setT(loadTasks());
    window.addEventListener("focusflow:tasks", h);
    window.addEventListener("storage", h);
    return () => {
      window.removeEventListener("focusflow:tasks", h);
      window.removeEventListener("storage", h);
    };
  }, []);
  return t;
}

export function addTask(t: Omit<Task, "id" | "createdAt" | "status"> & { status?: TaskStatus }) {
  const next: Task = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    status: t.status ?? "todo",
    title: t.title,
    subject: t.subject,
    due: t.due,
  };
  saveTasks([...loadTasks(), next]);
  return next;
}
export function updateTask(id: string, patch: Partial<Task>) {
  saveTasks(loadTasks().map(x => (x.id === id ? { ...x, ...patch } : x)));
}
export function deleteTask(id: string) {
  saveTasks(loadTasks().filter(x => x.id !== id));
}
export function cycleStatus(s: TaskStatus): TaskStatus {
  return s === "todo" ? "doing" : s === "doing" ? "done" : "todo";
}
export function progressOf(tasks: Task[]) {
  if (!tasks.length) return 0;
  return Math.round((tasks.filter(t => t.status === "done").length / tasks.length) * 100);
}
