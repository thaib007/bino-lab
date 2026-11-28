"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Sun,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Flame,
  Timer,
  Info,
  Droplets,
  ShieldCheck,
  Play,
  Pause,
} from "lucide-react";
import { Language } from "@/types";
import { t } from "@/lib/translations";
import { labAudio } from "@/lib/audio";
import confetti from "canvas-confetti";

interface PhotosynthesisLabProps {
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

export const PhotosynthesisLab: React.FC<PhotosynthesisLabProps> = ({
  lang,
  onRecordSuccess,
  onOpenCoachWithTip,
}) => {
  const currentT = t[lang];

  // Experimental Variables
  const [lampDistanceCm, setLampDistanceCm] = useState<number>(30); // 10 to 100 cm
  const [bicarbonatePercent, setBicarbonatePercent] = useState<number>(1.0); // 0.0 to 2.0% NaHCO3
  const [isLampOn, setIsLampOn] = useState<boolean>(true);

  // Bubble animation & counter
  const [bubbles, setBubbles] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const [totalBubblesCount, setTotalBubblesCount] = useState<number>(0);
  const [collectedGasMl, setCollectedGasMl] = useState<number>(0);

  // Stopwatch
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  // Glowing splinter test state
  const [isSplinterTested, setIsSplinterTested] = useState<boolean>(false);
  const [flameBurst, setFlameBurst] = useState<boolean>(false);

  // Saving
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Calculate bubble generation rate (bubbles per minute)
  // Inverse square law for light: Light intensity = 1 / (distance^2)
  // CO2 saturation curve (Michaelis-Menten style)
  const calculateRate = (): number => {
    if (!isLampOn) return 0;
    if (bicarbonatePercent <= 0) return 0;

    const normalizedDistance = Math.max(10, lampDistanceCm);
    const lightFactor = Math.pow(25 / normalizedDistance, 1.8);
    const co2Factor = bicarbonatePercent / (bicarbonatePercent + 0.3);

    return Math.round(45 * lightFactor * co2Factor);
  };

  const bubbleRatePerMin = calculateRate();

  // Safe Mistake Coach Trigger: When CO2 is 0 or lamp is off with 0 rate
  useEffect(() => {
    if (isLampOn && bicarbonatePercent === 0 && onOpenCoachWithTip) {
      onOpenCoachWithTip(
        "CO₂ এর অভাবে সালোকসংশ্লেষণ বন্ধ",
        "Absence of CO₂ & Calvin Cycle Inhibition",
        "পানিতে কোনো সোডিয়াম বাইকার্বনেট (NaHCO₃) বা দ্রবীভূত CO₂ নেই।",
        "Zero dissolved CO₂ available for Hydrilla plant in boiled or pure water.",
        "সালোকসংশ্লেষণের অন্ধকার পর্যায়ে (ক্যালভিন চক্র) গ্লুকোজ তৈরির জন্য কার্বন ডাই অক্সাইড অত্যাবশ্যকীয় কাঁচামাল (6CO₂ + 12H₂O → C₆H₁₂O₆ + 6H₂O + 6O₂)। পানিতে NaHCO₃ যোগ করলে তা দ্রবীভূত হয়ে CO₂ সরবরাহ করে, ফলে সালোকসংশ্লেষণ শুরু হয় এবং O₂ বুদবুদ বের হয়!",
        "Photosynthesis strictly requires CO₂ as the substrate for Rubisco and the Calvin cycle. Without dissolved bicarbonate, chloroplasts cannot split water or evolve O₂ bubbles! Always ensure NaHCO₃ is added to supply CO₂."
      );
    }
  }, [bicarbonatePercent, isLampOn, onOpenCoachWithTip]);

  // Stopwatch timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerRunning) {
      interval = setInterval(() => {
        setElapsedSec((s) => s + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning]);

  // Bubble stream animation effect
  useEffect(() => {
    if (bubbleRatePerMin <= 0) return;

    const intervalMs = Math.max(250, Math.round((60 * 1000) / bubbleRatePerMin));
    const timer = setInterval(() => {
      // Spawn new bubble from hydrilla cut stem
      const newId = Date.now() + Math.random();
      setBubbles((prev) => [...prev.slice(-15), { id: newId, x: 45 + Math.random() * 10, y: 80 }]);
      setTotalBubblesCount((c) => c + 1);
      setCollectedGasMl((g) => Math.min(12, Number((g + 0.08).toFixed(2))));
      labAudio.playDropSound();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [bubbleRatePerMin]);

  // Perform glowing splinter test
  const handleTestSplinter = () => {
    if (collectedGasMl < 0.2) return;
    setIsSplinterTested(true);
    setFlameBurst(true);
    labAudio.playSparkSound();

    setTimeout(() => {
      labAudio.playSuccessFanfare();
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ["#f59e0b", "#ef4444", "#10b981"],
      });
    }, 400);

    setTimeout(() => {
      setFlameBurst(false);
    }, 3500);
  };

  // Record to Digital Lab Notebook
  const handleRecordToNotebook = async () => {
    setIsSaving(true);
    try {
      const readingItem = {
        trial: Date.now() % 100,
        lampDistanceCm,
        bicarbonateConc: `${bicarbonatePercent}% NaHCO₃`,
        bubbleRatePerMin,
        observedGas: isSplinterTested ? "অক্সিজেন গ্যাস (জ্বলন্ত পাটকাঠি দ্বিগুণ জ্বলেছে)" : "O₂ গ্যাস সংগ্রহরত",
        plantUsed: "হাইড্রিলা শাখা (Hydrilla verticillata)",
      };

      const res = await fetch("/api/notebook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experimentId: "photosynthesis_hydrilla",
          experimentTitle: currentT.photosynthesisTitle,
          subject: "biology",
          notes: `আলোর দূরত্ব ${lampDistanceCm} cm ও ${bicarbonatePercent}% NaHCO₃ দ্রবণে হাইড্রিলা উদ্ভিদের সালোকসংশ্লেষণ হার নির্ণয়।`,
          readings: [readingItem],
          calculatedResult: `বুদবুদ নির্গমন হার = প্রতি মিনিটে ${bubbleRatePerMin} টি। পাটকাঠি পরীক্ষায় O₂ নিশ্চিত।`,
          standardValue: "O₂ Gas Confirmed",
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
          colors: ["#10b981", "#38bdf8", "#f59e0b"],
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
      <div className="bg-slate-800/80 rounded-2xl p-5 border border-emerald-500/20 shadow-xl backdrop-blur-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">
              <span>{currentT.biologyTab}</span>
              <span>•</span>
              <span>NCTB Plant Physiology & Bioenergetics</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {currentT.photosynthesisTitle}
            </h2>
            <p className="text-sm text-slate-300 mt-1">{currentT.photosynthesisSubtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setLampDistanceCm(30);
                setBicarbonatePercent(1.0);
                setIsLampOn(true);
                setTotalBubblesCount(0);
                setCollectedGasMl(0);
                setElapsedSec(0);
                setTimerRunning(false);
                setIsSplinterTested(false);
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
        {/* Left: Apparatus Viewport (Water Beaker + Funnel + Inverted Test Tube + Lamp) (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl flex flex-col items-center justify-between min-h-[440px] relative overflow-hidden">
          {/* Top Live Statistics Bar */}
          <div className="w-full flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-slate-800 font-mono">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <Sparkles className="w-4 h-4" />
              <span>O₂ হার: <strong className="text-white">{bubbleRatePerMin}</strong> টি / মিনিট</span>
            </span>

            <span className="flex items-center gap-2">
              <span className="text-cyan-400">সংগৃহীত O₂ গ্যাস:</span>
              <strong className="text-white">{collectedGasMl.toFixed(2)} mL</strong>
            </span>
          </div>

          {/* Central Glass Apparatus Stage */}
          <div className="relative w-full flex items-center justify-center my-auto py-6">
            {/* Lamp Light Beam (visual glow reaching beaker based on distance) */}
            {isLampOn && (
              <div
                className="absolute left-2 top-10 bottom-10 rounded-full blur-2xl pointer-events-none transition-all duration-300"
                style={{
                  width: `${Math.max(80, 220 - lampDistanceCm * 1.5)}px`,
                  backgroundColor: "rgba(251, 191, 36, 0.25)",
                }}
              />
            )}

            {/* Light Lamp Device on Left */}
            <div className="absolute left-4 top-1/2 -translate-y-1/2 flex flex-col items-center z-20">
              <div
                onClick={() => {
                  setIsLampOn(!isLampOn);
                  labAudio.playSparkSound();
                }}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center cursor-pointer transition shadow-lg ${
                  isLampOn
                    ? "bg-amber-500 text-slate-950 shadow-amber-500/40"
                    : "bg-slate-800 text-slate-500 border border-slate-700"
                }`}
                title="Click to toggle Light Lamp"
              >
                <Sun className={`w-7 h-7 ${isLampOn ? "animate-spin" : ""}`} style={{ animationDuration: "20s" }} />
              </div>
              <span className="text-[10px] text-amber-300 font-mono mt-1">
                {lampDistanceCm} cm
              </span>
            </div>

            {/* Glass Beaker (Clear cylindrical container filled with water) */}
            <div className="relative w-52 h-64 border-2 border-t-0 border-slate-400 rounded-b-3xl bg-slate-900/60 overflow-hidden flex flex-col justify-end items-center shadow-2xl ml-12">
              {/* Water Level inside beaker */}
              <div className="w-full h-[90%] bg-cyan-500/20 border-t border-cyan-400/40 relative flex items-center justify-center overflow-hidden">
                {/* Dissolved NaHCO3 mineral indicator particles */}
                {bicarbonatePercent > 0 && (
                  <div className="absolute inset-0 pointer-events-none opacity-30 flex justify-around">
                    <span className="w-1 h-1 bg-white rounded-full mt-4" />
                    <span className="w-1 h-1 bg-white rounded-full mt-12" />
                    <span className="w-1 h-1 bg-white rounded-full mt-24" />
                  </div>
                )}

                {/* Inverted Glass Funnel */}
                <div className="relative w-36 h-36 flex flex-col items-center justify-end mb-2 z-10">
                  {/* Funnel Stem (vertical tube) */}
                  <div className="w-4 h-20 border-2 border-b-0 border-slate-300/80 bg-slate-900/30 relative flex items-center justify-center">
                    {/* Animated Oxygen bubbles moving up stem */}
                    {bubbles.map((b) => (
                      <div
                        key={b.id}
                        className="w-2.5 h-2.5 bg-cyan-200 border border-cyan-400 rounded-full absolute shadow animate-bounce"
                        style={{
                          bottom: `${Math.min(90, (Date.now() - b.id) / 25)}%`,
                        }}
                      />
                    ))}
                  </div>

                  {/* Funnel Cone */}
                  <div className="w-32 h-14 border-2 border-slate-300/80 rounded-t-full bg-slate-900/20 relative flex items-center justify-center overflow-hidden">
                    {/* Hydrilla Green Plant Twigs inside funnel */}
                    <div className="w-24 h-10 flex justify-around items-end pb-1 select-none">
                      <div className="w-2.5 h-8 bg-emerald-500 rounded-t-full rotate-[-12deg]" />
                      <div className="w-3 h-10 bg-emerald-600 rounded-t-full" />
                      <div className="w-2.5 h-7 bg-emerald-400 rounded-t-full rotate-[15deg]" />
                      <div className="w-3 h-9 bg-emerald-500 rounded-t-full rotate-[-5deg]" />
                    </div>
                  </div>
                </div>

                {/* Inverted Test Tube inverted over funnel stem */}
                <div className="absolute top-2 w-7 h-28 border-2 border-b-0 border-slate-300 rounded-t-lg bg-slate-900/40 flex flex-col items-center justify-between z-20 shadow-lg">
                  {/* Trapped Oxygen Gas Chamber at top of tube */}
                  <div
                    className="w-full bg-amber-400/20 rounded-t border-b border-amber-300/50 transition-all duration-300 flex items-center justify-center"
                    style={{ height: `${Math.min(60, 15 + collectedGasMl * 4)}%` }}
                  >
                    <span className="text-[8px] font-mono font-bold text-amber-200">O₂</span>
                  </div>

                  {/* Flame Burst effect when Glowing Splinter is inserted */}
                  {flameBurst && (
                    <div className="absolute top-1 left-1/2 -translate-x-1/2 w-8 h-12 bg-gradient-to-t from-orange-500 via-amber-400 to-yellow-200 rounded-full animate-pulse shadow-[0_0_35px_rgba(245,158,11,1)] z-30" />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Glowing Splinter Test Action Banner */}
          <div className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-slate-300">
                {lang === "bn" ? "অক্সিজেন গ্যাস নিশ্চিতকরণ পরীক্ষা:" : "Oxygen Gas Confirmation Test:"}
              </span>
            </div>

            <button
              onClick={handleTestSplinter}
              disabled={collectedGasMl < 0.2}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                collectedGasMl >= 0.2
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30"
                  : "bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed"
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>{currentT.testSplinter}</span>
            </button>
          </div>
        </div>

        {/* Right: Controls, Stopwatch & Notebook Recording (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Controls Card */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 shadow-lg space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-400" />
              <span>{lang === "bn" ? "সালোকসংশ্লেষণ প্রভাবক (Factors)" : "Photosynthetic Factors"}</span>
            </h3>

            {/* Lamp Distance Slider */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1 font-mono">
                <span>{currentT.lightDistance}</span>
                <span className="text-amber-400 font-bold">{lampDistanceCm} cm</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={lampDistanceCm}
                onChange={(e) => setLampDistanceCm(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>১০ সেমি (তীব্র আলো)</span>
                <span>৫০ সেমি</span>
                <span>১০০ সেমি</span>
              </div>
            </div>

            {/* Sodium Bicarbonate (NaHCO3) % */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1 font-mono">
                <span>{currentT.co2Concentration}</span>
                <span className="text-emerald-400 font-bold">{bicarbonatePercent.toFixed(1)}%</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="2.0"
                step="0.1"
                value={bicarbonatePercent}
                onChange={(e) => setBicarbonatePercent(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span className="text-rose-400 font-semibold">০.০% (CO₂ নেই!)</span>
                <span>১.০% (আদর্শ)</span>
                <span>২.০%</span>
              </div>
            </div>

            {/* Lamp Power Switch */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-700">
              <span className="text-xs text-slate-300">{lang === "bn" ? "আলোর বাতি সুইচ:" : "Lamp Power:"}</span>
              <button
                onClick={() => {
                  setIsLampOn(!isLampOn);
                  labAudio.playSparkSound();
                }}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                  isLampOn
                    ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                    : "bg-slate-700 text-slate-400 border border-slate-600"
                }`}
              >
                {isLampOn ? (lang === "bn" ? "বাতি চালু (ON)" : "Lamp ON") : (lang === "bn" ? "বাতি বন্ধ (OFF)" : "Lamp OFF")}
              </button>
            </div>
          </div>

          {/* Stopwatch & Bubble Counting Card */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Timer className="w-4 h-4 text-cyan-400" />
                <span>{currentT.stopwatch} ({lang === "bn" ? "১ মিনিট বুদবুদ গণনা" : "1 Min Bubble Counter"})</span>
              </h4>
              <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-mono">
                {totalBubblesCount} {lang === "bn" ? "টি বুদবুদ" : "Bubbles"}
              </span>
            </div>

            {/* Timer readout */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-around font-mono">
              <div>
                <span className="text-[10px] text-slate-400 block">{lang === "bn" ? "সময়কাল" : "Elapsed"}</span>
                <span className="text-xl font-bold text-cyan-400">{elapsedSec}s</span>
              </div>
              <div className="h-8 w-px bg-slate-800" />
              <div>
                <span className="text-[10px] text-slate-400 block">{lang === "bn" ? "প্রত্যাশিত হার" : "Calculated Rate"}</span>
                <span className="text-xl font-bold text-emerald-400">{bubbleRatePerMin}/min</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setTimerRunning(!timerRunning)}
                className={`flex-1 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                  timerRunning
                    ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                    : "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30"
                }`}
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{timerRunning ? currentT.stopTimer : currentT.startTimer}</span>
              </button>

              <button
                onClick={() => {
                  setTimerRunning(false);
                  setElapsedSec(0);
                  setTotalBubblesCount(0);
                }}
                className="px-3 py-2 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-slate-300 border border-slate-600 text-xs transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Record to Notebook Action Button */}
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
