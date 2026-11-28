"use client";

import React, { useState } from "react";
import {
  Flame,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Beaker,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { Language } from "@/types";
import { t } from "@/lib/translations";
import { labAudio } from "@/lib/audio";
import confetti from "canvas-confetti";

interface FlameTestLabProps {
  lang: Language;
  onRecordSuccess?: () => void;
  onOpenCoachWithTip?: (titleBn: string, titleEn: string, causeBn: string, causeEn: string, tipBn: string, tipEn: string) => void;
}

export const FlameTestLab: React.FC<FlameTestLabProps> = ({
  lang,
  onRecordSuccess,
  onOpenCoachWithTip,
}) => {
  const currentT = t[lang];

  // Flame controls
  const [airCollarOpen, setAirCollarOpen] = useState<boolean>(true); // true = non-luminous blue, false = luminous yellow
  const [wireCleaned, setWireCleaned] = useState<boolean>(false);
  const [selectedSalt, setSelectedSalt] = useState<string | null>("nacl");
  const [isWireInFlame, setIsWireInFlame] = useState<boolean>(false);

  // Gas evolution reaction test
  const [gasActive, setGasActive] = useState<boolean>(false);
  const [limewaterMilky, setLimewaterMilky] = useState<boolean>(false);

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Salt specs
  const salts = [
    {
      id: "nacl",
      nameBn: "সোডিয়াম ক্লোরাইড (NaCl)",
      nameEn: "Sodium Chloride (NaCl)",
      ion: "Na⁺ ক্যাটায়ন",
      colorBn: "তীব্র সোনালী হলুদ (Golden Yellow)",
      flameRgba: "rgba(245, 158, 11, 0.95)",
      flameGlow: "0 0 45px rgba(245, 158, 11, 0.8)",
      wavelength: "589 nm",
    },
    {
      id: "cuso4",
      nameBn: "কপার সালফেট (CuSO₄)",
      nameEn: "Copper Sulphate (CuSO₄)",
      ion: "Cu²⁺ ক্যাটায়ন",
      colorBn: "নীলাভ সবুজ (Emerald Green/Blue)",
      flameRgba: "rgba(16, 185, 129, 0.9)",
      flameGlow: "0 0 45px rgba(16, 185, 129, 0.8)",
      wavelength: "510 nm",
    },
    {
      id: "kno3",
      nameBn: "পটাশিয়াম নাইট্রেট (KNO₃)",
      nameEn: "Potassium Nitrate (KNO₃)",
      ion: "K⁺ ক্যাটায়ন",
      colorBn: "হালকা বেগুনী / লাইলাক (Lilac Violet)",
      flameRgba: "rgba(168, 85, 247, 0.9)",
      flameGlow: "0 0 45px rgba(168, 85, 247, 0.8)",
      wavelength: "766 nm",
    },
    {
      id: "bacl2",
      nameBn: "বেরিয়াম ক্লোরাইড (BaCl₂)",
      nameEn: "Barium Chloride (BaCl₂)",
      ion: "Ba²⁺ ক্যাটায়ন",
      colorBn: "কাঁচা আপেলের মতো সবুজ (Apple Green)",
      flameRgba: "rgba(132, 204, 22, 0.9)",
      flameGlow: "0 0 45px rgba(132, 204, 22, 0.8)",
      wavelength: "524 nm",
    },
    {
      id: "cacl2",
      nameBn: "ক্যালসিয়াম ক্লোরাইড (CaCl₂)",
      nameEn: "Calcium Chloride (CaCl₂)",
      ion: "Ca²⁺ ক্যাটায়ন",
      colorBn: "ইটের মতো লাল (Brick Red)",
      flameRgba: "rgba(239, 68, 68, 0.9)",
      flameGlow: "0 0 45px rgba(239, 68, 68, 0.8)",
      wavelength: "622 nm",
    },
  ];

  const currentSalt = salts.find((s) => s.id === selectedSalt);

  // Clean wire in conc HCl
  const handleCleanWire = () => {
    setWireCleaned(true);
    labAudio.playGlassClink();
  };

  // Hold wire in flame
  const handleHoldInFlame = () => {
    if (!airCollarOpen && onOpenCoachWithTip) {
      onOpenCoachWithTip(
        "অনুজ্জ্বল বনাম উজ্জ্বল বুনসেন শিখা",
        "Luminous vs Non-luminous Bunsen Flame",
        "বার্নারের এয়ার কলার বন্ধ রেখে উজ্জ্বল হলুদ শিখায় পরীক্ষা করা হয়েছে।",
        "Air collar was closed producing a yellow sooty luminous flame.",
        "শিখা পরীক্ষার জন্য সর্বদা এয়ার কলার খুলে অনুজ্জ্বল গর্জনরত নীল শিখা (Non-luminous blue flame) ব্যবহার করতে হয়! উজ্জ্বল হলুদ শিখায় অপূর্ণ দহনের ফলে কার্বনের কালি (soot) প্ল্যাটিনাম তারে জমে লবণের আসল বর্ণালী ঢেকে দেয়।",
        "Always open the air collar for a roaring non-luminous blue flame. Yellow luminous flames deposit carbon soot on platinum wire, masking spectral emission lines!"
      );
    }

    setIsWireInFlame(true);
    labAudio.playSparkSound();
    setTimeout(() => {
      setIsWireInFlame(false);
    }, 4000);
  };

  // Run Gas Evolution reaction
  const handleRunGasReaction = () => {
    setGasActive(true);
    labAudio.playDropSound();
    setTimeout(() => {
      setLimewaterMilky(true);
      labAudio.playSuccessFanfare();
    }, 2500);
  };

  // Record to Digital Lab Notebook
  const handleRecordToNotebook = async () => {
    if (!currentSalt) return;
    setIsSaving(true);
    try {
      const readingItem = {
        trial: Date.now() % 100,
        saltName: currentSalt.nameBn,
        identifiedCation: currentSalt.ion,
        flameColor: currentSalt.colorBn,
        emissionWavelength: currentSalt.wavelength,
        gasTest: limewaterMilky ? "CO₂ গ্যাস চুনের পানি ঘোলা করেছে" : "শিখা পরীক্ষা সম্পন্ন",
      };

      const res = await fetch("/api/notebook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experimentId: "flame_test",
          experimentTitle: currentT.flameTestTitle,
          subject: "chemistry",
          notes: `বুনসেন বার্নারের অনুজ্জ্বল শিখায় ${currentSalt.nameBn} এর শিখা পরীক্ষা ও বর্ণালী নিঃসরণ পর্যবেক্ষণ।`,
          readings: [readingItem],
          calculatedResult: `শনাক্তকৃত ক্যাটায়ন: ${currentSalt.ion} (${currentSalt.colorBn})`,
          standardValue: currentSalt.colorBn,
          percentageError: 0,
        }),
      });

      if (res.ok) {
        setSaveSuccess(true);
        labAudio.playSuccessFanfare();
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.8 },
          colors: ["#f59e0b", "#10b981", "#a855f7"],
        });
        setTimeout(() => setSaveSuccess(false), 3000);
        if (onRecordSuccess) onRecordSuccess();
      }
    } catch (err) {
      console.error("Failed to save to notebook:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Experiment Header */}
      <div className="bg-slate-800/80 rounded-2xl p-5 border border-amber-500/20 shadow-xl backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 uppercase tracking-wider mb-1">
              <span>{currentT.chemistryTab}</span>
              <span>•</span>
              <span>NCTB Qualitative Chemistry</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {currentT.flameTestTitle}
            </h2>
            <p className="text-sm text-slate-300 mt-1">{currentT.flameTestSubtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setWireCleaned(false);
                setIsWireInFlame(false);
                setGasActive(false);
                setLimewaterMilky(false);
                labAudio.playGlassClink();
              }}
              className="p-2 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-slate-300 border border-slate-600 transition"
              title={currentT.resetLab}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Bunsen Burner & Platinum Wire Viewport (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl flex flex-col items-center justify-between min-h-[420px] relative">
          <div className="w-full flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800 font-mono">
            <span className="flex items-center gap-1.5 text-amber-400">
              <Flame className="w-4 h-4" />
              {lang === "bn" ? "বুনসেন বার্নার শিখা পরীক্ষা" : "Bunsen Flame Spectra"}
            </span>

            <span className="text-[11px] text-slate-400">
              {airCollarOpen ? (lang === "bn" ? "নীল অনুজ্জ্বল শিখা" : "Non-luminous Blue") : (lang === "bn" ? "হলুদ উজ্জ্বল শিখা" : "Luminous Yellow")}
            </span>
          </div>

          {/* Central Bunsen Burner Stage */}
          <div className="relative w-full flex flex-col items-center justify-center my-auto py-6">
            {/* Animated Flame */}
            <div className="relative flex flex-col items-center mb-1">
              {/* Outer flame plume */}
              <div
                className="w-16 h-28 rounded-t-full transition-all duration-300 relative overflow-hidden flex items-end justify-center"
                style={{
                  backgroundColor: isWireInFlame && currentSalt
                    ? currentSalt.flameRgba
                    : airCollarOpen
                    ? "rgba(59, 130, 246, 0.75)"
                    : "rgba(245, 158, 11, 0.85)",
                  boxShadow: isWireInFlame && currentSalt
                    ? currentSalt.flameGlow
                    : airCollarOpen
                    ? "0 0 35px rgba(59, 130, 246, 0.6)"
                    : "0 0 35px rgba(245, 158, 11, 0.7)",
                }}
              >
                {/* Inner flame core */}
                <div
                  className="w-8 h-16 rounded-t-full mb-1"
                  style={{
                    backgroundColor: airCollarOpen ? "#93c5fd" : "#fef08a",
                  }}
                />
              </div>

              {/* Platinum Wire Loop held in flame */}
              {isWireInFlame && (
                <div className="absolute top-10 -right-12 flex items-center animate-pulse">
                  <div className="w-20 h-1 bg-slate-400 rounded-l" />
                  <div
                    className="w-5 h-5 rounded-full border-2 border-white shadow-lg"
                    style={{
                      borderColor: currentSalt?.flameRgba || "#ffffff",
                    }}
                  />
                </div>
              )}
            </div>

            {/* Bunsen Chimney Tube */}
            <div className="w-7 h-24 bg-gradient-to-r from-slate-600 via-slate-400 to-slate-700 rounded-t-sm shadow-md" />

            {/* Air Collar Ring */}
            <div
              onClick={() => setAirCollarOpen(!airCollarOpen)}
              className="w-9 h-6 bg-slate-500 rounded border border-slate-400 cursor-pointer flex items-center justify-center shadow"
              title="Click to toggle Air Collar"
            >
              <div
                className={`w-3 h-3 rounded-full transition-colors ${
                  airCollarOpen ? "bg-cyan-400" : "bg-slate-800"
                }`}
              />
            </div>

            {/* Burner Base */}
            <div className="w-24 h-5 bg-slate-700 rounded-xl border border-slate-600 shadow-xl mt-1" />
          </div>

          {/* Flame Spectral Result Readout */}
          {isWireInFlame && currentSalt && (
            <div className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono text-xs animate-fadeIn">
              <span className="text-slate-300">{lang === "bn" ? "নিঃসরণ বর্ণালী:" : "Spectral Emission:"} </span>
              <span className="font-bold text-amber-300">{currentSalt.colorBn}</span>
              <span className="text-slate-500 ml-2">({currentSalt.wavelength})</span>
            </div>
          )}
        </div>

        {/* Right: Salt Selection & Gas Evolution Bench (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Salt Sample Palette */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 shadow-lg space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Beaker className="w-4 h-4 text-amber-400" />
              <span>{currentT.saltSamples}</span>
            </h3>

            <div className="space-y-1.5">
              {salts.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    setSelectedSalt(s.id);
                    labAudio.playGlassClink();
                  }}
                  className={`w-full p-2 rounded-xl text-left text-xs transition border flex items-center justify-between ${
                    selectedSalt === s.id
                      ? "bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold"
                      : "bg-slate-700/40 text-slate-300 border-slate-700 hover:bg-slate-700"
                  }`}
                >
                  <span>{s.nameBn}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 font-mono text-slate-400">
                    {s.ion}
                  </span>
                </button>
              ))}
            </div>

            {/* Wire Actions */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-700">
              <button
                onClick={handleCleanWire}
                className={`py-2 px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition border ${
                  wireCleaned
                    ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                    : "bg-slate-700 text-slate-300 border-slate-600 hover:bg-slate-600"
                }`}
              >
                <span>{wireCleaned ? (lang === "bn" ? "তার পরিষ্কার ✓" : "Cleaned ✓") : currentT.cleanWireHCl}</span>
              </button>

              <button
                onClick={handleHoldInFlame}
                className="py-2 px-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white text-xs font-bold transition shadow"
              >
                <span>{lang === "bn" ? "শিখায় ধরুন" : "Expose to Flame"}</span>
              </button>
            </div>
          </div>

          {/* Gas Evolution Reaction Mini-Bench */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>{lang === "bn" ? "কার্বনেট গ্যাস নিঃসরণ পরীক্ষা (CO₂)" : "Carbonate Gas Test (CO₂)"}</span>
              </h4>
              <span className="text-[10px] text-cyan-400 font-mono">CaCO₃ + HCl</span>
            </div>

            <p className="text-[11px] text-slate-300">
              {lang === "bn"
                ? "ক্যালসিয়াম কার্বনেটে লঘু HCl যোগ করলে CO₂ বুদবুদ সৃষ্টি হয় যা চুনের পানি ঘোলা করে।"
                : "CaCO₃ reacting with dil. HCl liberates brisk CO₂ effervescence, turning limewater milky."}
            </p>

            <div className="flex items-center justify-between gap-3">
              <button
                onClick={handleRunGasReaction}
                className="flex-1 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-semibold transition"
              >
                {lang === "bn" ? "এসিড যোগ করুন ও গ্যাস দেখুন" : "Add Acid & Detect Gas"}
              </button>

              <div className="flex items-center gap-1.5 text-xs font-mono text-slate-300">
                <span>{lang === "bn" ? "চুনের পানি:" : "Limewater:"}</span>
                <span className={limewaterMilky ? "text-amber-300 font-bold" : "text-slate-500"}>
                  {limewaterMilky ? (lang === "bn" ? "ঘোলা (Milky ✓)" : "Milky ✓") : (lang === "bn" ? "স্বচ্ছ" : "Clear")}
                </span>
              </div>
            </div>
          </div>

          {/* Record to Notebook Action Button */}
          <button
            onClick={handleRecordToNotebook}
            disabled={isSaving}
            className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-lg ${
              saveSuccess
                ? "bg-amber-600 text-white shadow-amber-500/30"
                : "bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white shadow-amber-500/20"
            }`}
          >
            {saveSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-amber-200" />
                <span>{lang === "bn" ? "ল্যাব খাতায় সংরক্ষিত (+৫০ XP)" : "Saved to Notebook (+50 XP)"}</span>
              </>
            ) : isSaving ? (
              <span>{currentT.recording}</span>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>{currentT.recordToNotebook}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
