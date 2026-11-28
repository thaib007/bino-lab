"use client";

import React, { useState, useEffect } from "react";
import {
  FileText,
  CheckCircle2,
  ShieldCheck,
  Award,
  Send,
  Printer,
  Sparkles,
  Users,
  GraduationCap,
  Calendar,
} from "lucide-react";
import { Language, StudentProfile } from "@/types";
import { t } from "@/lib/translations";
import { labAudio } from "@/lib/audio";
import { AccountPrompt } from "@/components/AccountPrompt";

interface WeeklyReportProps {
  lang: Language;
  student: StudentProfile | null;
  refreshTrigger?: number;
}

export const WeeklyReport: React.FC<WeeklyReportProps> = ({
  lang,
  student,
  refreshTrigger,
}) => {
  const currentT = t[lang];
  const [report, setReport] = useState<Record<string, unknown> | null>(null);
  const [parentEmailInput, setParentEmailInput] = useState<string>("");
  const [teacherFeedbackInput, setTeacherFeedbackInput] = useState<string>("");
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [updateSuccess, setUpdateSuccess] = useState<boolean>(false);

  // Fetch report
  useEffect(() => {
    async function loadReport() {
      try {
        const res = await fetch("/api/weekly-report");
        const data = await res.json();
        if (data.success && data.report) {
          setReport(data.report);
          if (data.user?.parentEmail) {
            setParentEmailInput(data.user.parentEmail);
          }
          if (data.report.teacherFeedback) {
            setTeacherFeedbackInput(data.report.teacherFeedback);
          }
        }
      } catch (err) {
        console.error("Failed to load report:", err);
      }
    }
    loadReport();
  }, [refreshTrigger]);

  const handleUpdateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const res = await fetch("/api/weekly-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          parentEmail: parentEmailInput,
          teacherFeedback: teacherFeedbackInput,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setReport(data.report);
        setUpdateSuccess(true);
        labAudio.playSuccessFanfare();
        setTimeout(() => setUpdateSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Failed to update report:", err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {!student && <AccountPrompt lang={lang} />}
      {/* Header */}
      <div className="bg-slate-800/80 rounded-2xl p-5 border border-indigo-500/20 shadow-xl backdrop-blur-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1">
            <FileText className="w-4 h-4" />
            <span>NCTB Practical Mastery & Safety Summary</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {currentT.reportTitle}
          </h2>
          <p className="text-sm text-slate-300 mt-1">{currentT.reportDesc}</p>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow transition"
        >
          <Printer className="w-4 h-4" />
          <span>{lang === "bn" ? "রিপোর্ট প্রিন্ট / PDF" : "Print Report Card"}</span>
        </button>
      </div>

      {/* Report Card Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Report Card Presentation (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-6">
          {/* Top metadata */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <span className="text-[11px] text-slate-400 font-mono block">
                {lang === "bn" ? "সপ্তাহ ১২ • শিক্ষাবর্ষ ২০২৬" : "Week 12 • Academic Session 2026"}
              </span>
              <h3 className="text-lg font-bold text-white mt-0.5">
                {student?.name || (lang === "bn" ? "অতিথি শিক্ষার্থী" : "Guest student")}
              </h3>
              <p className="text-xs text-indigo-300">
                {student?.institution || (lang === "bn" ? "লগইন করা হয়নি" : "Not signed in")} • {student?.grade || "—"}
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400 block font-mono">
                {lang === "bn" ? "ল্যাব নিরাপত্তা স্কোর:" : "Safety Score:"}
              </span>
              <span className="text-xl font-bold font-mono text-emerald-400">
                {Number(report?.safetyHabitsScore || 98)}%
              </span>
            </div>
          </div>

          {/* Key Metrics Counters */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-mono">
                {lang === "bn" ? "সম্পন্ন পরীক্ষণ" : "Experiments Done"}
              </span>
              <span className="text-lg font-bold text-cyan-400 font-mono">
                {Number(report?.experimentsCompleted || 3)}
              </span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-mono">
                {lang === "bn" ? "অর্জিত ল্যাব এক্সপি" : "XP Gained"}
              </span>
              <span className="text-lg font-bold text-amber-400 font-mono">
                +{Number(report?.xpGained || 480)} XP
              </span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-400 block uppercase font-mono">
                {lang === "bn" ? "দুর্ঘটনা রোধ" : "Zero Accidents"}
              </span>
              <span className="text-lg font-bold text-emerald-400 font-mono">
                ১০০%
              </span>
            </div>
          </div>

          {/* Concepts Mastered Checklist */}
          <div>
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{lang === "bn" ? "আয়ত্তকৃত বৈজ্ঞানিক ধারণাসমূহ (Concepts Mastered):" : "Concepts Mastered:"}</span>
            </h4>
            <div className="space-y-1.5 text-xs text-slate-200">
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>সরল দোলকের সূত্র ও কার্যকর দৈর্ঘ্য পরিমাপ (T = 2π√(L/g))</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>ওহমের সূত্র ও রৈখিক V-I লেখচিত্রের মাধ্যমে রোধ নির্ণয় (R = V/I)</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                <span>অম্ল-ক্ষারক প্রশমন টাইট্রেশন ও ইকুইভ্যালেন্স পয়েন্টে সূক্ষ্ম বর্ণ পরিবর্তন</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                <span>ল্যাবরেটরি সুরক্ষা বিধি ও শূন্য দুর্ঘটনা অনুশাসন</span>
              </div>
            </div>
          </div>

          {/* Weekly Summary Text */}
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed font-sans">
            <span className="font-bold text-indigo-400 block mb-1">
              📝 {lang === "bn" ? "স্বয়ংক্রিয় শিক্ষামূলক পর্যবেক্ষণ:" : "Automated Progress Summary:"}
            </span>
            <p>
              {lang === "bn"
                ? String(report?.summaryTextBn || "তানভীর হাসান এই সপ্তাহে পদার্থ ও রসায়ন মিলিয়ে ৩টি পূর্ণাঙ্গ এনসিটিবি প্র্যাকটিক্যাল সম্পন্ন করেছে। কৌতূহলী অন্বেষণে শূন্য ভোল্টেজ শর্ট-সার্কিট ও ফেনলফথ্যালিন রঙের পরিবর্তনের গভীর তত্ত্ব অনুধাবন করেছে।")
                : String(report?.summaryTextEn || "Tanvir completed 3 complete NCTB core practicals this week with 98% lab safety compliance. Mastered Simple Harmonic Motion and Acid-Base Equivalence Point.")}
            </p>
          </div>

          {/* Teacher Feedback Display */}
          {Boolean(report?.teacherFeedback) && (
            <div className="p-3.5 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-xs text-indigo-200">
              <span className="font-bold text-indigo-300 block mb-1">
                👨‍🏫 {lang === "bn" ? "ল্যাব শিক্ষকের মূল্যায়ন ও স্বাক্ষর:" : "Teacher Assessment & Signature:"}
              </span>
              <p className="italic font-serif">{String(report?.teacherFeedback)}</p>
            </div>
          )}
        </div>

        {/* Right: Teacher & Parent Linking Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <form
            onSubmit={handleUpdateReport}
            className="bg-slate-800/80 rounded-2xl p-5 border border-slate-700/80 shadow-lg space-y-4"
          >
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" />
              <span>{lang === "bn" ? "শিক্ষক ও অভিভাবক সংযোগ" : "Link Teacher & Parent"}</span>
            </h3>

            {/* Teacher Code */}
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                {currentT.linkedTeacher}
              </label>
              <input
                type="text"
                disabled
                value={student?.teacherCode || "—"}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 font-mono cursor-not-allowed"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                {lang === "bn" ? "প্রতিষ্ঠান কর্তৃক নির্ধারিত শিক্ষক কোড" : "Institution-assigned Teacher Code"}
              </span>
            </div>

            {/* Parent Email */}
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                {currentT.linkedParent}
              </label>
              <input
                type="email"
                required
                value={parentEmailInput}
                onChange={(e) => setParentEmailInput(e.target.value)}
                placeholder="parent@example.com"
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
              />
            </div>

            {/* Teacher Feedback input */}
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">
                {lang === "bn" ? "শিক্ষকের মন্তব্য যোগ করুন:" : "Teacher Feedback Notes:"}
              </label>
              <textarea
                rows={3}
                value={teacherFeedbackInput}
                onChange={(e) => setTeacherFeedbackInput(e.target.value)}
                placeholder={lang === "bn" ? "শিক্ষার্থীর ব্যবহারিক দক্ষতা সম্পর্কে মন্তব্য..." : "Feedback notes on lab practice..."}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={isUpdating}
              className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition shadow ${
                updateSuccess
                  ? "bg-emerald-600 text-white"
                  : "bg-indigo-600 hover:bg-indigo-500 text-white"
              }`}
            >
              {updateSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                  <span>{lang === "bn" ? "সফলভাবে আপডেট হয়েছে" : "Report Updated"}</span>
                </>
              ) : isUpdating ? (
                <span>{lang === "bn" ? "সংরক্ষণ হচ্ছে..." : "Updating..."}</span>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>{currentT.sendReport}</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Info Card */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 text-xs text-slate-400 space-y-2">
            <span className="text-indigo-300 font-semibold block">
              💡 {lang === "bn" ? "স্বয়ংক্রিয় ক্লাউড ডেলিভারি:" : "Automated Cloud Delivery:"}
            </span>
            <p>
              {lang === "bn"
                ? "প্রতি শুক্রবার রাত ৮টায় ফায়ারবেস ক্লাউড ফাংশনের মাধ্যমে অভিভাবকের ইমেইলে এই পিডিএফ ও প্র্যাকটিক্যাল অগ্রগতি কার্ড পৌঁছে যায়।"
                : "Every Friday at 8:00 PM, Firebase Cloud Functions automatically compile and dispatch this practical mastery card to linked parents and teachers."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
