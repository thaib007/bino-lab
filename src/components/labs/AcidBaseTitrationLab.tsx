"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  FlaskConical,
  Droplets,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Info,
  Beaker,
  ShieldCheck,
  Flame,
} from "lucide-react";
import { Language } from "@/types";
import { t } from "@/lib/translations";
import { labAudio } from "@/lib/audio";
import confetti from "canvas-confetti";

interface AcidBaseTitrationLabProps {
  lang: Language;
  onRecordSuccess?: () => void;
  onOpenCoachWithTip?: (titleBn: string, titleEn: string, causeBn: string, causeEn: string, tipBn: string, tipEn: string) => void;
}

export const AcidBaseTitrationLab: React.FC<AcidBaseTitrationLabProps> = ({
  lang,
  onRecordSuccess,
  onOpenCoachWithTip,
}) => {
  const currentT = t[lang];

  // Titration chemical parameters
  // Analyte in conical flask: 10 mL of 0.1M HCl
  const analyteVolMl = 10.0;
  const analyteMolarity = 0.1; // 0.1 M HCl (n = 1 mmol)
  const titrantMolarity = 0.1; // 0.1 M NaOH in burette

  // Burette state
  const [buretteVolumeAdded, setBuretteVolumeAdded] = useState<number>(0); // 0 to 25 mL
  const [isDripping, setIsDripping] = useState<boolean>(false);
  const [indicatorType, setIndicatorType] = useState<"phenolphthalein" | "methylOrange" | "bromothymol">("phenolphthalein");
  const [swirlActive, setSwirlActive] = useState<boolean>(true);

  // Live pH calculation
  // Total volume = 10 + V_added
  // Net moles:
  // if V_added < 10 mL: excess H+ = (10*0.1 - V*0.1) / (10 + V)
  // if V_added == 10 mL: pH = 7.0 (or ~8.2 for phenolphthalein equivalence)
  // if V_added > 10 mL: excess OH- = (V*0.1 - 10*0.1) / (10 + V)
  const calculatePH = (v: number): number => {
    const totalVol = analyteVolMl + v;
    const molesAcid = analyteVolMl * analyteMolarity;
    const molesBase = v * titrantMolarity;
    const diff = molesBase - molesAcid;

    if (Math.abs(diff) < 0.005) {
      return 7.0; // Equivalence point
    } else if (diff < 0) {
      // Excess acid
      const concH = Math.abs(diff) / totalVol;
      return Math.max(1.0, -Math.log10(concH));
    } else {
      // Excess base
      const concOH = diff / totalVol;
      const pOH = -Math.log10(concOH);
      return Math.min(13.0, 14.0 - pOH);
    }
  };

  const currentPH = calculatePH(buretteVolumeAdded);
  const isNeutralized = buretteVolumeAdded >= 9.9 && buretteVolumeAdded <= 10.3;
  const isOvershot = buretteVolumeAdded > 14.0;

  // Graph history for pH curve
  const [pHHistory, setPHHistory] = useState<Array<{ v: number; ph: number }>>([
    { v: 0, ph: 1.0 },
  ]);

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const phCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Trigger coach alert when overshot significantly
  useEffect(() => {
    if (isOvershot && onOpenCoachWithTip) {
      onOpenCoachWithTip(
        "টাইট্রেশনে অতিরিক্ত ক্ষারক যোগ (Overshoot)",
        "Titration Overshoot & Steep Inflection",
        "প্রশমন বিন্দু (১০ মিলি) অতিক্রম করে অতিরিক্ত ক্ষারক যোগ করা হয়েছে।",
        "Added base far beyond equivalence point without stopping at permanent pale pink.",
        "শক্তিশালী অম্ল ও ক্ষারকের টাইট্রেশনে প্রশমন বিন্দুর (pH ৭) ঠিক কাছাকাছি ১ ফোঁটা (০.০৫ মিলি) ক্ষারকের কারণে pH ৩ থেকে ১০ পর্যন্ত এক নিমেষে লাফিয়ে ওঠে! তাই ফ্লাস্কের রঙ হালকা গোলাপি হওয়ামাত্রই ব্যুরেটের চাবি বন্ধ করতে হয়।",
        "Near equivalence (pH 7), a single drop (0.05 mL) of 0.1M NaOH causes a steep pH jump from 4 to 10! Always stop dripping at the first permanent pale pink coloration."
      );
    }
  }, [isOvershot, onOpenCoachWithTip]);

  // Continuous drip loop
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isDripping) {
      interval = setInterval(() => {
        setBuretteVolumeAdded((prev) => {
          if (prev >= 25.0) {
            setIsDripping(false);
            return prev;
          }
          const next = Number((prev + 0.1).toFixed(2));
          labAudio.playDropSound();

          setPHHistory((history) => {
            if (history.some((p) => Math.abs(p.v - next) < 0.15)) return history;
            return [...history, { v: next, ph: calculatePH(next) }];
          });

          return next;
        });
      }, 120);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isDripping]);

  // Draw pH Curve Canvas
  useEffect(() => {
    const canvas = phCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const padLeft = 35;
    const padBottom = 25;
    const plotW = w - padLeft - 15;
    const plotH = h - padBottom - 15;

    // Grid lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
    ctx.lineWidth = 1;
    for (let ph = 0; ph <= 14; ph += 2) {
      const y = h - padBottom - (ph / 14) * plotH;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(w - 10, y);
      ctx.stroke();
    }

    // Neutral line pH = 7
    const neutralY = h - padBottom - (7 / 14) * plotH;
    ctx.strokeStyle = "rgba(52, 211, 153, 0.3)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padLeft, neutralY);
    ctx.lineTo(w - 10, neutralY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Axes
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padLeft, 10);
    ctx.lineTo(padLeft, h - padBottom);
    ctx.lineTo(w - 10, h - padBottom);
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = "#94a3b8";
    ctx.font = "9px monospace";
    ctx.fillText("pH", 10, 18);
    ctx.fillText("V(mL)", w - 35, h - padBottom + 18);

    // Plot pH titration sigmoidal curve
    const maxV = 20;
    if (pHHistory.length > 1) {
      ctx.beginPath();
      pHHistory.forEach((pt, idx) => {
        const x = padLeft + (Math.min(pt.v, maxV) / maxV) * plotW;
        const y = h - padBottom - (pt.ph / 14) * plotH;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = "#2dd4bf";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Current point
    const currX = padLeft + (Math.min(buretteVolumeAdded, maxV) / maxV) * plotW;
    const currY = h - padBottom - (currentPH / 14) * plotH;
    ctx.beginPath();
    ctx.arc(currX, currY, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#f43f5e";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }, [pHHistory, buretteVolumeAdded, currentPH]);

  // Determine solution color based on indicator and pH
  const getSolutionColor = (): string => {
    if (indicatorType === "phenolphthalein") {
      // Colorless below pH 8.2, pink to deep magenta above 8.2
      if (currentPH < 8.2) {
        return "rgba(241, 245, 249, 0.25)"; // transparent/colorless
      } else if (currentPH <= 10.0) {
        // Light permanent pink
        const factor = (currentPH - 8.2) / 1.8;
        return `rgba(244, 114, 182, ${0.4 + factor * 0.4})`;
      } else {
        // Deep magenta
        return "rgba(225, 29, 72, 0.85)";
      }
    } else if (indicatorType === "methylOrange") {
      // Red below pH 3.1, orange 3.1-4.4, golden yellow above 4.4
      if (currentPH < 3.1) {
        return "rgba(239, 68, 68, 0.75)"; // red
      } else if (currentPH <= 4.4) {
        return "rgba(249, 115, 22, 0.75)"; // orange
      } else {
        return "rgba(234, 179, 8, 0.8)"; // golden yellow
      }
    } else {
      // Bromothymol blue: yellow (<6), green (6.0-7.6), deep blue (>7.6)
      if (currentPH < 6.0) {
        return "rgba(234, 179, 8, 0.75)";
      } else if (currentPH <= 7.6) {
        return "rgba(34, 197, 94, 0.75)";
      } else {
        return "rgba(37, 99, 235, 0.8)";
      }
    }
  };

  // Add single drop (+0.05 mL)
  const handleSingleDrop = () => {
    setBuretteVolumeAdded((prev) => {
      const next = Number((prev + 0.05).toFixed(2));
      labAudio.playDropSound();

      setPHHistory((history) => [
        ...history,
        { v: next, ph: calculatePH(next) },
      ]);

      if (Math.abs(next - 10.0) <= 0.1) {
        labAudio.playSuccessFanfare();
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.75 },
          colors: ["#f472b6", "#2dd4bf", "#fbbf24"],
        });
      }

      return next;
    });
  };

  // Record to Digital Lab Notebook
  const handleRecordToNotebook = async () => {
    setIsSaving(true);
    try {
      // Formula: S1 * V1 = S2 * V2  =>  S1 = S2 * V2 / V1
      const calculatedMolarity = (titrantMolarity * buretteVolumeAdded) / analyteVolMl;
      const percentageError = Math.abs(((calculatedMolarity - analyteMolarity) / analyteMolarity) * 100);

      const readingItem = {
        trial: Date.now() % 100,
        initialBurette: 0.0,
        finalBurette: Number(buretteVolumeAdded.toFixed(2)),
        usedVolumeMl: Number(buretteVolumeAdded.toFixed(2)),
        analyteVolMl,
        calculatedMolarity: `${calculatedMolarity.toFixed(4)} M`,
        errorPercent: Number(percentageError.toFixed(2)),
      };

      const res = await fetch("/api/notebook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experimentId: "titration",
          experimentTitle: currentT.titrationTitle,
          subject: "chemistry",
          notes: `নির্দেশক হিসেবে ${indicatorType} ব্যবহার করে ০.১M NaOH দ্বারা ১০ মিলি HCl টাইট্রেশন সম্পন্ন। প্রশমন আয়তন: ${buretteVolumeAdded.toFixed(2)} মিলি।`,
          readings: [readingItem],
          calculatedResult: `অজানা এসিডের মোলারিটি = ${calculatedMolarity.toFixed(4)} M (প্রমিত: ${analyteMolarity} M)`,
          standardValue: `${analyteMolarity} M`,
          percentageError,
        }),
      });

      if (res.ok) {
        setSaveSuccess(true);
        labAudio.playSuccessFanfare();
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
      <div className="bg-slate-800/80 rounded-2xl p-5 border border-teal-500/20 shadow-xl backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-400 uppercase tracking-wider mb-1">
              <span>{currentT.chemistryTab}</span>
              <span>•</span>
              <span>NCTB Quantitative Chemistry</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {currentT.titrationTitle}
            </h2>
            <p className="text-sm text-slate-300 mt-1">{currentT.titrationSubtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setBuretteVolumeAdded(0);
                setIsDripping(false);
                setPHHistory([{ v: 0, ph: 1.0 }]);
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

      {/* Main Titration Workbench Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Apparatus Viewport (Burette + Flask + Stirrer) (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl flex flex-col items-center justify-between relative overflow-hidden min-h-[440px]">
          {/* Status Indicator at top */}
          <div className="w-full flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800 font-mono">
            <span className="flex items-center gap-2">
              <span className="text-teal-400 font-bold">{currentT.titrantBurette}:</span>
              <span>০.১ M NaOH</span>
            </span>

            <span className="flex items-center gap-2">
              <span className="text-cyan-400 font-bold">{currentT.livePH}:</span>
              <span className="text-white font-bold">{currentPH.toFixed(2)}</span>
            </span>
          </div>

          {/* Equivalence Milestone Alert */}
          {isNeutralized && (
            <div className="absolute top-12 left-4 right-4 p-2.5 rounded-xl bg-pink-500/20 border border-pink-500/40 text-pink-200 text-xs flex items-center justify-center gap-2 animate-pulse z-20">
              <Sparkles className="w-4 h-4 text-pink-400" />
              <span className="font-bold">
                {lang === "bn" ? "প্রশমন বিন্দু অর্জিত! স্থায়ী হালকা গোলাপি বর্ণ ধারণ করেছে!" : "Equivalence Point Reached! Permanent pale pink achieved!"}
              </span>
            </div>
          )}

          {/* Center Stage: Glass Burette & Swirling Conical Flask */}
          <div className="relative w-full flex flex-col items-center justify-center my-auto py-4">
            {/* Stand Clamp */}
            <div className="absolute left-1/2 -translate-x-12 top-0 bottom-12 w-2.5 bg-slate-700 rounded-full" />
            <div className="absolute left-1/2 -translate-x-14 top-24 w-12 h-3 bg-slate-600 rounded" />

            {/* 50 mL Glass Burette Column */}
            <div className="relative w-7 h-48 bg-slate-800/80 rounded-t-lg border-2 border-slate-500 flex flex-col justify-end p-0.5 shadow-lg backdrop-blur-sm z-10">
              {/* Milliliter tick markings */}
              <div className="absolute inset-y-1 left-0 w-2 flex flex-col justify-between text-[7px] text-slate-400 font-mono pl-0.5 pointer-events-none">
                <span>0</span>
                <span>10</span>
                <span>20</span>
                <span>30</span>
                <span>40</span>
                <span>50</span>
              </div>

              {/* Liquid inside burette (drops as volume added) */}
              <div
                className="w-full bg-cyan-400/30 rounded-b transition-all duration-100 border-t border-cyan-300"
                style={{
                  height: `${Math.max(10, 100 - (buretteVolumeAdded / 25) * 80)}%`,
                }}
              />
            </div>

            {/* Burette Stopcock Tap */}
            <div className="w-2 h-4 bg-slate-600 rounded-sm relative z-10 flex items-center justify-center">
              <div
                className={`w-5 h-2 rounded transition-transform duration-200 ${
                  isDripping ? "rotate-90 bg-emerald-400" : "rotate-0 bg-slate-400"
                }`}
                title="Stopcock Valve"
              />
            </div>

            {/* Burette Tip with animated drops */}
            <div className="w-1 h-3 bg-slate-500 rounded-b relative z-10">
              {(isDripping || buretteVolumeAdded > 0) && (
                <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-2 h-2.5 bg-cyan-400 rounded-full animate-bounce" />
              )}
            </div>

            {/* Gap for falling drop */}
            <div className="h-6" />

            {/* Conical Flask (Erlenmeyer) */}
            <div className="relative w-28 h-32 flex flex-col items-center z-10">
              {/* Flask neck */}
              <div className="w-7 h-8 border-2 border-b-0 border-slate-400 rounded-t-sm bg-slate-900/40" />

              {/* Flask body (triangular shape) */}
              <div className="w-24 h-24 border-2 border-slate-400 rounded-b-3xl bg-slate-900/60 relative overflow-hidden flex items-end justify-center shadow-xl">
                {/* Magnetic stirring vortex pill */}
                {swirlActive && (
                  <div className="absolute bottom-2 w-4 h-1.5 bg-white rounded-full animate-spin z-20 shadow" style={{ animationDuration: "0.8s" }} />
                )}

                {/* Swirling chemical liquid in flask */}
                <div
                  className="w-full transition-all duration-300 rounded-b-2xl flex items-center justify-center"
                  style={{
                    height: "55%",
                    backgroundColor: getSolutionColor(),
                    boxShadow: isNeutralized ? "0 0 20px rgba(244, 114, 182, 0.6)" : "none",
                  }}
                >
                  <span className="text-[10px] font-bold text-slate-800/80 drop-shadow select-none">
                    10 mL HCl
                  </span>
                </div>
              </div>
            </div>

            {/* Magnetic Stirrer Base Plate */}
            <div className="w-36 h-6 bg-slate-800 rounded-xl border border-slate-700 flex items-center justify-between px-3 shadow-md mt-1 z-10">
              <span className="text-[9px] text-slate-400 font-mono">MAGNETIC STIRRER</span>
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
          </div>

          {/* Bottom Volume Readout */}
          <div className="w-full flex items-center justify-between text-xs text-slate-300 font-mono pt-2 border-t border-slate-800">
            <span>{currentT.usedVolume}: <span className="text-teal-400 font-bold">{buretteVolumeAdded.toFixed(2)} mL</span></span>
            <span>{currentT.equivalencePoint}: <span className="text-pink-400 font-bold">10.00 mL</span></span>
          </div>
        </div>

        {/* Right: Controls, Drop Buttons, pH Curve & Notebook (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Controls Card */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 shadow-lg space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Droplets className="w-4 h-4 text-teal-400" />
              <span>{lang === "bn" ? "টাইট্রেশন নিয়ন্ত্রণ (Titration Tap)" : "Titration Controls"}</span>
            </h3>

            {/* Drop Control Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleSingleDrop}
                className="py-2.5 px-3 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/40 text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95"
              >
                <Droplets className="w-4 h-4 text-teal-400" />
                <span>{currentT.singleDrop}</span>
              </button>

              <button
                onClick={() => setIsDripping(!isDripping)}
                className={`py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 border ${
                  isDripping
                    ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                    : "bg-slate-700 hover:bg-slate-600 text-slate-200 border-slate-600"
                }`}
              >
                <span>{isDripping ? (lang === "bn" ? "ফোঁটা বন্ধ করুন" : "Stop Tap") : currentT.autoDrip}</span>
              </button>
            </div>

            {/* Indicator Selector */}
            <div>
              <span className="text-xs font-medium text-slate-300 block mb-1.5">
                {currentT.indicator}:
              </span>
              <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                <button
                  onClick={() => setIndicatorType("phenolphthalein")}
                  className={`p-1.5 rounded-lg border font-medium transition text-center ${
                    indicatorType === "phenolphthalein"
                      ? "bg-pink-500/20 text-pink-300 border-pink-500/40 font-bold"
                      : "bg-slate-700/50 text-slate-400 border-slate-600 hover:bg-slate-700"
                  }`}
                >
                  ফেনলফথ্যালিন
                </button>

                <button
                  onClick={() => setIndicatorType("methylOrange")}
                  className={`p-1.5 rounded-lg border font-medium transition text-center ${
                    indicatorType === "methylOrange"
                      ? "bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold"
                      : "bg-slate-700/50 text-slate-400 border-slate-600 hover:bg-slate-700"
                  }`}
                >
                  মিথাইল অরেঞ্জ
                </button>

                <button
                  onClick={() => setIndicatorType("bromothymol")}
                  className={`p-1.5 rounded-lg border font-medium transition text-center ${
                    indicatorType === "bromothymol"
                      ? "bg-blue-500/20 text-blue-300 border-blue-500/40 font-bold"
                      : "bg-slate-700/50 text-slate-400 border-slate-600 hover:bg-slate-700"
                  }`}
                >
                  ব্রোমোথাইমল
                </button>
              </div>
            </div>

            {/* Magnetic Stirrer Toggle */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-700">
              <span className="text-xs text-slate-300">{currentT.swirlFlask}</span>
              <button
                onClick={() => setSwirlActive(!swirlActive)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                  swirlActive
                    ? "bg-teal-500/20 text-teal-300 border border-teal-500/40"
                    : "bg-slate-700 text-slate-400 border border-slate-600"
                }`}
              >
                {swirlActive ? (lang === "bn" ? "ঝাঁকানো হচ্ছে" : "Swirling") : (lang === "bn" ? "স্থির" : "Stopped")}
              </button>
            </div>
          </div>

          {/* Real-time pH Sigmoidal Curve Canvas */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-teal-400" />
                <span>pH {lang === "bn" ? "টাইট্রেশন বক্ররেখা" : "Titration Curve"}</span>
              </h4>
              <span className="text-[10px] text-pink-400 font-mono">
                pH {currentPH.toFixed(2)}
              </span>
            </div>
            <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex justify-center">
              <canvas
                ref={phCanvasRef}
                width={280}
                height={120}
                className="w-full h-28"
              />
            </div>
          </div>

          {/* Record to Digital Lab Notebook Action Button */}
          <button
            onClick={handleRecordToNotebook}
            disabled={isSaving}
            className={`w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition shadow-lg ${
              saveSuccess
                ? "bg-teal-600 text-white shadow-teal-500/30"
                : "bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white shadow-teal-500/20"
            }`}
          >
            {saveSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-teal-200" />
                <span>{lang === "bn" ? "ল্যাব খাতায় সংরক্ষিত (+৫০ XP)" : "Saved to Notebook (+50 XP)"}</span>
              </>
            ) : isSaving ? (
              <span>{currentT.recording}</span>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-teal-200" />
                <span>{currentT.recordToNotebook}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
