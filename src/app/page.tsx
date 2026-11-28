"use client";

import React, { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { SimplePendulumLab } from "@/components/labs/SimplePendulumLab";
import { OhmsLawLab } from "@/components/labs/OhmsLawLab";
import { AcidBaseTitrationLab } from "@/components/labs/AcidBaseTitrationLab";
import { FlameTestLab } from "@/components/labs/FlameTestLab";
import { CompoundMicroscopeLab } from "@/components/labs/CompoundMicroscopeLab";
import { PhotosynthesisLab } from "@/components/labs/PhotosynthesisLab";
import { DigitalNotebook } from "@/components/DigitalNotebook";
import { RewardCenter } from "@/components/RewardCenter";
import { WeeklyReport } from "@/components/WeeklyReportModal";
import { FlutterBlueprintHub } from "@/components/FlutterBlueprintHub";
import { ApiExplorer } from "@/components/ApiExplorer";
import { DeploymentHub } from "@/components/DeploymentHub";
import { SafeMistakeCoach } from "@/components/SafeMistakeCoach";
import { Language, StudentProfile } from "@/types";
import { labAudio } from "@/lib/audio";
import { Atom, FlaskConical, Sparkles, ShieldCheck, Flame, BookOpen, Layers } from "lucide-react";
import confetti from "canvas-confetti";

export default function BigyanLabApp() {
  const [lang, setLang] = useState<Language>("bn");
  const [activeTab, setActiveTab] = useState<string>("physics");
  const [physicsSubLab, setPhysicsSubLab] = useState<"pendulum" | "ohms">("pendulum");
  const [chemistrySubLab, setChemistrySubLab] = useState<"titration" | "flame">("titration");
  const [biologySubLab, setBiologySubLab] = useState<"microscope" | "photosynthesis">("microscope");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Student Profile State
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState<number>(0);

  // Safe Mistake Coach Modal State
  const [coachOpen, setCoachOpen] = useState<boolean>(false);
  const [customCoachTip, setCustomCoachTip] = useState<{
    titleBn: string;
    titleEn: string;
    causeBn: string;
    causeEn: string;
    tipBn: string;
    tipEn: string;
  } | null>(null);

  // Fetch initial student profile
  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/profile");
        const data = await res.json();
        if (data.success && data.user) {
          setStudent(data.user);
          if (data.user.language === "en" || data.user.language === "bn") {
            setLang(data.user.language);
          }
        }
      } catch (err) {
        console.error("Failed to load profile:", err);
      }
    }
    loadProfile();
  }, [refreshTrigger]);

  const handleToggleLang = () => {
    setLang((prev) => (prev === "bn" ? "en" : "bn"));
    labAudio.playGlassClink();
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    labAudio.toggleSound(next);
  };

  // Open Safe Mistake Coach with specific scenario
  const handleOpenCoachWithTip = (
    titleBn: string,
    titleEn: string,
    causeBn: string,
    causeEn: string,
    tipBn: string,
    tipEn: string
  ) => {
    setCustomCoachTip({
      titleBn,
      titleEn,
      causeBn,
      causeEn,
      tipBn,
      tipEn,
    });
    setCoachOpen(true);
    labAudio.playCuriousChime();
  };

  // Open generic Safe Mistake Coach library
  const handleOpenGenericCoach = () => {
    setCustomCoachTip(null);
    setCoachOpen(true);
    labAudio.playGlassClink();
  };

  // Award XP and optional badge
  const handleAwardXp = async (delta: number, badgeId?: string) => {
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ xpDelta: delta, badgeId }),
      });
      const data = await res.json();
      if (data.success && data.user) {
        setStudent(data.user);
        setRefreshTrigger((prev) => prev + 1);
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.85 },
          colors: ["#10b981", "#38bdf8", "#f59e0b"],
        });
      }
    } catch (err) {
      console.error("Failed to award XP:", err);
    }
  };

  const handleRecordSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Failed to log out:", err);
    }
    setStudent(null);
    labAudio.playGlassClink();
  };

  return (
    <div className="min-h-screen bg-transparent text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        lang={lang}
        onToggleLang={handleToggleLang}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        student={student}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenCoach={handleOpenGenericCoach}
        onLogout={handleLogout}
      />

      {/* Sub-Header Banner with NCTB Badge & Experiment Switchers */}
      <div className="border-b border-white/10 bg-slate-950/30 backdrop-blur-xl py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          {/* Active Lab Indicator */}
          <div className="flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-400 font-mono">
              {lang === "bn"
                ? "এনসিটিবি পাঠ্যক্রম: পদার্থবিজ্ঞান ও রসায়ন প্র্যাকটিক্যাল"
                : "NCTB Curriculum: Secondary & Higher Secondary Practical Lab"}
            </span>
          </div>

          {/* Sub-Experiment Switcher for Physics */}
          {activeTab === "physics" && (
            <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-white/15 text-xs font-semibold">
              <button
                onClick={() => {
                  setPhysicsSubLab("pendulum");
                  labAudio.playGlassClink();
                }}
                className={`px-3 py-1 rounded-lg transition ${
                  physicsSubLab === "pendulum"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {lang === "bn" ? "১. সরল দোলক (Pendulum)" : "1. Simple Pendulum"}
              </button>

              <button
                onClick={() => {
                  setPhysicsSubLab("ohms");
                  labAudio.playSparkSound();
                }}
                className={`px-3 py-1 rounded-lg transition ${
                  physicsSubLab === "ohms"
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {lang === "bn" ? "২. ওহমের সূত্র (Ohm's Law)" : "2. Ohm's Law Circuit"}
              </button>
            </div>
          )}

          {/* Sub-Experiment Switcher for Chemistry */}
          {activeTab === "chemistry" && (
            <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-white/15 text-xs font-semibold">
              <button
                onClick={() => {
                  setChemistrySubLab("titration");
                  labAudio.playGlassClink();
                }}
                className={`px-3 py-1 rounded-lg transition ${
                  chemistrySubLab === "titration"
                    ? "bg-teal-500/20 text-teal-300 border border-teal-500/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {lang === "bn" ? "১. প্রশমন টাইট্রেশন (Titration)" : "1. Neutralization Titration"}
              </button>

              <button
                onClick={() => {
                  setChemistrySubLab("flame");
                  labAudio.playSparkSound();
                }}
                className={`px-3 py-1 rounded-lg transition ${
                  chemistrySubLab === "flame"
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {lang === "bn" ? "২. বুনসেন শিখা পরীক্ষা (Flame Test)" : "2. Bunsen Flame Test"}
              </button>
            </div>
          )}

          {/* Sub-Experiment Switcher for Biology */}
          {activeTab === "biology" && (
            <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-white/15 text-xs font-semibold">
              <button
                onClick={() => {
                  setBiologySubLab("microscope");
                  labAudio.playGlassClink();
                }}
                className={`px-3 py-1 rounded-lg transition ${
                  biologySubLab === "microscope"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {lang === "bn" ? "১. অণুবীক্ষণ ও পেঁয়াজ কোষ (Microscope)" : "1. Microscope Onion Peel"}
              </button>

              <button
                onClick={() => {
                  setBiologySubLab("photosynthesis");
                  labAudio.playSparkSound();
                }}
                className={`px-3 py-1 rounded-lg transition ${
                  biologySubLab === "photosynthesis"
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {lang === "bn" ? "২. হাইড্রিলা সালোকসংশ্লেষণ (Photosynthesis)" : "2. Hydrilla Photosynthesis"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Physics Lab View */}
        {activeTab === "physics" && (
          <div>
            {physicsSubLab === "pendulum" ? (
              <SimplePendulumLab
                lang={lang}
                onRecordSuccess={handleRecordSuccess}
                onOpenCoachWithTip={handleOpenCoachWithTip}
              />
            ) : (
              <OhmsLawLab
                lang={lang}
                onRecordSuccess={handleRecordSuccess}
                onOpenCoachWithTip={handleOpenCoachWithTip}
              />
            )}
          </div>
        )}

        {/* Chemistry Lab View */}
        {activeTab === "chemistry" && (
          <div>
            {chemistrySubLab === "titration" ? (
              <AcidBaseTitrationLab
                lang={lang}
                onRecordSuccess={handleRecordSuccess}
                onOpenCoachWithTip={handleOpenCoachWithTip}
              />
            ) : (
              <FlameTestLab
                lang={lang}
                onRecordSuccess={handleRecordSuccess}
                onOpenCoachWithTip={handleOpenCoachWithTip}
              />
            )}
          </div>
        )}

        {/* Biology Lab View */}
        {activeTab === "biology" && (
          <div>
            {biologySubLab === "microscope" ? (
              <CompoundMicroscopeLab
                lang={lang}
                onRecordSuccess={handleRecordSuccess}
                onOpenCoachWithTip={handleOpenCoachWithTip}
              />
            ) : (
              <PhotosynthesisLab
                lang={lang}
                onRecordSuccess={handleRecordSuccess}
                onOpenCoachWithTip={handleOpenCoachWithTip}
              />
            )}
          </div>
        )}

        {/* Digital Lab Notebook View */}
        {activeTab === "notebook" && (
          <DigitalNotebook
            lang={lang}
            student={student}
            refreshTrigger={refreshTrigger}
          />
        )}

        {/* Badges & XP Rewards Dashboard */}
        {activeTab === "rewards" && (
          <RewardCenter
            lang={lang}
            student={student}
            refreshTrigger={refreshTrigger}
          />
        )}

        {/* Teacher & Parent Weekly Report */}
        {activeTab === "report" && (
          <WeeklyReport
            lang={lang}
            student={student}
            refreshTrigger={refreshTrigger}
          />
        )}

        {/* Flutter Architecture Blueprint & Code Hub */}
        {activeTab === "flutter-hub" && <FlutterBlueprintHub lang={lang} />}

        {/* API Explorer & Documentation Console */}
        {activeTab === "api-explorer" && <ApiExplorer lang={lang} />}

        {/* Production Deployment Hub & Release Matrix */}
        {activeTab === "deploy-hub" && <DeploymentHub lang={lang} />}
      </main>

      {/* Safe Mistake Coach Modal */}
      <SafeMistakeCoach
        lang={lang}
        isOpen={coachOpen}
        onClose={() => setCoachOpen(false)}
        customTip={customCoachTip}
        onAwardXp={handleAwardXp}
      />

      {/* Footer */}
      <footer className="border-t border-white/10 bg-slate-950/35 backdrop-blur-xl text-xs text-slate-400 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-200">বিজ্ঞানাগার (BigyanLab BD)</span>
            <span>•</span>
            <span>NCTB Virtual Science Laboratory for Bangladesh</span>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-slate-500">
            <span>Class 9-12 Physics & Chemistry</span>
            <span>Zero-Fear Experimentation</span>
            <span>Offline-First Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
