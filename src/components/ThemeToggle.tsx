"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Language } from "@/types";

const STORAGE_KEY = "bigyanlab-theme";

export function applyTheme(theme: "light" | "dark") {
  document.documentElement.classList.toggle("light", theme === "light");
  document.documentElement.classList.toggle("dark", theme === "dark");
  localStorage.setItem(STORAGE_KEY, theme);
}

export function ThemeToggle({ lang }: { lang: Language }) {
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    setTheme(document.documentElement.classList.contains("light") ? "light" : "dark");
  }, []);

  const next = theme === "dark" ? "light" : "dark";
  const label = next === "light" ? (lang === "bn" ? "লাইট মোড" : "Light mode") : lang === "bn" ? "ডার্ক মোড" : "Dark mode";

  return (
    <button
      type="button"
      onClick={() => {
        applyTheme(next);
        setTheme(next);
      }}
      className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition border border-slate-700"
      title={label}
      aria-label={label}
    >
      {theme === "dark" ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-300" />}
    </button>
  );
}
