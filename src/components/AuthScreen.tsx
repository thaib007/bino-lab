"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Atom, FlaskConical } from "lucide-react";
import { Language } from "@/types";
import { ThemeToggle } from "@/components/ThemeToggle";

type Mode = "login" | "register";

const GRADES = ["Class 9", "Class 10", "Class 11", "Class 12"] as const;

const copy = {
  bn: {
    brand: "Bino Lab",
    tag: "গ্যামিফায়েড ভার্চুয়াল সায়েন্স ল্যাব",
    login: "লগইন",
    register: "রেজিস্টার",
    loginTitle: "তোমার অ্যাকাউন্টে ঢোকো",
    registerTitle: "নতুন শিক্ষার্থী অ্যাকাউন্ট",
    loginHint: "ইমেইল আর পাসওয়ার্ড দাও। মেইলে আসা ৬ সংখ্যার কোড দিয়ে লগইন হবে।",
    registerHint: "ইমেইল বাধ্যতামূলক। মেইলে আসা কোড দিয়ে অ্যাকাউন্ট তৈরি হবে।",
    codeHint: "এই ইমেইলে ৬ সংখ্যার কোড পাঠানো হয়েছে। কোডটা বসাও।",
    name: "নাম",
    email: "ইমেইল",
    password: "পাসওয়ার্ড",
    code: "মেইল কোড",
    grade: "শ্রেণি",
    institution: "প্রতিষ্ঠান (ঐচ্ছিক)",
    sendCode: "কোড পাঠাও",
    resend: "আবার কোড পাঠাও",
    submitLogin: "কোড দিয়ে লগইন",
    submitRegister: "কোড দিয়ে অ্যাকাউন্ট খোলো",
    working: "অপেক্ষা করো…",
    haveAccount: "অ্যাকাউন্ট আছে?",
    noAccount: "অ্যাকাউন্ট নেই?",
    home: "ল্যাবে ফিরে যাও",
    grades: {
      "Class 9": "নবম শ্রেণি",
      "Class 10": "দশম শ্রেণি",
      "Class 11": "একাদশ শ্রেণি",
      "Class 12": "দ্বাদশ শ্রেণি",
    },
    errors: {
      "Accounts are temporarily unavailable": "অ্যাকাউন্ট এখন খোলা যাচ্ছে না। একটু পরে আবার চেষ্টা করো।",
      "Too many attempts. Wait and try again.": "অনেকবার চেষ্টা হয়েছে। একটু পরে আবার চেষ্টা করো।",
      "Email or password is incorrect": "ইমেইল বা পাসওয়ার্ড মিলছে না।",
      "Name is too short": "নাম কমপক্ষে ২ অক্ষর হতে হবে।",
      "Enter a valid email": "সঠিক ইমেইল দাও।",
      "Password must be 8 to 128 characters": "পাসওয়ার্ড ৮ থেকে ১২৮ অক্ষরের মধ্যে রাখো।",
      "An account with this email already exists": "এই ইমেইলে আগেই অ্যাকাউন্ট আছে। লগইন করো।",
      "Could not create the account": "অ্যাকাউন্ট তৈরি হয়নি। আবার চেষ্টা করো।",
      "Could not sign in": "লগইন হয়নি। আবার চেষ্টা করো।",
      "Email is required": "ইমেইল দিতেই হবে।",
      "Could not send the email right now": "এই মুহূর্তে মেইল যাচ্ছে না। একটু পরে আবার চেষ্টা করো।",
      "Could not send the email code": "কোড মেইল যায়নি। আবার চেষ্টা করো।",
      "Wait a minute before asking for another code": "আরেকটা কোডের জন্য এক মিনিট অপেক্ষা করো।",
      "Enter the 6-digit code from your email": "মেইলে আসা ৬ সংখ্যার কোড দাও।",
      "The code is incorrect or expired": "কোড ভুল, অথবা সময় শেষ। নতুন কোড নাও।",
    } as Record<string, string>,
  },
  en: {
    brand: "Bino Lab",
    tag: "Gamified Virtual Science Lab",
    login: "Log in",
    register: "Register",
    loginTitle: "Sign in to your lab",
    registerTitle: "Create a student account",
    loginHint: "Enter your email and password. Then use the 6-digit code sent to that email.",
    registerHint: "Email is required. The account is created only after you enter the code from your inbox.",
    codeHint: "A 6-digit code was sent to this email. Enter it below.",
    name: "Name",
    email: "Email",
    password: "Password",
    code: "Email code",
    grade: "Grade",
    institution: "Institution (optional)",
    sendCode: "Send code",
    resend: "Send a new code",
    submitLogin: "Log in with code",
    submitRegister: "Create account with code",
    working: "Please wait…",
    haveAccount: "Already registered?",
    noAccount: "New here?",
    home: "Back to the lab",
    grades: {
      "Class 9": "Class 9",
      "Class 10": "Class 10",
      "Class 11": "Class 11",
      "Class 12": "Class 12",
    },
    errors: {} as Record<string, string>,
  },
};

