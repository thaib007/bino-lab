"use client";

import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Printer,
  Sparkles,
  CheckCircle2,
  Calendar,
  User,
  GraduationCap,
  Layers,
  FileCheck,
  Search,
  ExternalLink,
} from "lucide-react";
import { Language, ObservationLog, StudentProfile } from "@/types";
import { t } from "@/lib/translations";
import { labAudio } from "@/lib/audio";
import { AccountPrompt } from "@/components/AccountPrompt";

interface DigitalNotebookProps {
  lang: Language;
  student: StudentProfile | null;
  refreshTrigger?: number;
}

export const DigitalNotebook: React.FC<DigitalNotebookProps> = ({
  lang,
  student,
  refreshTrigger,
}) => {
  const currentT = t[lang];
  const [logs, setLogs] = useState<ObservationLog[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [showPrintModal, setShowPrintModal] = useState<boolean>(false);
  const [activePrintLog, setActivePrintLog] = useState<ObservationLog | null>(null);

  // Fetch observation logs from API
  useEffect(() => {
    async function loadLogs() {
      setIsLoading(true);
      try {
        const res = await fetch("/api/notebook");
        const data = await res.json();
        if (data.success && data.logs) {
          setLogs(data.logs);
        }
      } catch (err) {
        console.error("Failed to load notebook logs:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadLogs();
  }, [refreshTrigger]);

  const filteredLogs = logs.filter((log) => {
    if (selectedFilter === "all") return true;
    return log.experimentId === selectedFilter;
  });

  const handleOpenPrint = (log: ObservationLog) => {
    setActivePrintLog(log);
    setShowPrintModal(true);
    labAudio.playGlassClink();
  };

  const handlePrintSheet = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {!student && <AccountPrompt lang={lang} />}
      {/* Header Banner */}
      <div className="bg-slate-800/80 rounded-2xl p-5 border border-cyan-500/20 shadow-xl backdrop-blur-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">
            <BookOpen className="w-4 h-4" />
            <span>NCTB Practical Lab Record Book</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {currentT.notebookTitle}
          </h2>
          <p className="text-sm text-slate-300 mt-1">{currentT.notebookDesc}</p>
        </div>

        {/* Student summary badge */}
        <div className="flex items-center gap-3 bg-slate-900/80 px-4 py-2 rounded-xl border border-slate-700 text-xs">
          <div className="text-right">
            <span className="font-bold text-white block">{student?.name || (lang === "bn" ? "অতিথি" : "Guest")}</span>
            <span className="text-slate-400 text-[11px]">{student?.institution || (lang === "bn" ? "লগইন করা হয়নি" : "Not signed in")}</span>
          </div>
          <div className="w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold font-mono">
            {logs.length}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          onClick={() => setSelectedFilter("all")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap ${
            selectedFilter === "all"
              ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          {lang === "bn" ? "সকল পরীক্ষণ (All)" : "All Experiments"} ({logs.length})
        </button>

        <button
          onClick={() => setSelectedFilter("pendulum")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap ${
            selectedFilter === "pendulum"
              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          {lang === "bn" ? "সরল দোলক (Pendulum)" : "Simple Pendulum"}
        </button>

        <button
          onClick={() => setSelectedFilter("ohms_law")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap ${
            selectedFilter === "ohms_law"
              ? "bg-sky-500/20 text-sky-300 border-sky-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          {lang === "bn" ? "ওহমের সূত্র (Ohm's Law)" : "Ohm's Law"}
        </button>

        <button
          onClick={() => setSelectedFilter("titration")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap ${
            selectedFilter === "titration"
              ? "bg-teal-500/20 text-teal-300 border-teal-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          {lang === "bn" ? "টাইট্রেশন (Titration)" : "Titration"}
        </button>

        <button
          onClick={() => setSelectedFilter("flame_test")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap ${
            selectedFilter === "flame_test"
              ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          {lang === "bn" ? "শিখা পরীক্ষা (Flame Test)" : "Flame Test"}
        </button>

        <button
          onClick={() => setSelectedFilter("microscope_onion")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap ${
            selectedFilter === "microscope_onion"
              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          {lang === "bn" ? "অণুবীক্ষণ পেঁয়াজ কোষ (Microscope)" : "Microscope Onion Peel"}
        </button>

        <button
          onClick={() => setSelectedFilter("photosynthesis_hydrilla")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap ${
            selectedFilter === "photosynthesis_hydrilla"
              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          {lang === "bn" ? "সালোকসংশ্লেষণ (Photosynthesis)" : "Photosynthesis"}
        </button>
      </div>

      {/* Observation Logs Cards List */}
      {isLoading ? (
        <div className="p-8 text-center text-slate-400 text-sm">
          {lang === "bn" ? "ল্যাব খাতা লোড হচ্ছে..." : "Loading practical notebook..."}
        </div>
      ) : filteredLogs.length === 0 ? (
        <div className="p-8 bg-slate-900/60 rounded-2xl border border-slate-800 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-slate-300 text-sm font-semibold">
            {lang === "bn" ? "কোনো পর্যবেক্ষণ রেকর্ড পাওয়া যায়নি" : "No practical logs recorded yet"}
          </p>
          <p className="text-xs text-slate-500">
            {lang === "bn"
              ? "পদার্থ বা রসায়ন ল্যাবে গিয়ে পরীক্ষা সম্পন্ন করে 'ল্যাব খাতায় যোগ করুন' বাটনে ক্লিক করুন।"
              : "Perform an experiment in Physics or Chemistry lab and click 'Record to Lab Notebook'."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-lg space-y-4 hover:border-slate-700 transition"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 font-semibold border border-cyan-500/30 uppercase tracking-wider">
                      {log.subject}
                    </span>
                    <span className="text-slate-400 flex items-center gap-1 text-[11px]">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(log.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-1">
                    {log.experimentTitle}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs flex items-center gap-1 text-emerald-400 font-semibold px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{currentT.statusVerified}</span>
                  </span>

                  <button
                    onClick={() => handleOpenPrint(log)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-cyan-300 border border-slate-700 transition"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>{lang === "bn" ? "প্রিন্ট শিট" : "Export Sheet"}</span>
                  </button>
                </div>
              </div>

              {/* Observation Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-300 font-mono">
                  <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      {log.readings && log.readings.length > 0 &&
                        Object.keys(log.readings[0]).map((key) => (
                          <th key={key} className="py-2.5 px-3">
                            {key}
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {log.readings?.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-800/40">
                        {Object.values(row).map((val, cIdx) => (
                          <td key={cIdx} className="py-2 px-3 text-slate-200">
                            {String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary Notes & Error */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-slate-800 text-xs">
                <div className="text-slate-300">
                  <span className="font-semibold text-slate-400 block sm:inline mr-2">
                    {lang === "bn" ? "ফলাফল ও মন্তব্য:" : "Calculated Result:"}
                  </span>
                  <span className="text-emerald-300 font-mono font-bold">
                    {log.calculatedResult}
                  </span>
                </div>

                <div className="text-slate-400 text-[11px] font-mono">
                  <span>{lang === "bn" ? "শতাংশ ত্রুটি:" : "Error:"} </span>
                  <span className="text-cyan-400 font-bold">
                    {log.percentageError != null ? `${log.percentageError.toFixed(2)}%` : "0.00%"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* NCTB Practical Sheet Print / PDF Preview Modal */}
      {showPrintModal && activePrintLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-white text-slate-900 rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto print:p-0 print:max-h-none print:shadow-none">
            {/* Header with DRMC / NCTB Logo format */}
            <div className="text-center border-b-2 border-slate-800 pb-4 mb-4">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 block">
                জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) অনুমোদিত ব্যবহারিক খাতা
              </span>
              <h2 className="text-xl font-bold tracking-tight text-slate-950 mt-1">
                {activePrintLog.experimentTitle}
              </h2>
              <p className="text-xs text-slate-600 font-serif italic mt-0.5">
                ব্যবহারিক পরীক্ষা পত্র • উচ্চ মাধ্যমিক ও মাধ্যমিক বিজ্ঞান শাখা
              </p>
            </div>

            {/* Student Info Box */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-100 p-3 rounded-xl text-xs font-mono mb-4 border border-slate-300">
              <div>
                <span className="text-slate-500 block text-[10px]">শিক্ষার্থীর নাম:</span>
                <span className="font-bold text-slate-900">{student?.name || "—"}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">রোল নম্বর:</span>
                <span className="font-bold text-slate-900">{student?.id ?? "—"}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">শ্রেণি ও বিভাগ:</span>
                <span className="font-bold text-slate-900">{student?.grade || "—"}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px]">তারিখ:</span>
                <span className="font-bold text-slate-900">{new Date(activePrintLog.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Practical Theory & Formula */}
            <div className="space-y-2 mb-4 text-xs leading-relaxed">
              <h4 className="font-bold text-slate-950 underline">১. মূল তত্ত্ব ও সমীকরণ:</h4>
              <p className="text-slate-700 bg-slate-50 p-2.5 rounded border border-slate-200 font-serif">
                {activePrintLog.experimentId === "pendulum"
                  ? "সরল দোলকের সূত্র: T = 2π√(L/g)  =>  g = 4π²(L / T²)। যেখানে L হলো কার্যকর দৈর্ঘ্য এবং T হলো পর্যায়কাল।"
                  : activePrintLog.experimentId === "ohms_law"
                  ? "ওহমের সূত্র: নির্দিষ্ট তাপমাত্রায় কোনো পরিবাহীর মধ্য দিয়ে প্রবাহিত তড়িৎ প্রবাহ (I) পরিবাহীর দুই প্রান্তের বিভব পার্থক্যের (V) সমানুপাতিক। V = IR  =>  R = V/I।"
                  : activePrintLog.experimentId === "titration"
                  ? "প্রশমন টাইট্রেশন সূত্র: S₁V₁ / n₁ = S₂V₂ / n₂। যেখানে S = মোলার মাত্রা, V = দ্রবণ আয়তন।"
                  : activePrintLog.experimentId === "microscope_onion"
                  ? "উদ্ভিদ কোষের মূল বৈশিষ্ট্য: সুনির্দিষ্ট সেলুলোজ নির্মিত কোষ প্রাচীর, একপাশে বিন্যস্ত নিউক্লিয়াস ও বৃহৎ কোষ গহ্বর। মোট বিবর্ধন = আইপিস বিবর্ধন × অবজেক্টিভ বিবর্ধন।"
                  : "সালোকসংশ্লেষণ সমীকরণ: 6CO₂ + 12H₂O + আলো ও ক্লোরোফিল → C₆H₁₂O₆ + 6H₂O + 6O₂↑। আলোর তীব্রতা বৃদ্ধি পেলে অক্সিজেন বুদবুদ নির্গমনের হার বৃদ্ধি পায়।"
                }
              </p>
            </div>

            {/* Observation Table */}
            <div className="mb-4">
              <h4 className="font-bold text-slate-950 underline text-xs mb-1.5">২. পর্যবেক্ষণ ও পাঠ গ্রহণ ছক:</h4>
              <div className="border border-slate-400 rounded overflow-hidden">
                <table className="w-full text-xs text-left font-mono">
                  <thead className="bg-slate-200 border-b border-slate-400 text-slate-800">
                    <tr>
                      {activePrintLog.readings && activePrintLog.readings.length > 0 &&
                        Object.keys(activePrintLog.readings[0]).map((k) => (
                          <th key={k} className="py-2 px-2.5 border-r border-slate-300 last:border-0">
                            {k}
                          </th>
                        ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-300">
                    {activePrintLog.readings?.map((row, idx) => (
                      <tr key={idx}>
                        {Object.values(row).map((v, i) => (
                          <td key={i} className="py-1.5 px-2.5 border-r border-slate-200 last:border-0">
                            {String(v)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Calculations & Precautions */}
            <div className="space-y-3 mb-6 text-xs">
              <div>
                <h4 className="font-bold text-slate-950 underline">৩. হিসাব ও চূড়ান্ত ফলাফল:</h4>
                <p className="text-slate-800 font-mono mt-1 font-bold">
                  {activePrintLog.calculatedResult}
                </p>
                <p className="text-slate-600 text-[11px]">
                  প্রমিত মান: {activePrintLog.standardValue} • শতাংশ ত্রুটি: {activePrintLog.percentageError?.toFixed(2)}%
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-950 underline">৪. পরীক্ষাগার সতর্কতা:</h4>
                <p className="text-slate-700 italic text-[11px]">
                  * যন্ত্রপাতির জিরো এরর (Zero Error) সমন্বয় করা হয়েছে। দোলকের কৌণিক বিস্তার ৪ ডিগ্রির মধ্যে রাখা হয়েছে।
                </p>
              </div>
            </div>

            {/* Signatures Footer */}
            <div className="pt-6 border-t border-slate-400 flex justify-between text-xs text-slate-700 font-mono">
              <div className="text-center">
                <div className="w-32 border-b border-slate-600 mb-1" />
                <span>শিক্ষার্থীর স্বাক্ষর</span>
              </div>
              <div className="text-center">
                <div className="w-32 border-b border-slate-600 mb-1" />
                <span>ল্যাব শিক্ষকের স্বাক্ষর ও সিল</span>
              </div>
            </div>

            {/* Action Bar (hidden in print) */}
            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-end gap-3 print:hidden">
              <button
                onClick={() => setShowPrintModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold"
              >
                বন্ধ করুন
              </button>
              <button
                onClick={handlePrintSheet}
                className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 shadow"
              >
                <Printer className="w-4 h-4" />
                <span>প্রিন্ট / PDF সংরক্ষণ</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
