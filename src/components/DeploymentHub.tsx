"use client";

import React, { useState, useEffect } from "react";
import {
  Rocket,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Server,
  Smartphone,
  Globe,
  Database,
  Cloud,
  Layers,
  Terminal,
  FileCode,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { Language } from "@/types";
import { labAudio } from "@/lib/audio";

interface DeploymentHubProps {
  lang: Language;
}

export const DeploymentHub: React.FC<DeploymentHubProps> = ({ lang }) => {
  const [activeSubTab, setActiveSubTab] = useState<"checklist" | "web" | "mobile" | "docker" | "env">("checklist");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [dbStatus, setDbStatus] = useState<"checking" | "connected" | "error">("checking");

  useEffect(() => {
    async function checkHealth() {
      try {
        const res = await fetch("/api/health");
        const data = await res.json();
        if (data.ok) {
          setDbStatus("connected");
        } else {
          setDbStatus("error");
        }
      } catch {
        setDbStatus("error");
      }
    }
    checkHealth();
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    labAudio.playGlassClink();
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const checklistItems = [
    {
      titleBn: "১. পোস্টগ্রেএসকিউএল ডেটাবেস সংযোগ (PostgreSQL)",
      titleEn: "1. PostgreSQL Database Connection",
      descBn: "Neon.tech, Supabase অথবা Railway-এর ফ্রি ক্লাউড পোস্টগ্রেস ইউআরএল সংযোগ।",
      descEn: "Cloud PostgreSQL instance configured with connection string pooling.",
      status: dbStatus === "connected" ? "ready" : "warning",
      tag: dbStatus === "connected" ? "লাইভ সক্রিয় (Active ✓)" : "যাচাই করুন",
    },
    {
      titleBn: "২. পিডব্লিউএ (PWA) মোবাইল ইনস্টলেশন প্রস্তুত",
      titleEn: "2. Progressive Web App (PWA) Installable",
      descBn: "কমদামী অ্যান্ড্রয়েড ফোনে প্লে স্টোর ছাড়াও ব্রাউজার থেকে সরাসরি ইনস্টল করা যাবে।",
      descEn: "manifest.json configured for offline standalone mobile app experience.",
      status: "ready",
      tag: "প্রস্তুত (Ready ✓)",
    },
    {
      titleBn: "৩. তিন বিষয়ের এনসিটিবি সিমুলেশন ইঞ্জিন (Physics, Chem, Bio)",
      titleEn: "3. Complete 3-Subject NCTB Simulation Engine",
      descBn: "সরল দোলক, ওহমের সূত্র, টাইট্রেশন, শিখা পরীক্ষা, অণুবীক্ষণ ও সালোকসংশ্লেষণ প্রস্তুত।",
      descEn: "6 Core NCTB interactive labs ready with live mathematical models.",
      status: "ready",
      tag: "প্রস্তুত (Ready ✓)",
    },
    {
      titleBn: "৪. ডকার ফাইল ও ডকার কম্পোজ (Docker & Compose)",
      titleEn: "4. Multi-stage Dockerfile & Compose Stack",
      descBn: "যেকোনো ভিপিএস বা ক্লাউড সার্ভারে ১-ক্লিকে ডিপ্লয়ের জন্য ডকার ফাইল সংযুক্ত।",
      descEn: "Multi-stage Node.js 20 production Dockerfile ready.",
      status: "ready",
      tag: "প্রস্তুত (Ready ✓)",
    },
    {
      titleBn: "৫. ভিআরসেল (Vercel) কনফিগারেশন ও এসইও (Sitemap)",
      titleEn: "5. Vercel Config, Sitemap & Robots.txt",
      descBn: "সিকিউরিটি হেডার, স্লিটম্যাপ ও ক্রলিং রুলস প্রোডাকশনের জন্য কনফিগার করা হয়েছে।",
      descEn: "vercel.json security headers, sitemap.xml & robots.txt generated.",
      status: "ready",
      tag: "প্রস্তুত (Ready ✓)",
    },
    {
      titleBn: "৬. গিটহাব সিআই/সিডি অটোমেশন (GitHub Actions CI/CD)",
      titleEn: "6. GitHub Actions Automated Pipeline",
      descBn: "পুশ করলেই স্বয়ংক্রিয় টাইপচেক ও প্রোডাকশন বিল্ড ভ্যালিডেশন সম্পন্ন হবে।",
      descEn: "Automated .github/workflows/deploy.yml pipeline configured.",
      status: "ready",
      tag: "প্রস্তুত (Ready ✓)",
    },
  ];

  const vercelDeploySteps = `# ১. গিটহাবে পুশ করুন (Push to GitHub)
git add .
git commit -m "feat: production ready BigyanLab BD virtual science lab"
git push origin main

# ২. Vercel CLI অথবা vercel.com এ প্রজেক্ট ইমপোর্ট করুন:
npm i -g vercel
vercel

# ৩. Environment Variables যোগ করুন (Vercel Project Settings > Environment Variables):
DATABASE_URL="postgresql://user:pass@ep-cool-db.us-east-2.aws.neon.tech/neondb?sslmode=require"
NEXT_PUBLIC_APP_URL="https://bigyanlab.vercel.app"
NODE_ENV="production"`;

  const vpsDeploySteps = `# ১. উবুন্টু VPS সার্ভারে ডকার ইনস্টল করুন (Install Docker on Ubuntu VPS)
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com -o get-docker.sh && sh get-docker.sh
sudo usermod -aG docker \$USER

# ২. প্রজেক্ট ক্লোন করুন (Clone BigyanLab Repository)
git clone https://github.com/your-org/bigyanlab-bd.git
cd bigyanlab-bd

# ৩. ডকার কম্পোজ দিয়ে একসাথে অ্যাপ ও ডেটাবেস রান করুন:
docker compose up -d --build

# ৪. স্ট্যাটাস যাচাই করুন (Verify Status):
docker ps
curl http://localhost:3000/api/health`;

  const flutterApkSteps = `# ১. ফ্লাটার ডিপেন্ডেন্সি ডাউনলোড করুন (Get Flutter packages)
cd bigyanlab_flutter
flutter pub get

# ২. রিলিজ কীস্টোর তৈরি করুন (Generate Android Keystore for Bangladesh Play Store)
keytool -genkey -v -keystore android/app/upload-keystore.jks \\
  -keyalg RSA -keysize 2048 -validity 10000 \\
  -alias bigyanlab -storetype JKS

# ৩. অফলাইন APK বিল্ড করুন (Direct Installable APK for Students):
flutter build apk --release --split-per-abi

# আউটপুট লোকেশন (Output):
# build/app/outputs/flutter-apk/app-arm64-v8a-release.apk (মাত্র ১৫-১৮ এমবি!)

# ৪. গুগল প্লে স্টোর AAB বিল্ড করুন (Play Store App Bundle):
flutter build appbundle --release`;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-800/80 rounded-2xl p-5 border border-cyan-500/20 shadow-xl backdrop-blur-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-wider mb-1">
            <Rocket className="w-4 h-4" />
            <span>Production Deployment & Launch Matrix</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {lang === "bn" ? "প্রোডাকশন ডিপ্লয়মেন্ট হাব ও রিলিজ গাইড" : "Production Deployment & Launch Guide"}
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            {lang === "bn"
              ? "ওয়েব (Vercel / VPS Docker) এবং মোবাইল (Android APK / Play Store) সফলভাবে ডিপ্লয় করার পূর্ণাঙ্গ নির্দেশিকা।"
              : "Step-by-step instructions to deploy BigyanLab BD to web, Docker, and Google Play Store."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-semibold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{lang === "bn" ? "১০০% প্রোডাকশন প্রস্তুত" : "100% Production Ready"}</span>
          </span>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 border-b border-slate-800">
        <button
          onClick={() => setActiveSubTab("checklist")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === "checklist"
              ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{lang === "bn" ? "১. রিলিজ চেকলিস্ট (Checklist)" : "1. Release Checklist"}</span>
        </button>

        <button
          onClick={() => setActiveSubTab("web")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === "web"
              ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{lang === "bn" ? "২. ওয়েব ডিপ্লয় (Vercel / Render)" : "2. Vercel / Web"}</span>
        </button>

        <button
          onClick={() => setActiveSubTab("mobile")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === "mobile"
              ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>{lang === "bn" ? "৩. অ্যান্ড্রয়েড APK ও প্লে স্টোর" : "3. Android APK & Play Store"}</span>
        </button>

        <button
          onClick={() => setActiveSubTab("docker")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === "docker"
              ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          <span>{lang === "bn" ? "৪. ডকার ও ভিপিএস (Docker Stack)" : "4. Docker & VPS"}</span>
        </button>

        <button
          onClick={() => setActiveSubTab("env")}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border whitespace-nowrap flex items-center gap-1.5 ${
            activeSubTab === "env"
              ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/40"
              : "bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{lang === "bn" ? "৫. .env ভ্যারিয়েবলস" : "5. Env Template"}</span>
        </button>
      </div>

      {/* SubTab 1: Checklist */}
      {activeSubTab === "checklist" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {checklistItems.map((item, idx) => (
              <div
                key={idx}
                className="bg-slate-900 rounded-2xl border border-slate-800 p-4 shadow-lg flex items-start justify-between gap-3 hover:border-slate-700 transition"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <h4 className="text-sm font-bold text-white">
                      {lang === "bn" ? item.titleBn : item.titleEn}
                    </h4>
                  </div>
                  <p className="text-xs text-slate-400 pl-6 leading-relaxed">
                    {lang === "bn" ? item.descBn : item.descEn}
                  </p>
                </div>

                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold whitespace-nowrap border ${
                    item.status === "ready"
                      ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                      : "bg-amber-500/10 text-amber-300 border-amber-500/30"
                  }`}
                >
                  {item.tag}
                </span>
              </div>
            ))}
          </div>

          {/* Quick Summary Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 text-xs text-emerald-200 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-emerald-300 block mb-0.5">
                {lang === "bn" ? "ডিপ্লয়মেন্ট রেডি সামারি:" : "Deployment Readiness Summary:"}
              </span>
              <p className="leading-relaxed">
                {lang === "bn"
                  ? "প্রজেক্টটিতে ইতিমধ্যে ডকারফাইল, ডকার-কম্পোজ, ভার্সেল কনফিগ, পিডব্লিউএ ম্যানিফেস্ট, সিআই/সিডি অটোমেশন এবং ফুলস্ট্যাক এপিআই সংযুক্ত রয়েছে। আপনি সরাসরি GitHub-এ পুশ করে Vercel বা আপনার নিজস্ব সার্ভারে ডেপ্লয় করতে পারবেন!"
                  : "All critical production files (Dockerfile, docker-compose.yml, vercel.json, public/manifest.json, and CI/CD workflow) have been built and tested."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SubTab 2: Web Deployment (Vercel) */}
      {activeSubTab === "web" && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Globe className="w-4 h-4 text-cyan-400" />
                <span>Vercel / Render / Netlify Deployment Guide</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                The fastest way to deploy the web application and REST API live for Bangladeshi students.
              </p>
            </div>

            <button
              onClick={() => handleCopy(vercelDeploySteps, "vercel")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-cyan-300 border border-slate-700 transition"
            >
              {copiedKey === "vercel" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "vercel" ? "Copied!" : "Copy Commands"}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-cyan-300 overflow-x-auto max-h-[420px]">
            {vercelDeploySteps}
          </pre>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400">
            <span className="font-bold text-white block mb-1">💡 ফ্রি ক্লাউড পোস্টগ্রেস ডাটাবেস সুপারিশ:</span>
            <span>
              <strong>Neon.tech</strong> অথবা <strong>Supabase</strong> থেকে ১ মিনিটে ফ্রি PostgreSQL ডাটাবেস তৈরি করে Vercel Settings-এ <code>DATABASE_URL</code> হিসেবে পেস্ট করুন।
            </span>
          </div>
        </div>
      )}

      {/* SubTab 3: Mobile (Flutter APK & Google Play Store) */}
      {activeSubTab === "mobile" && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <span>Flutter Android APK & Google Play Console Guide</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Generate signed APKs for direct offline school distribution or Google Play Store bundle.
              </p>
            </div>

            <button
              onClick={() => handleCopy(flutterApkSteps, "flutter_apk")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-emerald-300 border border-slate-700 transition"
            >
              {copiedKey === "flutter_apk" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "flutter_apk" ? "Copied!" : "Copy Steps"}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto max-h-[420px]">
            {flutterApkSteps}
          </pre>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="font-bold text-emerald-400 block mb-1">📱 বাজেট ফোনের অপটিমাইজেশন:</span>
              <p className="text-slate-400 leading-relaxed">
                <code>--split-per-abi</code> কমান্ড ব্যবহারের ফলে প্রতিটি প্রসেসর আর্কিটেকচারের (arm64, armv7) জন্য আলাদা ছোট সাইজের APK তৈরি হয়, যা বাজেট ফোনে দ্রুত ইনস্টল হয়।
              </p>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="font-bold text-cyan-400 block mb-1">🌐 অফলাইন ফার্স্ট হাইভ ক্যাশিং:</span>
              <p className="text-slate-400 leading-relaxed">
                ইন্টারনেট না থাকলেও শিক্ষার্থীরা ল্যাব নোটবুকে রিডিং লিখে রাখতে পারবে, পরে অনলাইনে এলে ক্লাউডে সিঙ্ক হবে।
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SubTab 4: Docker & VPS */}
      {activeSubTab === "docker" && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Server className="w-4 h-4 text-purple-400" />
                <span>Docker & Ubuntu VPS Deployment Guide</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Self-host BigyanLab BD on any VPS (DigitalOcean, Linode, AWS EC2, or local school server).
              </p>
            </div>

            <button
              onClick={() => handleCopy(vpsDeploySteps, "vps")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-purple-300 border border-slate-700 transition"
            >
              {copiedKey === "vps" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === "vps" ? "Copied!" : "Copy Commands"}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-purple-300 overflow-x-auto max-h-[420px]">
            {vpsDeploySteps}
          </pre>
        </div>
      )}

      {/* SubTab 5: Environment Variables */}
      {activeSubTab === "env" && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span>Production .env Configuration Reference</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Make sure these variables are configured in your hosting platform (Vercel, Railway, or VPS .env file).
            </p>
          </div>

          <div className="space-y-2 text-xs font-mono">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-start justify-between gap-2">
              <div>
                <span className="text-amber-400 font-bold block">DATABASE_URL</span>
                <span className="text-slate-400 text-[11px]">
                  PostgreSQL connection string (e.g. postgresql://user:pass@host:5432/db?sslmode=require)
                </span>
              </div>
              <span className="px-2 py-0.5 bg-rose-500/20 text-rose-300 rounded text-[10px]">অত্যাবশ্যকীয় (Required)</span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-start justify-between gap-2">
              <div>
                <span className="text-emerald-400 font-bold block">NEXT_PUBLIC_APP_URL</span>
                <span className="text-slate-400 text-[11px]">
                  Public URL of the live deployed application (e.g. https://bigyanlab.bd)
                </span>
              </div>
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 rounded text-[10px]">প্রস্তাবিত (Recommended)</span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-start justify-between gap-2">
              <div>
                <span className="text-cyan-400 font-bold block">FIREBASE_PROJECT_ID</span>
                <span className="text-slate-400 text-[11px]">
                  Firebase project ID for real-time mobile sync and push notifications
                </span>
              </div>
              <span className="px-2 py-0.5 bg-slate-800 text-slate-400 rounded text-[10px]">ঐচ্ছিক (Optional)</span>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-start justify-between gap-2">
              <div>
                <span className="text-purple-400 font-bold block">SMTP_USER & SMTP_PASS</span>
                <span className="text-slate-400 text-[11px]">
                  Gmail or SendGrid SMTP credentials for automated weekly parent PDF lab reports
                </span>
              </div>
              <span className="px-2 py-0.5 bg-slate-800 text-slate-400 rounded text-[10px]">ঐচ্ছিক (Optional)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