export function AuthScreen() {
  const [lang, setLang] = useState<Language>("bn");
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [grade, setGrade] = useState<(typeof GRADES)[number]>("Class 10");
  const [institution, setInstitution] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"details" | "code">("details");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setMode(params.get("mode") === "register" ? "register" : "login");
  }, []);

  const text = copy[lang];

  function showError(raw: string) {
    setError(lang === "bn" ? text.errors[raw] || raw : raw);
  }

  function switchMode(next: Mode) {
    setMode(next);
    setStep("details");
    setCode("");
    setError("");
    const url = next === "register" ? "/login?mode=register" : "/login";
    window.history.replaceState(null, "", url);
  }

  async function requestCode() {
    const payload =
      mode === "register"
        ? { purpose: "register", name, email, password, grade, institution }
        : { purpose: "login", email, password };
    const res = await fetch("/api/auth/email-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({ success: false, error: "Could not send the email code" }));
    if (!res.ok || !data.success) {
      showError(String(data.error || "Could not send the email code"));
      return false;
    }
    setStep("code");
    return true;
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (step === "details") {
        await requestCode();
        return;
      }
      const res = await fetch(mode === "register" ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json().catch(() => ({ success: false, error: "Could not sign in" }));
      if (!res.ok || !data.success) {
        showError(String(data.error || "Could not sign in"));
        return;
      }
      window.location.assign("/");
    } catch {
      setError(lang === "bn" ? "নেটওয়ার্ক সমস্যা। আবার চেষ্টা করো।" : "Network problem. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-transparent text-slate-100 flex flex-col">
      <header className="border-b border-white/15 bg-slate-950/40 backdrop-blur-2xl backdrop-saturate-150">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative p-2 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500">
              <FlaskConical className="w-5 h-5 text-white" />
              <Atom className="w-3.5 h-3.5 text-emerald-200 absolute -top-1 -right-1" />
            </div>
            <div>
              <div className="font-bold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-200 to-cyan-400 bg-clip-text text-transparent">
                {text.brand}
              </div>
              <p className="text-[11px] text-slate-400">{text.tag}</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle lang={lang} />
            <button
            type="button"
            onClick={() => setLang((prev) => (prev === "bn" ? "en" : "bn"))}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold border border-slate-700"
          >
            <span className={lang === "bn" ? "text-emerald-400 font-bold" : "text-slate-400"}>বাং</span>
            <span className="text-slate-500"> / </span>
            <span className={lang === "en" ? "text-cyan-400 font-bold" : "text-slate-400"}>EN</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900/80 p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-800/80 border border-slate-700 mb-6">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`py-2 rounded-lg text-sm font-semibold ${
                mode === "login" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "text-slate-400"
              }`}
            >
              {text.login}
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`py-2 rounded-lg text-sm font-semibold ${
                mode === "register" ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40" : "text-slate-400"
              }`}
            >
              {text.register}
            </button>
          </div>

          <h1 className="text-xl font-bold text-white">
            {mode === "login" ? text.loginTitle : text.registerTitle}
          </h1>
          <p className="text-sm text-slate-400 mt-1 mb-5">
            {step === "code" ? text.codeHint : mode === "login" ? text.loginHint : text.registerHint}
          </p>

          <form onSubmit={onSubmit} className="space-y-4">
            {step === "details" && mode === "register" && (
              <label className="block text-xs font-medium text-slate-300">
                {text.name}
                <input
                  required
                  minLength={2}
                  maxLength={80}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white outline-none focus:border-emerald-500"
                />
              </label>
            )}

            {step === "details" && (
              <>
                <label className="block text-xs font-medium text-slate-300">
                  {text.email}
                  <input
                    required
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </label>

                <label className="block text-xs font-medium text-slate-300">
                  {text.password}
                  <input
                    required
                    type="password"
                    minLength={8}
                    maxLength={128}
                    autoComplete={mode === "register" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </label>
              </>
            )}

            {step === "details" && mode === "register" && (
              <>
                <label className="block text-xs font-medium text-slate-300">
                  {text.grade}
                  <select
                    value={grade}
                    onChange={(event) => setGrade(event.target.value as (typeof GRADES)[number])}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white outline-none focus:border-emerald-500"
                  >
                    {GRADES.map((item) => (
                      <option key={item} value={item}>
                        {text.grades[item]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-xs font-medium text-slate-300">
                  {text.institution}
                  <input
                    maxLength={120}
                    value={institution}
                    onChange={(event) => setInstitution(event.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </label>
              </>
            )}

            {step === "code" && (
              <label className="block text-xs font-medium text-slate-300">
                {text.code}
                <input
                  required
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  minLength={6}
                  maxLength={6}
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-lg tracking-[0.4em] text-white outline-none focus:border-emerald-500"
                />
                <span className="mt-1 block text-[11px] text-slate-500">{email}</span>
              </label>
            )}

            {error && (
              <p className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold"
            >
              {busy
                ? text.working
                : step === "details"
                  ? text.sendCode
                  : mode === "login"
                    ? text.submitLogin
                    : text.submitRegister}
            </button>
            {step === "code" && (
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  setError("");
                  try {
                    await requestCode();
                  } catch {
                    setError(lang === "bn" ? "নেটওয়ার্ক সমস্যা। আবার চেষ্টা করো।" : "Network problem. Try again.");
                  } finally {
                    setBusy(false);
                  }
                }}
                className="w-full py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-semibold hover:border-emerald-500/40"
              >
                {text.resend}
              </button>
            )}
          </form>

          <p className="text-xs text-slate-400 mt-4">
            {mode === "login" ? text.noAccount : text.haveAccount}{" "}
            <button
              type="button"
              onClick={() => switchMode(mode === "login" ? "register" : "login")}
              className="text-emerald-300 font-semibold hover:underline"
            >
              {mode === "login" ? text.register : text.login}
            </button>
          </p>
          <Link href="/" className="inline-block mt-3 text-xs text-slate-500 hover:text-slate-300">
            {text.home}
          </Link>
        </div>
      </div>
    </main>
  );
}
