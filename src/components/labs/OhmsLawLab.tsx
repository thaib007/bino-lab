"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Zap,
  Power,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  ShieldAlert,
} from "lucide-react";
import { Language } from "@/types";
import { t } from "@/lib/translations";
import { labAudio } from "@/lib/audio";
import confetti from "canvas-confetti";

interface OhmsLawLabProps {
  lang: Language;
  onRecordSuccess?: () => void;
  onOpenCoachWithTip?: (titleBn: string, titleEn: string, causeBn: string, causeEn: string, tipBn: string, tipEn: string) => void;
}

export const OhmsLawLab: React.FC<OhmsLawLabProps> = ({
  lang,
  onRecordSuccess,
  onOpenCoachWithTip,
}) => {
  const currentT = t[lang];

  // Circuit variables
  const [voltage, setVoltage] = useState<number>(6.0); // Volts
  const [resistance, setResistance] = useState<number>(10.0); // Ohms
  const [isSwitchClosed, setIsSwitchClosed] = useState<boolean>(true);
  const [recordedPoints, setRecordedPoints] = useState<Array<{ v: number; i: number; r: number }>>([
    { v: 3.0, i: 0.30, r: 10.0 },
    { v: 6.0, i: 0.60, r: 10.0 },
  ]);

  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const graphCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Electrical calculations
  const effectiveResistance = Math.max(0.1, resistance);
  const current = isSwitchClosed ? voltage / effectiveResistance : 0; // I = V / R (Amperes)
  const powerWatts = isSwitchClosed ? current * voltage : 0; // P = V * I (Watts)
  const isShortCircuit = isSwitchClosed && resistance <= 0.8 && voltage >= 6.0;

  // Trigger Safe Mistake Coach when short circuit occurs
  useEffect(() => {
    if (isShortCircuit && onOpenCoachWithTip) {
      labAudio.playSparkSound();
      onOpenCoachWithTip(
        "শর্ট সার্কিট ও জুলের তাপীয় ক্রিয়া",
        "Short Circuit & Joule's Heating Hazard",
        "বর্তনীতে রোধ প্রায় শূন্য (R < ১ ওহম) করে উচ্চ ভোল্টেজ প্রয়োগ করা হয়েছে।",
        "Resistance dropped near zero with active voltage source.",
        "ওহমের সূত্র I = V/R অনুযায়ী রোধ R শূন্যের কাছাকাছি হলে কারেন্ট I অসীমের দিকে ধাবিত হয়! জুলের সূত্র H = I²Rt অনুযায়ী তারে তীব্র তাপ উৎপন্ন হয়ে গলে যেতে পারে। বাস্তবে নিরাপত্তা নিশ্চিত করতে ফিউজ (Fuse) বা সার্কিট ব্রেকার ব্যবহার করা হয়।",
        "According to Ohm's Law (I = V/R), as R approaches 0, current I spikes exponentially! By Joule's law (H = I²Rt), extreme heat will melt wires. Real electrical setups prevent this using safety Fuses!"
      );
    }
  }, [isShortCircuit, onOpenCoachWithTip]);

  // Draw V-I Graph Canvas
  useEffect(() => {
    const canvas = graphCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const padLeft = 40;
    const padBottom = 30;
    const plotW = w - padLeft - 20;
    const plotH = h - padBottom - 20;

    // Grid lines
    ctx.strokeStyle = "rgba(148, 163, 184, 0.15)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = h - padBottom - (plotH / 5) * i;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(w - 20, y);
      ctx.stroke();

      const x = padLeft + (plotW / 5) * i;
      ctx.beginPath();
      ctx.moveTo(x, 20);
      ctx.lineTo(x, h - padBottom);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padLeft, 20);
    ctx.lineTo(padLeft, h - padBottom);
    ctx.lineTo(w - 10, h - padBottom);
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "10px monospace";
    ctx.fillText("V (Volt)", w - 45, h - padBottom + 20);
    ctx.fillText("I (A)", 10, 30);

    // Plot recorded points
    const maxV = 24;
    const maxI = 3.0;

    if (recordedPoints.length > 0) {
      // Draw straight trendline
      ctx.beginPath();
      ctx.moveTo(padLeft, h - padBottom);
      const last = recordedPoints[recordedPoints.length - 1];
      const endX = padLeft + (last.v / maxV) * plotW;
      const endY = h - padBottom - (last.i / maxI) * plotH;
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = "rgba(16, 185, 129, 0.5)";
      ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw points
      recordedPoints.forEach((pt) => {
        const px = padLeft + (pt.v / maxV) * plotW;
        const py = h - padBottom - (pt.i / maxI) * plotH;

        ctx.beginPath();
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#10b981";
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    }

    // Current live point
    if (isSwitchClosed && current > 0) {
      const cx = padLeft + (voltage / maxV) * plotW;
      const cy = h - padBottom - (Math.min(current, maxI) / maxI) * plotH;
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = "#38bdf8";
      ctx.fill();
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }, [recordedPoints, voltage, current, isSwitchClosed]);

  // Add current reading to local graph
  const handlePlotReading = () => {
    if (!isSwitchClosed) return;
    labAudio.playSparkSound();
    setRecordedPoints((prev) => [
      ...prev,
      {
        v: Number(voltage.toFixed(1)),
        i: Number(current.toFixed(2)),
        r: Number((voltage / (current || 1)).toFixed(2)),
      },
    ]);
  };

  // Record to Digital Lab Notebook
  const handleRecordToNotebook = async () => {
    setIsSaving(true);
    try {
      const readingItem = {
        trial: recordedPoints.length + 1,
        voltageV: Number(voltage.toFixed(2)),
        currentA: Number(current.toFixed(3)),
        calculatedR: Number((voltage / (current || 1)).toFixed(2)),
        standardR: resistance,
        powerW: Number(powerWatts.toFixed(2)),
      };

      const res = await fetch("/api/notebook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experimentId: "ohms_law",
          experimentTitle: currentT.ohmsTitle,
          subject: "physics",
          notes: `ভোল্টেজ ${voltage}V ও রোধ ${resistance}Ω এর জন্য ওহমের সূত্র যাচাই।`,
          readings: [...recordedPoints, readingItem],
          calculatedResult: `গণনাকৃত রোধ R = ${(voltage / (current || 1)).toFixed(2)} Ω (প্রমিত: ${resistance} Ω)`,
          standardValue: `${resistance} Ω`,
          percentageError: 0.1,
        }),
      });

      if (res.ok) {
        setSaveSuccess(true);
        labAudio.playSuccessFanfare();
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.8 },
          colors: ["#38bdf8", "#10b981", "#f59e0b"],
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

  // Lightbulb glow intensity factor (0 to 1)
  const bulbGlow = Math.min(1, powerWatts / 30);

  return (
    <div className="space-y-6">
      {/* Experiment Header */}
      <div className="bg-slate-800/80 rounded-2xl p-5 border border-cyan-500/20 shadow-xl backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">
              <span>{currentT.physicsTab}</span>
              <span>•</span>
              <span>NCTB Current Electricity</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {currentT.ohmsTitle}
            </h2>
            <p className="text-sm text-slate-300 mt-1">{currentT.ohmsSubtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setVoltage(6.0);
                setResistance(10.0);
                setIsSwitchClosed(true);
                setRecordedPoints([
                  { v: 3.0, i: 0.30, r: 10.0 },
                  { v: 6.0, i: 0.60, r: 10.0 },
                ]);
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

      {/* Main Workbench Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Circuit Schematic Workbench (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-4 pb-2 border-b border-slate-800">
            <span className="flex items-center gap-1.5 text-cyan-400 font-mono">
              <Zap className="w-4 h-4 text-cyan-400" />
              {lang === "bn" ? "ডিসি তড়িৎ বর্তনী (DC Circuit)" : "DC Electric Circuit"}
            </span>

            {/* Switch toggle */}
            <button
              onClick={() => {
                setIsSwitchClosed(!isSwitchClosed);
                labAudio.playSparkSound();
              }}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition ${
                isSwitchClosed
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{isSwitchClosed ? (lang === "bn" ? "সুইচ অন (ON)" : "Switch ON") : (lang === "bn" ? "সুইচ অফ (OFF)" : "Switch OFF")}</span>
            </button>
          </div>

          {/* Schematic Diagram with Interactive Components */}
          <div className="relative bg-slate-950 p-6 rounded-2xl border border-slate-800 flex flex-col items-center justify-center min-h-[300px]">
            {/* Short Circuit Warning Banner */}
            {isShortCircuit && (
              <div className="absolute top-3 left-3 right-3 p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2 animate-bounce z-10">
                <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>{currentT.shortCircuitWarning} {lang === "bn" ? "তারে উচ্চ প্রবাহ উৎপন্ন হচ্ছে!" : "High current surge detected!"}</span>
              </div>
            )}

            {/* Circuit Wire Loop */}
            <div className="w-full max-w-md h-52 border-2 border-dashed rounded-3xl relative flex items-center justify-between p-4 transition-colors duration-300"
              style={{
                borderColor: isSwitchClosed && current > 0 ? (isShortCircuit ? "#f43f5e" : "#0284c7") : "#475569",
              }}
            >
              {/* TOP: Ammeter & Lightbulb */}
              <div className="absolute -top-7 left-12 right-12 flex justify-between items-center">
                {/* Analog Needle Ammeter */}
                <div className="bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-700 shadow-md text-center">
                  <span className="text-[10px] text-slate-400 block font-mono">AMMETER (A)</span>
                  <span className="font-mono text-sm font-bold text-cyan-400">
                    {current.toFixed(2)} A
                  </span>
                </div>

                {/* Filament Lightbulb with glowing bloom */}
                <div className="relative flex flex-col items-center">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200"
                    style={{
                      backgroundColor: bulbGlow > 0 ? `rgba(251, 191, 36, ${0.15 + bulbGlow * 0.4})` : "#1e293b",
                      boxShadow: bulbGlow > 0 ? `0 0 ${bulbGlow * 35}px rgba(245, 158, 11, ${bulbGlow * 0.9})` : "none",
                    }}
                  >
                    <Lightbulb
                      className="w-7 h-7 transition-colors duration-200"
                      style={{
                        color: bulbGlow > 0 ? "#fbbf24" : "#64748b",
                      }}
                    />
                  </div>
                  <span className="text-[10px] text-amber-300 font-mono mt-1">
                    {powerWatts.toFixed(1)} W
                  </span>
                </div>
              </div>

              {/* LEFT: DC Battery */}
              <div className="absolute -left-6 bg-slate-900 px-3 py-2 rounded-xl border border-slate-700 text-center shadow-lg">
                <span className="text-[9px] text-slate-400 block font-mono">DC SOURCE</span>
                <span className="font-mono text-xs font-bold text-emerald-400">{voltage.toFixed(1)}V</span>
                <div className="flex flex-col items-center gap-0.5 mt-1">
                  <div className="w-5 h-1 bg-emerald-400 rounded" />
                  <div className="w-3 h-1 bg-slate-600 rounded" />
                </div>
              </div>

              {/* RIGHT: Variable Resistor / Rheostat */}
              <div className="absolute -right-6 bg-slate-900 px-3 py-2 rounded-xl border border-slate-700 text-center shadow-lg">
                <span className="text-[9px] text-slate-400 block font-mono">RESISTOR</span>
                <span className="font-mono text-xs font-bold text-purple-400">{resistance.toFixed(1)} Ω</span>
                <div className="w-6 h-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded mt-1" />
              </div>

              {/* BOTTOM: Voltmeter across circuit */}
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 px-4 py-1.5 rounded-xl border border-slate-700 text-center shadow-md">
                <span className="text-[10px] text-slate-400 block font-mono">VOLTMETER (V)</span>
                <span className="font-mono text-sm font-bold text-emerald-400">
                  {isSwitchClosed ? voltage.toFixed(1) : "0.0"} V
                </span>
              </div>
            </div>
          </div>

          {/* Verification Formula & Ohm's Law Quote */}
          <div className="mt-4 p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs text-slate-300 font-mono">
            <span className="text-emerald-400 font-bold">V = I × R</span>
            <span>R = V / I = {current > 0 ? (voltage / current).toFixed(2) : "0.00"} Ω</span>
            <span className="text-cyan-400 font-bold">P = I²R = {powerWatts.toFixed(2)} W</span>
          </div>
        </div>

        {/* Right: Sliders, Live V-I Graph & Notebook Recording (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Controls Card */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 shadow-lg space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span>{lang === "bn" ? "বর্তনী নিয়ন্ত্রক (Circuit Controls)" : "Circuit Controls"}</span>
            </h3>

            {/* Voltage Slider */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1 font-mono">
                <span>{currentT.voltageV}</span>
                <span className="text-emerald-400 font-bold">{voltage.toFixed(1)} V</span>
              </div>
              <input
                type="range"
                min="0"
                max="24"
                step="0.5"
                value={voltage}
                onChange={(e) => setVoltage(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>০V</span>
                <span>১২V (NCTB)</span>
                <span>২৪V</span>
              </div>
            </div>

            {/* Resistance Slider */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1 font-mono">
                <span>{currentT.resistanceR}</span>
                <span className="text-purple-400 font-bold">{resistance.toFixed(1)} Ω</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="50"
                step="0.5"
                value={resistance}
                onChange={(e) => setResistance(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span className="text-rose-400 font-semibold">০.২ Ω (ঝুঁকি!)</span>
                <span>১০ Ω</span>
                <span>৫০ Ω</span>
              </div>
            </div>

            {/* Quick Plot Button */}
            <button
              onClick={handlePlotReading}
              disabled={!isSwitchClosed}
              className="w-full py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-cyan-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition border border-cyan-500/30"
            >
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
              <span>{lang === "bn" ? "V-I গ্রাফে পাঠ যোগ করুন" : "Plot (V, I) on Graph"}</span>
            </button>
          </div>

          {/* Real-time V-I Graph Canvas */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span>V vs I {lang === "bn" ? "রৈখিক বৈশিষ্ট্য" : "Linear Characteristic"}</span>
              </h4>
              <span className="text-[10px] text-slate-400 font-mono">
                {lang === "bn" ? "ঢাল m = R" : "Slope = R"}
              </span>
            </div>
            <div className="bg-slate-950 p-2 rounded-xl border border-slate-800 flex justify-center">
              <canvas
                ref={graphCanvasRef}
                width={280}
                height={130}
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
                ? "bg-emerald-600 text-white shadow-emerald-500/30"
                : "bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white shadow-cyan-500/20"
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
