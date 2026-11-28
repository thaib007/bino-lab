"use client";

import Link from "next/link";
import { Language } from "@/types";

export function AccountPrompt({ lang }: { lang: Language }) {
  return (
    <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]">
      <p className="text-sm text-emerald-100">
        {lang === "bn"
          ? "XP, নোটবুক আর ব্যাজ সেভ করতে লগইন বা রেজিস্টার করো।"
          : "Log in or register to save XP, notebook entries, and badges."}
      </p>
      <div className="flex gap-2 shrink-0">
        <Link
          href="/login"
          className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-100 hover:border-emerald-500/50"
        >
          {lang === "bn" ? "লগইন" : "Log in"}
        </Link>
        <Link
          href="/login?mode=register"
          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-500"
        >
          {lang === "bn" ? "রেজিস্টার" : "Register"}
        </Link>
      </div>
    </div>
  );
}
