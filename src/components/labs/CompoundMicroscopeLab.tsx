"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Eye,
  Sliders,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Droplets,
  ZoomIn,
  AlertTriangle,
  Layers,
  Info,
} from "lucide-react";
import { Language } from "@/types";
import { t } from "@/lib/translations";
import { labAudio } from "@/lib/audio";
import confetti from "canvas-confetti";

interface CompoundMicroscopeLabProps {
  lang: Language;
  onRecordSuccess?: () => void;
  onOpenCoachWithTip?: (
    titleBn: string,
    titleEn: string,
    causeBn: string,
    causeEn: string,
    tipBn: string,
    tipEn: string
  ) => void;
}

export const CompoundMicroscopeLab: React.FC<CompoundMicroscopeLabProps> = ({
  lang,
  onRecordSuccess,
  onOpenCoachWithTip,
}) => {
  const currentT = t[lang];

  // Specimen choice
  const [specimen, setSpecimen] = useState<"onion" | "stomata">("onion");

  // Lens & Magnification
  const [objectiveLens, setObjectiveLens] = useState<10 | 40>(10);
  const eyepieceMagnification = 10;
  const totalMagnification = eyepieceMagnification * objectiveLens;

  // Focusing Knobs
  const [coarseFocus, setCoarseFocus] = useState<number>(50); // 0 to 100, ideal ~50
  const [fineFocus, setFineFocus] = useState<number>(50); // 0 to 100, ideal ~50
  const [diaphragmLight, setDiaphragmLight] = useState<number>(75); // 20 to 100%
  const [isStained, setIsStained] = useState<boolean>(true); // Safranin stain

  // Active Organelle Info Pin
  const [inspectedOrganelle, setInspectedOrganelle] = useState<string | null>(null);

  // Saving state
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Focus clarity calculation
  // Perfect focus is when coarse is around 50 and fine is around 50.
  // Higher objective lens (40x) is much more sensitive to coarse adjustments!
  const coarseDiff = Math.abs(coarseFocus - 50);
  const fineDiff = Math.abs(fineFocus - 50);

  const blurAmount =
    objectiveLens === 10
      ? (coarseDiff * 0.2 + fineDiff * 0.08)
      : (coarseDiff * 0.5 + fineDiff * 0.15);

  const isSharp = blurAmount <= 1.8;

  // Safe Mistake Coach Trigger: using coarse focus heavily while in 40x high power
  useEffect(() => {
    if (objectiveLens === 40 && Math.abs(coarseFocus - 50) > 35 && onOpenCoachWithTip) {
      onOpenCoachWithTip(
        "উচ্চ বিবর্ধনে স্থূল সন্নিবেশন ব্যবহারের ঝুঁকি",
        "High Power Lens & Coarse Focus Hazard",
        "৪০x উচ্চ ক্ষমতা অবজেক্টিভ লেন্সে স্থূল সন্নিবেশন (Coarse focus) অতিরিক্ত ঘোরানো হয়েছে।",
        "Rotated coarse adjustment knob vigorously under 40x high power objective.",
        "৪০x বা ১০০x অবজেক্টিভ লেন্স স্লাইডের খুব কাছাকাছি অবস্থান করে। উচ্চ ক্ষমতায় স্থূল সন্নিবেশন ঘোরালে ধাতব লেন্স স্লাইডের কাচের কভার স্লিপে সজোরে আঘাত করে ভেঙে যেতে পারে! সঠিক নিয়ম: উচ্চ ক্ষমতায় কেবল সূক্ষ্ম সন্নিবেশন (Fine adjustment knob) ব্যবহার করতে হয়।",
        "High power objectives (40x/100x) have extremely short working distance. Aggressive coarse adjustment will crash the heavy glass lens directly into the fragile cover slip, shattering the prepared mount! Always switch strictly to the Fine Focus knob under high power."
      );
    }
  }, [coarseFocus, objectiveLens, onOpenCoachWithTip]);

  // Handle Record to Digital Lab Notebook
  const handleRecordToNotebook = async () => {
    setIsSaving(true);
    try {
      const readingItem = {
        trial: Date.now() % 100,
        specimen: specimen === "onion" ? "পেঁয়াজের শল্কপত্রের এপিডার্মিস (Onion Peel)" : "পাতার এপিডার্মিস পত্ররন্ধ্র (Leaf Stomata)",
        eyepiece: `${eyepieceMagnification}x`,
        objective: `${objectiveLens}x`,
        totalMagnification: `${totalMagnification}x`,
        stainUsed: isStained ? "সাফ্রানিন রঞ্জক (Safranin O)" : "অরঞ্জিত (Unstained)",
        observedFeatures: specimen === "onion"
          ? "স্পষ্ট আয়তাকার কোষ প্রাচীর, একপাশে সংকুচিত নিউক্লিয়াস ও বৃহৎ কোষ গহ্বর"
          : "বৃক্কাকার দুটি রক্ষীকোষ (Guard cells), পত্ররন্ধ্র ছিদ্র ও ক্লোরোপ্লাস্ট",
      };

      const res = await fetch("/api/notebook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experimentId: "microscope_onion",
          experimentTitle: currentT.microscopeTitle,
          subject: "biology",
          notes: `যৌগিক অনুবীক্ষণ যন্ত্রের সাহায্যে ${totalMagnification}x বিবর্ধনে ${specimen === "onion" ? "পেঁয়াজের ত্বক" : "পত্ররন্ধ্র"} পর্যবেক্ষণ। সাফ্রানিনের ব্যবহারে কোষীয় কাঠামো স্পষ্ট হয়েছে।`,
          readings: [readingItem],
          calculatedResult: `মোট বিবর্ধন: ${totalMagnification}x। কোষ প্রাচীর, নিউক্লিয়াস ও সাইটোপ্লাজম সফলভাবে শনাক্তকৃত।`,
          standardValue: `${totalMagnification}x Optical Resolution`,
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
          colors: ["#10b981", "#ec4899", "#3b82f6"],
        });
        setTimeout(() => setSaveSuccess(false), 3000);
        if (onRecordSuccess) onRecordSuccess();
      }
    } catch (err) {
      console.error("Failed to save observation to notebook:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Experiment Header */}
      <div className="bg-slate-800/80 rounded-2xl p-5 border border-emerald-500/20 shadow-xl backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">
              <span>{currentT.biologyTab}</span>
              <span>•</span>
              <span>NCTB Cell Biology & Practical Microscopy</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {currentT.microscopeTitle}
            </h2>
            <p className="text-sm text-slate-300 mt-1">{currentT.microscopeSubtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setCoarseFocus(50);
                setFineFocus(50);
                setDiaphragmLight(75);
                setIsStained(true);
                setInspectedOrganelle(null);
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
        {/* Left: Eyepiece Circular Viewport (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl flex flex-col items-center justify-between relative overflow-hidden min-h-[460px]">
          {/* Eyepiece Header Stats */}
          <div className="w-full flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800 font-mono">
            <span className="flex items-center gap-2">
              <span className="text-emerald-400 font-bold">{currentT.magnification}:</span>
              <span className="text-white font-bold">{totalMagnification}x</span>
              <span className="text-slate-500">({eyepieceMagnification}x × {objectiveLens}x)</span>
            </span>

            <span className="flex items-center gap-2">
              <span className={isSharp ? "text-emerald-400 font-bold" : "text-amber-400"}>
                {isSharp ? (lang === "bn" ? "স্পষ্ট ফোকাস ✓" : "Sharp Focus ✓") : (lang === "bn" ? "অস্পষ্ট ফোকাস (ঘোরান)" : "Blurry Focus")}
              </span>
            </span>
          </div>

          {/* Central Circular Optical Eyepiece Viewport */}
          <div className="relative my-auto py-3 flex flex-col items-center">
            {/* Outer brass eyepiece ring */}
            <div className="w-72 h-72 sm:w-80 sm:h-80 rounded-full border-8 border-slate-800 shadow-[inset_0_0_40px_rgba(0,0,0,0.8),0_0_30px_rgba(16,185,129,0.15)] bg-slate-950 relative overflow-hidden flex items-center justify-center p-2">
              {/* Field of View Grid overlay (reticle) */}
              <div className="absolute inset-0 pointer-events-none border border-slate-800/40 rounded-full flex items-center justify-center z-20">
                <div className="w-full h-px bg-slate-700/20" />
                <div className="h-full w-px bg-slate-700/20 absolute" />
              </div>

              {/* Specimen Cellular Layer */}
              <div
                className="w-full h-full rounded-full transition-all duration-150 relative overflow-hidden flex items-center justify-center cursor-pointer"
                style={{
                  filter: `blur(${blurAmount}px) brightness(${diaphragmLight / 80}) contrast(${isStained ? 1.25 : 0.9})`,
                  backgroundColor: isStained
                    ? specimen === "onion" ? "#fdf2f8" : "#ecfdf5"
                    : "#f8fafc",
                }}
              >
                {/* Specimen 1: Onion Epidermal Cells (Brick-like plant cells with distinct nucleus) */}
                {specimen === "onion" ? (
                  <div className="w-full h-full flex flex-col justify-around p-2 select-none">
                    {[0, 1, 2, 3].map((row) => (
                      <div key={row} className="flex justify-around items-center h-16 border-b-2 border-slate-600/60 relative">
                        {[0, 1, 2].map((col) => {
                          const isSpecial = row === 1 && col === 1;
                          return (
                            <div
                              key={col}
                              onClick={() => {
                                setInspectedOrganelle(isSpecial ? "nucleus" : "cell_wall");
                                labAudio.playGlassClink();
                              }}
                              className={`flex-1 h-full border-r-2 border-slate-600/60 relative flex items-center justify-center p-2 transition hover:bg-pink-100/40 ${
                                isStained ? "bg-pink-200/50" : "bg-slate-200/30"
                              }`}
                            >
                              {/* Large Plant Vacuole */}
                              <div className="w-12 h-8 rounded-full border border-dashed border-pink-400/30 bg-white/40" />

                              {/* Prominent Plant Nucleus stained pink/red */}
                              <div
                                className={`w-4 h-4 rounded-full absolute transition-all ${
                                  isStained ? "bg-rose-700 shadow-sm" : "bg-slate-400"
                                } ${isSpecial ? "top-2 right-3 ring-2 ring-rose-400" : "bottom-2 left-4"}`}
                                title="নিউক্লিয়াস (Nucleus)"
                              />

                              {/* Cytoplasm granules */}
                              <div className="absolute inset-1 flex justify-around items-center pointer-events-none opacity-40">
                                <span className="w-1 h-1 bg-pink-500 rounded-full" />
                                <span className="w-1 h-1 bg-pink-600 rounded-full" />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                ) : (
                  /* Specimen 2: Leaf Epidermal Stomata & Guard Cells */
                  <div className="w-full h-full relative p-4 flex flex-wrap items-center justify-around select-none">
                    {[0, 1, 2, 3, 4].map((idx) => {
                      const isCenter = idx === 2;
                      return (
                        <div
                          key={idx}
                          onClick={() => {
                            setInspectedOrganelle(isCenter ? "stoma" : "guard_cell");
                            labAudio.playGlassClink();
                          }}
                          className={`w-14 h-14 rounded-full relative flex items-center justify-center m-2 cursor-pointer transition hover:scale-105 ${
                            isStained ? "bg-emerald-200/60" : "bg-slate-200/40"
                          }`}
                        >
                          {/* Kidney-shaped Guard Cell Pair */}
                          <div className="w-10 h-6 rounded-full border-2 border-emerald-700 bg-emerald-300/80 flex items-center justify-center shadow">
                            {/* Stomatal Pore Aperture */}
                            <div className="w-5 h-1.5 bg-slate-900 rounded-full" />
                          </div>

                          {/* Chloroplast Dots in Guard Cells */}
                          <div className="absolute top-1 left-2 w-1.5 h-1.5 bg-emerald-800 rounded-full" />
                          <div className="absolute bottom-1 right-2 w-1.5 h-1.5 bg-emerald-800 rounded-full" />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Informational Callout Badge over Eyepiece */}
              {isSharp && (
                <div className="absolute bottom-4 z-30 px-3 py-1 rounded-full bg-slate-900/90 border border-emerald-500/40 text-emerald-300 text-[10px] font-mono shadow-lg flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    {specimen === "onion" ? (lang === "bn" ? "পেঁয়াজের কোষ প্রাচীর ও নিউক্লিয়াস স্পষ্ট" : "Cell wall & nucleus visible") : (lang === "bn" ? "রক্ষীকোষ ও পত্ররন্ধ্র স্পষ্ট" : "Guard cells & pore visible")}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Organelle Inspector Info Box */}
          <div className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
            <span className="text-emerald-400 font-bold">
              {inspectedOrganelle === "nucleus"
                ? "🔬 নিউক্লিয়াস (Nucleus):"
                : inspectedOrganelle === "cell_wall"
                ? "🔬 কোষ প্রাচীর (Cell Wall):"
                : inspectedOrganelle === "guard_cell"
                ? "🔬 রক্ষীকোষ (Guard Cells):"
                : inspectedOrganelle === "stoma"
                ? "🔬 পত্ররন্ধ্র ছিদ্র (Stomatal Pore):"
                : "💡 " + (lang === "bn" ? "কোষীয় অঙ্গাণুতে ক্লিক করে তথ্য জানুন" : "Click any cell to inspect organelle")}
            </span>
            <span className="text-slate-400 text-[11px] truncate max-w-xs">
              {inspectedOrganelle === "nucleus"
                ? (lang === "bn" ? "সাফ্রানিনে গাঢ় লাল/গোলাপি রঞ্জিত, বংশগতির তথ্যবাহী ডিএনএ ধারণ করে।" : "Deeply stained by Safranin, contains genetic DNA.")
                : inspectedOrganelle === "cell_wall"
                ? (lang === "bn" ? "সেলুলোজ নির্মিত অনমনীয় প্রাচীর যা উদ্ভিদ কোষকে দৃঢ়তা দেয়।" : "Rigid cellulose boundary providing structural turgor.")
                : inspectedOrganelle === "guard_cell"
                ? (lang === "bn" ? "বৃক্কাকার দুটি কোষ যাদের স্ফীতি পত্ররন্ধ্র খোলা ও বন্ধ নিয়ন্ত্রণ করে।" : "Kidney-shaped cells regulating stomatal opening.")
                : inspectedOrganelle === "stoma"
                ? (lang === "bn" ? "গ্যাস বিনিময় (CO₂/O₂) ও প্রস্বেদনে বাষ্প নির্গমন ছিদ্র।" : "Pore for gas exchange and transpirational vapor.")
                : (lang === "bn" ? "অঙ্গাণুর উপর ক্লিক করুন" : "Click to view description")}
            </span>
          </div>
        </div>

        {/* Right: Controls, Focusing Knobs & Notebook Recording (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Specimen & Lens Card */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 shadow-lg space-y-3">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-emerald-400" />
              <span>{lang === "bn" ? "নমুনা স্লাইড ও অবজেক্টিভ লেন্স" : "Slide Specimen & Objective"}</span>
            </h3>

            {/* Specimen Switcher */}
            <div>
              <span className="text-xs text-slate-300 block mb-1">
                {lang === "bn" ? "নমুনা স্লাইড নির্বাচন:" : "Select Specimen Mount:"}
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => {
                    setSpecimen("onion");
                    labAudio.playGlassClink();
                  }}
                  className={`p-2 rounded-xl border text-left transition ${
                    specimen === "onion"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold"
                      : "bg-slate-700/40 text-slate-300 border-slate-700 hover:bg-slate-700"
                  }`}
                >
                  🌱 {lang === "bn" ? "পেঁয়াজের ত্বক (Onion Peel)" : "Onion Peel"}
                </button>

                <button
                  onClick={() => {
                    setSpecimen("stomata");
                    labAudio.playGlassClink();
                  }}
                  className={`p-2 rounded-xl border text-left transition ${
                    specimen === "stomata"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold"
                      : "bg-slate-700/40 text-slate-300 border-slate-700 hover:bg-slate-700"
                  }`}
                >
                  🍃 {lang === "bn" ? "পাতার পত্ররন্ধ্র (Stomata)" : "Leaf Stomata"}
                </button>
              </div>
            </div>

            {/* Objective Lens Turret */}
            <div>
              <span className="text-xs text-slate-300 block mb-1">
                {currentT.objectiveLens}:
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  onClick={() => {
                    setObjectiveLens(10);
                    labAudio.playSparkSound();
                  }}
                  className={`p-2 rounded-xl border text-center transition ${
                    objectiveLens === 10
                      ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40 font-bold"
                      : "bg-slate-700/40 text-slate-300 border-slate-700 hover:bg-slate-700"
                  }`}
                >
                  ১০x নিম্ন ক্ষমতা (100x Total)
                </button>

                <button
                  onClick={() => {
                    setObjectiveLens(40);
                    labAudio.playSparkSound();
                  }}
                  className={`p-2 rounded-xl border text-center transition ${
                    objectiveLens === 40
                      ? "bg-purple-500/20 text-purple-300 border-purple-500/40 font-bold"
                      : "bg-slate-700/40 text-slate-300 border-slate-700 hover:bg-slate-700"
                  }`}
                >
                  ৪০x উচ্চ ক্ষমতা (400x Total)
                </button>
              </div>
            </div>

            {/* Stain Toggle */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-700">
              <span className="text-xs text-slate-300">{currentT.staining}</span>
              <button
                onClick={() => {
                  setIsStained(!isStained);
                  labAudio.playDropSound();
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                  isStained
                    ? "bg-pink-500/20 text-pink-300 border border-pink-500/40"
                    : "bg-slate-700 text-slate-400 border border-slate-600"
                }`}
              >
                {isStained ? (lang === "bn" ? "সাফ্রানিন রঞ্জিত ✓" : "Stained ✓") : (lang === "bn" ? "অরঞ্জিত" : "Unstained")}
              </button>
            </div>
          </div>

          {/* Knobs Card: Coarse & Fine Focus Adjustment */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 shadow-lg space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <span>{lang === "bn" ? "ফোকাসিং নব ও আলো নিয়ন্ত্রণ" : "Focus Knobs & Iris Diaphragm"}</span>
            </h3>

            {/* Coarse Focus Knob */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1 font-mono">
                <span>{currentT.coarseFocus}</span>
                <span className="text-emerald-400 font-bold">{coarseFocus}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="90"
                value={coarseFocus}
                onChange={(e) => setCoarseFocus(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {lang === "bn" ? "*১০x লেন্সের জন্য মূল ফোকাস সমন্বয় নব" : "*Primary adjustment for 10x lens"}
              </span>
            </div>

            {/* Fine Focus Knob */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1 font-mono">
                <span>{currentT.fineFocus}</span>
                <span className="text-cyan-400 font-bold">{fineFocus}%</span>
              </div>
              <input
                type="range"
                min="20"
                max="80"
                value={fineFocus}
                onChange={(e) => setFineFocus(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {lang === "bn" ? "*৪০x লেন্সে স্পষ্ট কোষ প্রাচীর দেখতে সূক্ষ্ম নব ঘোরান" : "*Fine-tune for crisp cell boundary"}
              </span>
            </div>

            {/* Light Iris Diaphragm */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1 font-mono">
                <span>{currentT.lightDiaphragm}</span>
                <span className="text-amber-400 font-bold">{diaphragmLight}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="100"
                value={diaphragmLight}
                onChange={(e) => setDiaphragmLight(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>
          </div>

          {/* Record to Digital Lab Notebook Action Button */}
          <button
            onClick={handleRecordToNotebook}
            disabled={isSaving}
            className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-lg ${
              saveSuccess
                ? "bg-emerald-600 text-white shadow-emerald-500/30"
                : "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-500/20"
            }`}
          >
            {saveSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                <span>{lang === "bn" ? "ল্যাব খাতায় সংরক্ষিত (+৫০ XP)" : "Saved to Notebook (+50 XP)"}</span>
              </>
            ) : isSaving ? (
              <span>{currentT.recording}</span>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-emerald-200" />
                <span>{currentT.recordToNotebook}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
