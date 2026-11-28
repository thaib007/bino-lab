"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Timer,
  Ruler,
  CheckCircle2,
  Sparkles,
  Info,
  Layers,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { Language } from "@/types";
import { t } from "@/lib/translations";
import { labAudio } from "@/lib/audio";
import confetti from "canvas-confetti";

interface SimplePendulumLabProps {
  lang: Language;
  onRecordSuccess?: () => void;
  onOpenCoachWithTip?: (titleBn: string, titleEn: string, causeBn: string, causeEn: string, tipBn: string, tipEn: string) => void;
}

export const SimplePendulumLab: React.FC<SimplePendulumLabProps> = ({
  lang,
  onRecordSuccess,
  onOpenCoachWithTip,
}) => {
  const currentT = t[lang];

  // Simulation Parameters
  const [lengthM, setLengthM] = useState<number>(0.9); // meters
  const [gravity, setGravity] = useState<number>(9.789); // Dhaka default m/s²
  const [gravityLabel, setGravityLabel] = useState<string>("dhaka");
  const [bobMassG, setBobMassG] = useState<number>(50); // grams
  const [dampingEnabled, setDampingEnabled] = useState<boolean>(true);
  const [isRunning, setIsRunning] = useState<boolean>(true);

  // Vernier Caliper state
  const [showVernier, setShowVernier] = useState<boolean>(false);
  const [vernierSlide, setVernierSlide] = useState<number>(2.04); // cm

  // Stopwatch state
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [oscillationCount, setOscillationCount] = useState<number>(0);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Physics simulation state refs
  const angleRef = useRef<number>(0.35); // radians (~20 deg)
  const angularVelocityRef = useRef<number>(0);
  const prevAngleRef = useRef<number>(0.35);
  const lastTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);

  // Canvas refs
  const pendulumCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const graphCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const graphHistoryRef = useRef<number[]>([]);

  // Theoretical Period
  const theoreticalPeriod = 2 * Math.PI * Math.sqrt(lengthM / gravity);

  // Stopwatch timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerRunning) {
      interval = setInterval(() => {
        setElapsedMs((prev) => prev + 50);
      }, 50);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning]);

  // Main 60fps simulation loop
  const updatePhysics = useCallback(
    (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const dt = Math.min((timestamp - lastTimeRef.current) / 1000, 0.033);
      lastTimeRef.current = timestamp;

      if (isRunning) {
        // Equation of motion: d2theta/dt2 = -(g/L)*sin(theta) - damping*dtheta/dt
        const dampingFactor = dampingEnabled ? 0.08 : 0.001;
        const angularAcceleration =
          -(gravity / lengthM) * Math.sin(angleRef.current) -
          dampingFactor * angularVelocityRef.current;

        angularVelocityRef.current += angularAcceleration * dt;
        prevAngleRef.current = angleRef.current;
        angleRef.current += angularVelocityRef.current * dt;

        // Count zero-crossing oscillations
        if (prevAngleRef.current < 0 && angleRef.current >= 0 && timerRunning) {
          setOscillationCount((c) => {
            const next = c + 1;
            labAudio.playPendulumTick();
            return next;
          });
        }

        // Push to graph history
        graphHistoryRef.current.push(angleRef.current);
        if (graphHistoryRef.current.length > 180) {
          graphHistoryRef.current.shift();
        }
      }

      // Render Pendulum
      const pCanvas = pendulumCanvasRef.current;
      if (pCanvas) {
        const ctx = pCanvas.getContext("2d");
        if (ctx) {
          const width = pCanvas.width;
          const height = pCanvas.height;
          ctx.clearRect(0, 0, width, height);

          // Background grid/protractor guide
          const originX = width / 2;
          const originY = 30;

          // Protractor arc
          ctx.beginPath();
          ctx.arc(originX, originY, 70, Math.PI * 0.25, Math.PI * 0.75);
          ctx.strokeStyle = "rgba(16, 185, 129, 0.2)";
          ctx.lineWidth = 1.5;
          ctx.stroke();

          // Angle tick marks
          for (let deg = -30; deg <= 30; deg += 10) {
            const rad = (deg * Math.PI) / 180 + Math.PI / 2;
            const x1 = originX + Math.cos(rad) * 60;
            const y1 = originY + Math.sin(rad) * 60;
            const x2 = originX + Math.cos(rad) * 75;
            const y2 = originY + Math.sin(rad) * 75;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = deg === 0 ? "rgba(52, 211, 153, 0.8)" : "rgba(148, 163, 184, 0.3)";
            ctx.stroke();
          }

          // Ceiling support beam
          ctx.fillStyle = "#334155";
          ctx.fillRect(originX - 60, originY - 12, 120, 12);
          ctx.fillStyle = "#10b981";
          ctx.beginPath();
          ctx.arc(originX, originY, 6, 0, Math.PI * 2);
          ctx.fill();

          // Visual string length scaled to canvas
          const visualLength = 80 + lengthM * 130;
          const bobX = originX + Math.sin(angleRef.current) * visualLength;
          const bobY = originY + Math.cos(angleRef.current) * visualLength;

          // Dotted vertical equilibrium line
          ctx.beginPath();
          ctx.setLineDash([4, 4]);
          ctx.moveTo(originX, originY);
          ctx.lineTo(originX, originY + visualLength + 30);
          ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
          ctx.stroke();
          ctx.setLineDash([]);

          // Pendulum String
          ctx.beginPath();
          ctx.moveTo(originX, originY);
          ctx.lineTo(bobX, bobY);
          ctx.strokeStyle = "#cbd5e1";
          ctx.lineWidth = 2.5;
          ctx.stroke();

          // Brass Pendulum Bob
          const bobRadius = 14 + (bobMassG / 200) * 8;
          const gradient = ctx.createRadialGradient(
            bobX - bobRadius * 0.3,
            bobY - bobRadius * 0.3,
            bobRadius * 0.1,
            bobX,
            bobY,
            bobRadius
          );
          gradient.addColorStop(0, "#fde68a");
          gradient.addColorStop(0.5, "#d97706");
          gradient.addColorStop(1, "#78350f");

          ctx.beginPath();
          ctx.arc(bobX, bobY, bobRadius, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.shadowColor = "rgba(217, 119, 6, 0.4)";
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;

          // Little attachment hook
          ctx.beginPath();
          ctx.arc(bobX, bobY - bobRadius - 2, 3, 0, Math.PI * 2);
          ctx.fillStyle = "#94a3b8";
          ctx.fill();

          // Real-time angle readout badge near bob
          const deg = ((angleRef.current * 180) / Math.PI).toFixed(1);
          ctx.fillStyle = "rgba(15, 23, 42, 0.75)";
          ctx.roundRect?.(bobX + 18, bobY - 12, 54, 22, 6);
          ctx.fill();
          ctx.fillStyle = "#34d399";
          ctx.font = "11px monospace";
          ctx.fillText(`θ: ${deg}°`, bobX + 24, bobY + 3);
        }
      }

      // Render Graph Canvas
      const gCanvas = graphCanvasRef.current;
      if (gCanvas) {
        const gCtx = gCanvas.getContext("2d");
        if (gCtx) {
          const w = gCanvas.width;
          const h = gCanvas.height;
          gCtx.clearRect(0, 0, w, h);

          // Center horizontal line
          gCtx.beginPath();
          gCtx.moveTo(0, h / 2);
          gCtx.lineTo(w, h / 2);
          gCtx.strokeStyle = "rgba(148, 163, 184, 0.2)";
          gCtx.lineWidth = 1;
          gCtx.stroke();

          // Sine waveform
          const history = graphHistoryRef.current;
          if (history.length > 1) {
            gCtx.beginPath();
            const step = w / 180;
            history.forEach((val, idx) => {
              const x = idx * step;
              const y = h / 2 - val * (h * 0.7);
              if (idx === 0) gCtx.moveTo(x, y);
              else gCtx.lineTo(x, y);
            });
            gCtx.strokeStyle = "#10b981";
            gCtx.lineWidth = 2;
            gCtx.stroke();

            // Glow effect
            gCtx.strokeStyle = "rgba(16, 185, 129, 0.3)";
            gCtx.lineWidth = 5;
            gCtx.stroke();
          }
        }
      }

      animationFrameRef.current = requestAnimationFrame(updatePhysics);
    },
    [dampingEnabled, gravity, isRunning, lengthM, bobMassG, timerRunning]
  );

  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(updatePhysics);
    return () => {
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [updatePhysics]);

  // Handle Dragging/Displacing Pendulum Bob
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = pendulumCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const originX = canvas.width / 2;
    const dx = x - originX;
    // Set initial angle based on click displacement
    const newAngle = Math.max(-0.55, Math.min(0.55, dx / 140));
    angleRef.current = newAngle;
    angularVelocityRef.current = 0;
    labAudio.playGlassClink();

    // Check if displaced > 4° (NCTB caution: Small angle approximation sin(theta) ~ theta holds only for <= 4°)
    if (Math.abs(newAngle * 180 / Math.PI) > 15 && onOpenCoachWithTip) {
      onOpenCoachWithTip(
        "সরল দোলকের কৌণিক বিস্তার ও বিস্তার ত্রুটি",
        "Angular Amplitude & Small Angle Approximation",
        "দোলকটিকে ১৫ ডিগ্রির বেশি কোণে টেনে ছাড়া হয়েছে।",
        "Displaced at an angle greater than 15 degrees.",
        "এনসিটিবি সিলেবাস অনুযায়ী সরল দোলকের সূত্র T = 2π√(L/g) কেবল তখনই সঠিক যখন কৌণিক বিস্তার ৪° এর মধ্যে সীমাবদ্ধ থাকে (sinθ ≈ θ)। বিস্তার বেশি হলে পর্যায়কাল সামান্য বৃদ্ধি পাবে!",
        "According to NCTB practical rules, the formula T = 2π√(L/g) strictly assumes small amplitude θ <= 4° where sin(θ) ≈ θ. Larger amplitudes introduce harmonic error!"
      );
    }
  };

  // Stopwatch actions
  const handleStartStopTimer = () => {
    if (!timerRunning) {
      setTimerRunning(true);
      setOscillationCount(0);
      setElapsedMs(0);
      labAudio.playSparkSound();
    } else {
      setTimerRunning(false);
      labAudio.playGlassClink();
    }
  };

  const handleResetTimer = () => {
    setTimerRunning(false);
    setElapsedMs(0);
    setOscillationCount(0);
  };

  // Gravity Preset change
  const handleGravityPreset = (val: number, label: string) => {
    setGravity(val);
    setGravityLabel(label);
    labAudio.playDropSound();
  };

  // Record reading to Digital Lab Notebook API
  const handleRecordToNotebook = async () => {
    setIsSaving(true);
    try {
      const recordedPeriod = oscillationCount > 0
        ? (elapsedMs / 1000 / oscillationCount)
        : theoreticalPeriod;
      
      const calculatedG = (4 * Math.PI * Math.PI * lengthM) / (recordedPeriod * recordedPeriod);
      const percentageError = Math.abs(((calculatedG - gravity) / gravity) * 100);

      const readingItem = {
        trial: Date.now() % 100,
        lengthM: Number(lengthM.toFixed(3)),
        oscillationsCount: oscillationCount || 20,
        totalTimeS: Number(((oscillationCount || 20) * recordedPeriod).toFixed(2)),
        periodT: Number(recordedPeriod.toFixed(3)),
        gravityCalculated: Number(calculatedG.toFixed(3)),
        standardG: gravity,
        errorPercent: Number(percentageError.toFixed(2)),
      };

      const res = await fetch("/api/notebook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          experimentId: "pendulum",
          experimentTitle: currentT.pendulumTitle,
          subject: "physics",
          notes: `${gravityLabel === "dhaka" ? "ঢাকার অক্ষাংশে" : "নির্বাচিত মহাকর্ষে"} কার্যকর দৈর্ঘ্য ${lengthM}m এর জন্য পর্যায়কাল যাচাই।`,
          readings: [readingItem],
          calculatedResult: `গণনাকৃত g = ${calculatedG.toFixed(3)} m/s² (প্রমিত: ${gravity} m/s²)`,
          standardValue: `${gravity} m/s²`,
          percentageError,
        }),
      });

      if (res.ok) {
        setSaveSuccess(true);
        labAudio.playSuccessFanfare();
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.8 },
          colors: ["#10b981", "#3b82f6", "#f59e0b"],
        });
        setTimeout(() => setSaveSuccess(false), 3000);
        if (onRecordSuccess) onRecordSuccess();
      }
    } catch (err) {
      console.error("Failed to save to notebook", err);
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
              <span>{currentT.physicsTab}</span>
              <span>•</span>
              <span>NCTB SSC/HSC Core Practical</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {currentT.pendulumTitle}
            </h2>
            <p className="text-sm text-slate-300 mt-1">{currentT.pendulumSubtitle}</p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowVernier(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-xs font-medium text-emerald-300 border border-emerald-500/30 transition shadow-sm"
            >
              <Ruler className="w-4 h-4 text-emerald-400" />
              <span>{currentT.viewVernier}</span>
            </button>

            <button
              onClick={() => {
                angleRef.current = 0.35;
                angularVelocityRef.current = 0;
                setElapsedMs(0);
                setOscillationCount(0);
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

      {/* Main Simulation Workbench Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Canvas Viewport (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900 rounded-2xl border border-slate-800 p-4 shadow-xl flex flex-col items-center justify-between relative overflow-hidden">
          <div className="w-full flex items-center justify-between text-xs text-slate-400 px-2 mb-2">
            <span className="flex items-center gap-1 text-emerald-400 font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              60 FPS 2D Physics Canvas
            </span>
            <span className="text-[11px] text-slate-400">
              {lang === "bn" ? "পিণ্ডটিতে ক্লিক করে কোণ পরিবর্তন করুন" : "Click anywhere to displace bob"}
            </span>
          </div>

          {/* Pendulum Canvas */}
          <div className="relative w-full flex justify-center py-2">
            <canvas
              ref={pendulumCanvasRef}
              width={380}
              height={320}
              onClick={handleCanvasClick}
              className="cursor-pointer max-w-full rounded-xl bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border border-slate-800/80 shadow-inner"
            />
          </div>

          {/* Real-time Oscillatory Waveform Graph */}
          <div className="w-full mt-3 p-3 bg-slate-950/80 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5 font-mono">
              <span className="text-emerald-300">{lang === "bn" ? "লাইভ দোলন লেখচিত্র θ(t)" : "Live Waveform θ(t)"}</span>
              <span>T = {theoreticalPeriod.toFixed(2)}s</span>
            </div>
            <canvas
              ref={graphCanvasRef}
              width={340}
              height={50}
              className="w-full h-12 rounded bg-slate-900/90 border border-slate-800"
            />
          </div>

          {/* Floating Canvas Controls */}
          <div className="w-full mt-3 flex items-center justify-between pt-2 border-t border-slate-800/80">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                isRunning
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
              }`}
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isRunning ? currentT.pauseSimulation : currentT.startSimulation}</span>
            </button>

            {/* Kinetic & Potential Energy Bars */}
            <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400">
              <div className="flex items-center gap-1">
                <span className="text-cyan-400 font-semibold">KE:</span>
                <div className="w-14 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 transition-all duration-75"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.abs(angularVelocityRef.current * 40)
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center gap-1">
                <span className="text-amber-400 font-semibold">PE:</span>
                <div className="w-14 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all duration-75"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.abs(angleRef.current * 180)
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Real-time Controls & Stopwatch (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Sliders & Presets Card */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 shadow-lg space-y-4">
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>{lang === "bn" ? "পরীক্ষণের চলকসমূহ (Variables)" : "Experimental Controls"}</span>
            </h3>

            {/* Length Slider */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>{currentT.lengthL}</span>
                <span className="font-mono text-emerald-400">{lengthM.toFixed(2)} m</span>
              </div>
              <input
                type="range"
                min="0.4"
                max="1.5"
                step="0.05"
                value={lengthM}
                onChange={(e) => setLengthM(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                <span>০.৪০ মি</span>
                <span>১.০০ মি (NCTB)</span>
                <span>১.৫০ মি</span>
              </div>
            </div>

            {/* Gravity Presets */}
            <div>
              <span className="text-xs font-medium text-slate-300 block mb-1.5">
                {currentT.gravityG}: <span className="font-mono text-emerald-400">{gravity} m/s²</span>
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  onClick={() => handleGravityPreset(9.789, "dhaka")}
                  className={`px-2 py-1.5 rounded-lg text-[11px] font-medium transition border ${
                    gravityLabel === "dhaka"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold"
                      : "bg-slate-700/50 text-slate-300 border-slate-600 hover:bg-slate-700"
                  }`}
                >
                  📍 {currentT.dhakaGravity}
                </button>

                <button
                  onClick={() => handleGravityPreset(9.80, "earth")}
                  className={`px-2 py-1.5 rounded-lg text-[11px] font-medium transition border ${
                    gravityLabel === "earth"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold"
                      : "bg-slate-700/50 text-slate-300 border-slate-600 hover:bg-slate-700"
                  }`}
                >
                  🌍 {currentT.standardEarth}
                </button>

                <button
                  onClick={() => handleGravityPreset(1.62, "moon")}
                  className={`px-2 py-1.5 rounded-lg text-[11px] font-medium transition border ${
                    gravityLabel === "moon"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold"
                      : "bg-slate-700/50 text-slate-300 border-slate-600 hover:bg-slate-700"
                  }`}
                >
                  🌕 {currentT.moonGravity}
                </button>

                <button
                  onClick={() => handleGravityPreset(24.79, "jupiter")}
                  className={`px-2 py-1.5 rounded-lg text-[11px] font-medium transition border ${
                    gravityLabel === "jupiter"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold"
                      : "bg-slate-700/50 text-slate-300 border-slate-600 hover:bg-slate-700"
                  }`}
                >
                  🪐 {currentT.jupiterGravity}
                </button>
              </div>
            </div>

            {/* Bob Mass Slider */}
            <div>
              <div className="flex justify-between text-xs font-medium text-slate-300 mb-1">
                <span>{currentT.bobMass}</span>
                <span className="font-mono text-emerald-400">{bobMassG} g</span>
              </div>
              <input
                type="range"
                min="20"
                max="200"
                step="10"
                value={bobMassG}
                onChange={(e) => setBobMassG(parseInt(e.target.value))}
                className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <p className="text-[10px] text-slate-400 mt-1 italic">
                {lang === "bn"
                  ? "*গ্যালিলিওর ১ম সূত্র: বিস্তৃতির বিস্তার স্বল্প হলে দোলনের সময় ভরের উপর নির্ভর করে না।"
                  : "*Galileo's Law: Period is independent of bob mass at small amplitude."}
              </p>
            </div>

            {/* Damping Toggle */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-700">
              <span className="text-xs text-slate-300">{currentT.airDamping}</span>
              <button
                onClick={() => setDampingEnabled(!dampingEnabled)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold transition ${
                  dampingEnabled
                    ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    : "bg-slate-700 text-slate-400 border border-slate-600"
                }`}
              >
                {dampingEnabled ? (lang === "bn" ? "চালু" : "ON") : (lang === "bn" ? "বন্ধ" : "OFF")}
              </button>
            </div>
          </div>

          {/* Virtual Stopwatch Card */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
                <Timer className="w-4 h-4 text-cyan-400" />
                <span>{currentT.stopwatch} ({lang === "bn" ? "২০টি দোলন গণনা" : "20 Oscillations"})</span>
              </h3>
              <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 font-mono">
                {oscillationCount} / 20
              </span>
            </div>

            {/* Digital Timer Display */}
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center mb-3">
              <span className="font-mono text-2xl sm:text-3xl font-bold tracking-wider text-cyan-400">
                {(elapsedMs / 1000).toFixed(2)}s
              </span>
              <div className="flex justify-around text-[10px] text-slate-400 mt-1 font-mono">
                <span>T = {oscillationCount > 0 ? (elapsedMs / 1000 / oscillationCount).toFixed(3) : theoreticalPeriod.toFixed(3)}s</span>
                <span>{currentT.calculatedG} = {oscillationCount > 0 ? ((4 * Math.PI * Math.PI * lengthM) / Math.pow(elapsedMs / 1000 / oscillationCount, 2)).toFixed(3) : gravity.toFixed(3)} m/s²</span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleStartStopTimer}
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
                onClick={handleResetTimer}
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
                <span>{lang === "bn" ? "ল্যাব খাতায় যোগ হয়েছে (+৫০ XP)" : "Saved to Lab Notebook (+50 XP)"}</span>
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

      {/* Virtual Vernier Caliper Modal */}
      {showVernier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl max-w-lg w-full p-5 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Ruler className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">
                  {lang === "bn" ? "ভার্চুয়াল ভার্নিয়ার ক্যালিপার্স (Vernier Caliper)" : "Virtual Vernier Caliper"}
                </h3>
              </div>
              <button
                onClick={() => setShowVernier(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-4">
              <p className="text-xs text-slate-300">
                {lang === "bn"
                  ? "এনসিটিবি নিয়মে দোলক পিণ্ডের ব্যাস (d) মেপে ব্যাসার্ধ r = d/2 নির্ণয় করে কার্যকর দৈর্ঘ্যের সাথে যোগ করুন (L = l + r)।"
                  : "Measure pendulum bob diameter (d) to determine radius r = d/2 for effective length calculation L = l + r."}
              </p>

              {/* Graphical representation of Caliper */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col items-center">
                <div className="relative w-full h-24 bg-slate-900 rounded border border-slate-700 flex items-center px-4 overflow-hidden">
                  {/* Fixed Main Scale */}
                  <div className="absolute top-2 left-6 right-6 h-6 border-b border-slate-600 flex justify-between font-mono text-[9px] text-slate-400">
                    <span>0 cm</span>
                    <span>1 cm</span>
                    <span className="text-emerald-400 font-bold">2 cm</span>
                    <span>3 cm</span>
                    <span>4 cm</span>
                  </div>

                  {/* Bob trapped between jaws */}
                  <div
                    className="w-12 h-12 rounded-full bg-gradient-to-tr from-amber-600 to-amber-300 border border-amber-400 shadow absolute left-14"
                    title="Pendulum Bob"
                  />

                  {/* Vernier Sliding Jaw */}
                  <div
                    className="absolute top-0 bottom-0 w-8 bg-emerald-500/20 border-l-2 border-emerald-400 flex flex-col justify-end p-1 transition-all duration-100"
                    style={{ left: `${60 + vernierSlide * 40}px` }}
                  >
                    <span className="text-[8px] font-mono text-emerald-300">V.S.</span>
                  </div>
                </div>

                {/* Caliper Slider Adjustment */}
                <div className="w-full mt-3">
                  <div className="flex justify-between text-xs text-slate-300 mb-1 font-mono">
                    <span>{lang === "bn" ? "ভার্নিয়ার জ ক্ল্যাম্প স্লাইডার:" : "Vernier Jaw Slider:"}</span>
                    <span className="text-emerald-400 font-bold">{vernierSlide.toFixed(2)} cm</span>
                  </div>
                  <input
                    type="range"
                    min="1.8"
                    max="2.5"
                    step="0.01"
                    value={vernierSlide}
                    onChange={(e) => setVernierSlide(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>
              </div>

              {/* Caliper Reading Breakdown */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 bg-slate-800 rounded-xl border border-slate-700">
                  <span className="text-slate-400 block text-[10px]">{lang === "bn" ? "প্রধান স্কেল পাঠ (M)" : "Main Scale (M)"}</span>
                  <span className="text-emerald-400 font-bold font-mono text-sm">2.0 cm</span>
                </div>
                <div className="p-2.5 bg-slate-800 rounded-xl border border-slate-700">
                  <span className="text-slate-400 block text-[10px]">{lang === "bn" ? "ভার্নিয়ার সমপাতন (V × VC)" : "Vernier Coinc. (V × VC)"}</span>
                  <span className="text-cyan-400 font-bold font-mono text-sm">4 × 0.01 = 0.04 cm</span>
                </div>
                <div className="p-2.5 bg-slate-800 rounded-xl border border-slate-700">
                  <span className="text-slate-400 block text-[10px]">{lang === "bn" ? "পিণ্ডের ব্যাসার্ধ (r = d/2)" : "Bob Radius (r = d/2)"}</span>
                  <span className="text-amber-400 font-bold font-mono text-sm">1.02 cm</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowVernier(false)}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition"
            >
              {lang === "bn" ? "পাঠ গ্রহণ নিশ্চিত করুন" : "Confirm Reading"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
