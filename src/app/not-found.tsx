"use client";

import React from "react";
import Link from "next/link";
import { FlaskConical, Home, RotateCcw } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-transparent text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-4 bg-slate-900/90 border border-slate-800 p-8 rounded-3xl shadow-2xl">
        <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400">
          <FlaskConical className="w-8 h-8" />
        </div>

        <h2 className="text-3xl font-extrabold tracking-tight text-white">৪০৪ (404)</h2>
        <h3 className="text-lg font-bold text-emerald-400">পৃষ্ঠাটি ল্যাবে খুঁজে পাওয়া যায়নি!</h3>

        <p className="text-xs text-slate-400 leading-relaxed">
          আপনার কাঙ্ক্ষিত বিজ্ঞানের পরীক্ষণ বা ল্যাব পৃষ্ঠাটি স্থানান্তরিত বা মুছে ফেলা হয়েছে।
        </p>

        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition shadow-lg shadow-emerald-500/20"
        >
          <Home className="w-4 h-4" />
          <span>বিজ্ঞানাগার মূল পাতায় ফিরে যান</span>
        </Link>
      </div>
    </div>
  );
}
