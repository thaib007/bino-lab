"use client";

import React from "react";
import Link from "next/link";
import {
  FlaskConical,
  Atom,
  BookOpen,
  Award,
  FileText,
  Code2,
  Volume2,
  VolumeX,
  Flame,
  Sparkles,
  ShieldCheck,
  Leaf,
  Terminal,
  Rocket,
  LogIn,
  LogOut,
  UserPlus,
} from "lucide-react";
import { Language, StudentProfile } from "@/types";
import { t } from "@/lib/translations";

interface NavbarProps {
  lang: Language;
  onToggleLang: () => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  student: StudentProfile | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenCoach: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  onToggleLang,
  activeTab,
  onSelectTab,
  student,
  soundEnabled,
  onToggleSound,
  onOpenCoach,
  onLogout,
}) => {
  const currentT = t[lang];

  return (
    <header className="sticky top-0 z-40 border-b border-white/15 bg-slate-950/40 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-2xl backdrop-saturate-150">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectTab("physics")}>
            <div className="relative p-2 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 shadow-md shadow-emerald-500/20">
              <FlaskConical className="w-6 h-6 text-white" />
              <Atom className="w-4 h-4 text-emerald-200 absolute -top-1 -right-1 animate-spin" style={{ animationDuration: "12s" }} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-emerald-400 via-teal-200 to-cyan-400 bg-clip-text text-transparent">
                  {lang === "bn" ? "বিজ্ঞানাগার" : "BigyanLab BD"}
                </span>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  NCTB 9-12
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                {lang === "bn" ? "গ্যামিফায়েড ভার্চুয়াল সায়েন্স ল্যাব" : "Gamified Virtual Science Lab"}
              </p>
            </div>
          </div>

          {/* Student Status Pills */}
          <div className="hidden md:flex items-center gap-3">
            {student ? (
              <>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-medium">
                  <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
                  <span>{student.streakDays ?? 0} {lang === "bn" ? "দিন স্ট্রিক" : "Day Streak"}</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{student.xp ?? 0} {currentT.xp}</span>
                </div>
                <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="truncate max-w-[150px]">{student.level}</span>
                </div>
              </>
            ) : (
              <span className="text-xs text-slate-400">
                {lang === "bn" ? "লগইন করলে XP সেভ হবে" : "Log in to save your XP"}
              </span>
            )}
          </div>

          {/* Action buttons: Account, Sound, Coach, Lang */}
          <div className="flex items-center gap-2">
            {student ? (
              <>
                <span className="hidden sm:inline max-w-[120px] truncate text-xs font-semibold text-emerald-200">
                  {student.name}
                </span>
                <button
                  onClick={onLogout}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium transition"
                  title={lang === "bn" ? "লগআউট" : "Log out"}
                >
                  <LogOut className="w-4 h-4 text-rose-300" />
                  <span className="hidden sm:inline">{lang === "bn" ? "লগআউট" : "Log out"}</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium transition"
                >
                  <LogIn className="w-4 h-4 text-emerald-300" />
                  <span className="hidden sm:inline">{lang === "bn" ? "লগইন" : "Log in"}</span>
                </Link>
                <Link
                  href="/login?mode=register"
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
                >
                  <UserPlus className="w-4 h-4" />
                  <span className="hidden sm:inline">{lang === "bn" ? "রেজিস্টার" : "Register"}</span>
                </Link>
              </>
            )}

            {/* Safe mistake coach trigger */}
            <button
              onClick={onOpenCoach}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 border border-teal-500/40 text-teal-300 text-xs font-medium transition"
              title={currentT.safeCoachTitle}
            >
              <ShieldCheck className="w-4 h-4 text-teal-400" />
              <span className="hidden sm:inline">{lang === "bn" ? "ভুল কোচ" : "Mistake Coach"}</span>
            </button>

            {/* Audio Toggle */}
            <button
              onClick={onToggleSound}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition border border-slate-700"
              title={soundEnabled ? currentT.soundOn : currentT.soundOff}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>

            {/* Language Toggle */}
            <button
              onClick={onToggleLang}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 hover:text-white transition border border-slate-700 flex items-center gap-1"
            >
              <span className={lang === "bn" ? "text-emerald-400 font-bold" : "text-slate-400"}>বাং</span>
              <span className="text-slate-500">/</span>
              <span className={lang === "en" ? "text-cyan-400 font-bold" : "text-slate-400"}>EN</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation Bar */}
        <div className="flex items-center space-x-1 sm:space-x-2 py-2 overflow-x-auto no-scrollbar border-t border-white/10">
          <button
            onClick={() => onSelectTab("physics")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              activeTab === "physics"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Atom className="w-4 h-4 text-emerald-400" />
            <span>{currentT.physicsTab}</span>
          </button>

          <button
            onClick={() => onSelectTab("chemistry")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              activeTab === "chemistry"
                ? "bg-teal-500/20 text-teal-300 border border-teal-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <FlaskConical className="w-4 h-4 text-teal-400" />
            <span>{currentT.chemistryTab}</span>
          </button>

          <button
            onClick={() => onSelectTab("biology")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              activeTab === "biology"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Leaf className="w-4 h-4 text-emerald-400" />
            <span>{currentT.biologyTab}</span>
          </button>

          <button
            onClick={() => onSelectTab("notebook")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              activeTab === "notebook"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>{currentT.notebookTab}</span>
          </button>

          <button
            onClick={() => onSelectTab("rewards")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              activeTab === "rewards"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Award className="w-4 h-4 text-amber-400" />
            <span>{currentT.rewardsTab}</span>
          </button>

          <button
            onClick={() => onSelectTab("report")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              activeTab === "report"
                ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <FileText className="w-4 h-4 text-indigo-400" />
            <span>{currentT.reportTab}</span>
          </button>

          <button
            onClick={() => onSelectTab("flutter-hub")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              activeTab === "flutter-hub"
                ? "bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Code2 className="w-4 h-4 text-purple-400" />
            <span>{currentT.flutterHubTab}</span>
          </button>

          <button
            onClick={() => onSelectTab("api-explorer")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              activeTab === "api-explorer"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span>{currentT.apiTab}</span>
          </button>

          <button
            onClick={() => onSelectTab("deploy-hub")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition whitespace-nowrap ${
              activeTab === "deploy-hub"
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            }`}
          >
            <Rocket className="w-4 h-4 text-cyan-400" />
            <span>{currentT.deployTab}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
