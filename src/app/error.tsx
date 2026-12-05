"use client";

import React, { useEffect } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global application error", error.digest ?? error.name);
  }, [error]);

  return (
    <div className="min-h-screen bg-transparent text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-4 bg-slate-900 border border-rose-500/30 p-8 rounded-3xl shadow-2xl">
        <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center mx-auto text-rose-400">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <h2 className="text-xl font-bold text-white">একটি ল্যাবরেটরি ত্রুটি ঘটেছে</h2>
        <p className="text-xs text-slate-400 leading-relaxed">
          সিমুলেশন রেন্ডার বা সার্ভার সংযোগে সাময়িক সমস্যা হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।
        </p>

        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition shadow-lg shadow-rose-500/20"
        >
          <RotateCcw className="w-4 h-4" />
          <span>পুনরায় লোড করুন (Retry)</span>
        </button>
      </div>
    </div>
  );
}
