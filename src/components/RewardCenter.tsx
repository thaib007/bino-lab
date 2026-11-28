"use client";

import React, { useState, useEffect } from "react";
import {
  Award,
  Sparkles,
  Flame,
  ShieldCheck,
  Atom,
  FlaskConical,
  ShieldAlert,
  Info,
  CheckCircle2,
  Lock,
  Leaf,
  Dna,
} from "lucide-react";
import { Language, StudentProfile, BadgeItem } from "@/types";
import { t } from "@/lib/translations";
import { labAudio } from "@/lib/audio";
import { AccountPrompt } from "@/components/AccountPrompt";

interface RewardCenterProps {
  lang: Language;
  student: StudentProfile | null;
  refreshTrigger?: number;
}

export const RewardCenter: React.FC<RewardCenterProps> = ({
  lang,
  student,
  refreshTrigger,
}) => {
  const currentT = t[lang];
  const [allBadges, setAllBadges] = useState<BadgeItem[]>([]);
  const [selectedBadge, setSelectedBadge] = useState<BadgeItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Fetch badges from API
  useEffect(() => {
    async function loadBadges() {
      setIsLoading(true);
      try {
        const res = await fetch("/api/badges");
        const data = await res.json();
        if (data.success && data.badges) {
          setAllBadges(data.badges);
        }
      } catch (err) {
        console.error("Failed to load badges:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadBadges();
  }, [refreshTrigger]);

  const currentXp = student?.xp ?? 0;
  const nextLevelXp = currentXp < 350 ? 350 : currentXp < 600 ? 600 : currentXp < 1000 ? 1000 : 1500;
  const progressPercent = Math.min(100, Math.round((currentXp / nextLevelXp) * 100));

  const renderBadgeIcon = (iconName: string) => {
    switch (iconName) {
      case "Atom":
        return <Atom className="w-6 h-6 text-emerald-400" />;
      case "FlaskConical":
        return <FlaskConical className="w-6 h-6 text-teal-400" />;
      case "ShieldAlert":
        return <ShieldAlert className="w-6 h-6 text-amber-400" />;
      case "Sparkles":
        return <Sparkles className="w-6 h-6 text-purple-400" />;
      case "Flame":
        return <Flame className="w-6 h-6 text-orange-400" />;
      case "Leaf":
        return <Leaf className="w-6 h-6 text-emerald-400" />;
      case "Dna":
        return <Dna className="w-6 h-6 text-purple-400" />;
      default:
        return <ShieldCheck className="w-6 h-6 text-cyan-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {!student && <AccountPrompt lang={lang} />}
      {/* Header Banner */}
      <div className="bg-slate-800/80 rounded-2xl p-5 border border-amber-500/20 shadow-xl backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">
              <Award className="w-4 h-4" />
              <span>Bangladeshi Scientist Gamification System</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {currentT.scientistBadges}
            </h2>
            <p className="text-sm text-slate-300 mt-1">{currentT.badgesDesc}</p>
          </div>

          {/* Streak Flame Pill */}
          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 shadow-lg">
            <Flame className="w-6 h-6 text-amber-400 animate-pulse" />
            <div>
              <span className="text-sm font-bold block">
                {student?.streakDays ?? 0} {lang === "bn" ? "দিনের স্ট্রিক 🔥" : "Day Streak 🔥"}
              </span>
              <span className="text-[10px] text-amber-400/80">
                {lang === "bn" ? "প্রতিদিনের ধারাবাহিক পরীক্ষণ" : "Consistent Lab Practice"}
              </span>
            </div>
          </div>
        </div>

        {/* Level Progression Bar */}
        <div className="mt-5 p-4 rounded-xl bg-slate-900/90 border border-slate-700/80">
          <div className="flex items-center justify-between text-xs mb-1.5 font-mono">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">{lang === "bn" ? "বর্তমান পদবী:" : "Current Rank:"}</span>
              <span className="text-amber-400 font-bold">{student?.level || (lang === "bn" ? "অতিথি" : "Guest")}</span>
            </div>
            <span className="text-emerald-400 font-bold">
              {currentXp} / {nextLevelXp} XP ({progressPercent}%)
            </span>
          </div>

          <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-emerald-400 to-teal-400 rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {allBadges.map((badge) => (
          <div
            key={badge.id}
            onClick={() => {
              setSelectedBadge(badge);
              labAudio.playGlassClink();
            }}
            className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between ${
              badge.unlocked
                ? "bg-slate-900/90 border-amber-500/40 hover:border-amber-400 shadow-lg hover:scale-[1.02]"
                : "bg-slate-900/40 border-slate-800 opacity-60 hover:opacity-80"
            }`}
          >
            {/* Top row with icon & status */}
            <div className="flex items-start justify-between mb-3">
              <div
                className={`p-3 rounded-2xl border ${
                  badge.unlocked
                    ? "bg-amber-500/15 border-amber-500/30"
                    : "bg-slate-800 border-slate-700"
                }`}
              >
                {renderBadgeIcon(badge.icon)}
              </div>

              {badge.unlocked ? (
                <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{lang === "bn" ? "অর্জিত" : "Unlocked"}</span>
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
                  <Lock className="w-3.5 h-3.5" />
                  <span>{lang === "bn" ? "লক করা" : "Locked"}</span>
                </span>
              )}
            </div>

            {/* Badge Title & Short Description */}
            <div>
              <h3 className="text-sm font-bold text-white mb-1">
                {lang === "bn" ? badge.nameBn : badge.nameEn}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {lang === "bn" ? badge.descriptionBn : badge.descriptionEn}
              </p>
            </div>

            {/* XP Bonus Pill */}
            <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
              <span className="text-slate-500 uppercase">{badge.category}</span>
              <span className="text-amber-400 font-semibold">+{badge.xpBonus} XP</span>
            </div>
          </div>
        ))}
      </div>

      {/* Badge Inspect Modal */}
      {selectedBadge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-amber-500/40 rounded-3xl max-w-md w-full p-6 shadow-2xl relative text-center">
            <div className="w-16 h-16 rounded-3xl bg-amber-500/15 border border-amber-500/30 mx-auto flex items-center justify-center mb-4">
              {renderBadgeIcon(selectedBadge.icon)}
            </div>

            <h3 className="text-lg font-bold text-white mb-1">
              {lang === "bn" ? selectedBadge.nameBn : selectedBadge.nameEn}
            </h3>

            <span className="text-xs font-mono text-amber-400 block mb-3">
              +{selectedBadge.xpBonus} {currentT.xp} • {selectedBadge.category.toUpperCase()}
            </span>

            <p className="text-xs text-slate-300 leading-relaxed font-sans mb-6 bg-slate-950 p-4 rounded-xl border border-slate-800">
              {lang === "bn" ? selectedBadge.descriptionBn : selectedBadge.descriptionEn}
            </p>

            <button
              onClick={() => setSelectedBadge(null)}
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs transition"
            >
              {lang === "bn" ? "বন্ধ করুন" : "Close"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
