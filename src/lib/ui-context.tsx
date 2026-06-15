import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

type Theme = "dark" | "light";
type Device = "phone" | "tablet" | "laptop";

interface UICtx {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  device: Device;
  setDevice: (d: Device) => void;
}

const Ctx = createContext<UICtx | null>(null);

export function UIProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [device, setDevice] = useState<Device>("laptop");

  useEffect(() => {
    const saved = (localStorage.getItem("focusflow.theme") as Theme | null) || "dark";
    setThemeState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("focusflow.theme", theme);
  }, [theme]);

  const setTheme = (t: Theme) => setThemeState(t);
  const toggleTheme = () => setThemeState(t => (t === "dark" ? "light" : "dark"));

  return (
    <Ctx.Provider value={{ theme, setTheme, toggleTheme, device, setDevice }}>
      {children}
    </Ctx.Provider>
  );
}

export function useUI() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useUI outside provider");
  return c;
}

export const deviceWidths: Record<Device, string> = {
  phone: "390px",
  tablet: "820px",
  laptop: "100%",
};
